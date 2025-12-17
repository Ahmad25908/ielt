'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Mic, Square, MessageSquare, X, Sparkles, Repeat } from 'lucide-react'
import { geminiCoach, type CoachResponse } from '@/utils/geminiCoach'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { BeautifulGirlAvatar } from '@/components/speaking/BeautifulGirlAvatar'
import { ScoreBar } from '@/components/speaking/ScoreBar'
import { Heatmap } from '@/components/speaking/Heatmap'
import { StreakCounter } from '@/components/speaking/StreakCounter'
import { ShareClip } from '@/components/speaking/ShareClip'
import { MomReport } from '@/components/speaking/MomReport'

interface Message {
    role: 'user' | 'model'
    text: string
    native_text?: string
    english_text?: string
    correction?: string
    pronunciation_score?: number
    pronunciation_feedback?: string[]
}

export default function SpeakingPage() {
    const [isRecording, setIsRecording] = useState(false)
    const [messages, setMessages] = useState<Message[]>([])
    const [isProcessing, setIsProcessing] = useState(false)
    const [transcript, setTranscript] = useState('')
    const [isSpeaking, setIsSpeaking] = useState(false)
    const [showTranscript, setShowTranscript] = useState(false)
    const [magicMirror, setMagicMirror] = useState(true)
    const [bandScore, setBandScore] = useState(6.0)
    const [sessionStart] = useState(Date.now())
    const [lastPronunciationFeedback, setLastPronunciationFeedback] = useState<string[]>([])
    const [lastCorrection, setLastCorrection] = useState<string>('')

    const recognitionRef = useRef<any>(null)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const videoRef = useRef<HTMLVideoElement>(null)
    const [stream, setStream] = useState<MediaStream | null>(null)

    // Scroll to bottom of chat
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages, showTranscript])

    // Initialize Camera
    useEffect(() => {
        const startCamera = async () => {
            try {
                const mediaStream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode: 'user' },
                    audio: false
                })
                setStream(mediaStream)
                if (videoRef.current) {
                    videoRef.current.srcObject = mediaStream
                }
            } catch (e) {
                console.error('Camera error:', e)
                toast.error('Could not access camera. Using voice only.')
            }
        }
        startCamera()

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop())
            }
        }
    }, [])

    // Initialize Speech Recognition & Gemini Coach
    useEffect(() => {
        // Load voices first (critical for speech synthesis)
        const loadVoices = () => {
            const voices = speechSynthesis.getVoices();
            if (voices.length === 0) {
                // Voices not loaded yet, wait and retry
                setTimeout(loadVoices, 100);
            }
        };

        // Trigger voice loading immediately
        if (speechSynthesis.getVoices().length === 0) {
            speechSynthesis.addEventListener('voiceschanged', loadVoices, { once: true });
        }
        loadVoices();

        // Connect to Gemini Coach
        geminiCoach.connect(
            (data) => {
                handleCoachResponse(data)
            },
            (error) => {
                console.error('Coach error:', error)
                toast.error(error)
                setIsProcessing(false)
            }
        )

        // Setup Web Speech API
        if (typeof window !== 'undefined') {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
            if (SpeechRecognition) {
                recognitionRef.current = new SpeechRecognition()
                recognitionRef.current.continuous = true
                recognitionRef.current.interimResults = true
                recognitionRef.current.lang = 'en-US'

                recognitionRef.current.onresult = (event: any) => {
                    let interimTranscript = ''
                    let finalTranscript = ''

                    for (let i = event.resultIndex; i < event.results.length; i++) {
                        const t = event.results[i][0].transcript
                        if (event.results[i].isFinal) {
                            finalTranscript += t + ' '
                        } else {
                            interimTranscript += t
                        }
                    }

                    if (finalTranscript) {
                        // Stop speaking if user interrupts
                        if (speechSynthesis.speaking) {
                            speechSynthesis.cancel()
                            setIsSpeaking(false)
                        }

                        handleUserMessage(finalTranscript)
                        setTranscript('')
                    } else {
                        setTranscript(interimTranscript)
                    }
                }

                recognitionRef.current.onerror = (event: any) => {
                    // Ignore common non-critical errors
                    if (event.error === 'no-speech' || event.error === 'aborted') {
                        return;
                    }

                    console.warn('Speech recognition warning:', event.error);

                    if (event.error === 'not-allowed') {
                        toast.error('Microphone access denied. Please allow permissions.');
                        setIsRecording(false);
                    } else if (event.error === 'network') {
                        toast.error('Network error. Please check your connection.');
                    } else {
                        // Only show toast for other errors
                        toast.error(`Speech recognition: ${event.error}`);
                    }
                }

                recognitionRef.current.onend = () => {
                    // Auto-restart if we are still in "recording" state
                    // and not currently processing or speaking
                    if (isRecording && !isProcessing && !isSpeaking) {
                        try {
                            recognitionRef.current?.start();
                        } catch (e) {
                            // Ignore - might already be started
                        }
                    } else if (!isRecording) {
                        // Just ensure state is synced
                        setIsRecording(false);
                    }
                }
            } else {
                toast.error('Speech recognition not supported in this browser')
            }
        }

        return () => {
            if (recognitionRef.current) {
                try {
                    recognitionRef.current.stop()
                } catch (e) {
                    // Ignore errors on cleanup
                }
            }
            speechSynthesis.cancel()
            geminiCoach.disconnect()
        }
    }, [])

    const handleUserMessage = (text: string) => {
        if (!text.trim()) return

        // Stop recording temporarily
        if (recognitionRef.current) {
            try {
                recognitionRef.current.stop()
            } catch (e) {
                // Ignore
            }
        }
        setIsRecording(false)

        const newUserMsg: Message = { role: 'user', text: text.trim() }
        setMessages(prev => [...prev, newUserMsg])
        setIsProcessing(true)

        // Send to Gemini Coach
        geminiCoach.sendMessage(text.trim())
    }

    const handleCoachResponse = async (data: CoachResponse) => {
        setIsProcessing(false)

        const modelMsg: Message = {
            role: 'model',
            text: data.text,
            native_text: data.native_text,
            english_text: data.english_text,
            correction: data.correction,
            pronunciation_score: data.pronunciation_score,
            pronunciation_feedback: data.pronunciation_feedback
        }

        // Update band score
        if (data.pronunciation_score) {
            setBandScore(prev => {
                const newScore = (prev * 0.7 + data.pronunciation_score! * 0.3) // Weighted average
                return Math.min(9, Math.max(0, newScore))
            })
        }

        // Update pronunciation feedback
        if (data.pronunciation_feedback && data.pronunciation_feedback.length > 0) {
            setLastPronunciationFeedback(data.pronunciation_feedback)
        }

        // Update correction
        if (data.correction) {
            setLastCorrection(data.english_text || data.text)
        }

        setMessages(prev => [...prev, modelMsg])

        // Speak response with bilingual support
        if (data.native_text && data.english_text) {
            await speakText(data.native_text, 'ur-PK') // Urdu/Hindi
            await new Promise(r => setTimeout(r, 500))
            await speakText(data.english_text, 'en-GB') // British English
        } else {
            await speakText(data.text, 'en-GB')
        }

        // Resume listening after a brief pause
        setTimeout(() => {
            if (!isRecording) {
                startRecording()
            }
        }, 1000)
    }

    const speakText = (text: string, lang: string): Promise<void> => {
        return new Promise((resolve) => {
            // Wait for voices to be loaded
            const voices = speechSynthesis.getVoices();
            if (voices.length === 0) {
                // Voices not ready, wait a bit
                setTimeout(() => speakText(text, lang).then(resolve), 100);
                return;
            }

            setIsSpeaking(true)

            // Cancel any ongoing speech
            if (speechSynthesis.speaking) {
                speechSynthesis.cancel()
                // Small delay to ensure cancellation completes
                setTimeout(() => continueSpeak(), 50);
                return;
            }

            continueSpeak();

            function continueSpeak() {
                const utterance = new SpeechSynthesisUtterance(text)
                utterance.rate = 0.95
                utterance.pitch = 1.05

                // Enhanced voice selection
                const voices = speechSynthesis.getVoices();
                const langPrefix = lang.split('-')[0]

                let selectedVoice = voices.find(v => v.lang === lang)
                if (!selectedVoice) {
                    selectedVoice = voices.find(v => v.lang.startsWith(langPrefix))
                }
                if (!selectedVoice && lang.includes('en')) {
                    // Prefer female voice for English
                    selectedVoice = voices.find(v =>
                        v.lang.includes('en') &&
                        (v.name.toLowerCase().includes('female') ||
                            v.name.toLowerCase().includes('google uk english female') ||
                            v.name.toLowerCase().includes('samantha'))
                    )
                }
                if (!selectedVoice) {
                    selectedVoice = voices.find(v => v.lang.includes('en'))
                }
                if (!selectedVoice && voices.length > 0) {
                    selectedVoice = voices[0]
                }

                if (selectedVoice) {
                    utterance.voice = selectedVoice
                    console.log(`Speaking with: ${selectedVoice.name} (${selectedVoice.lang})`)
                }

                utterance.onend = () => {
                    setIsSpeaking(false)
                    resolve()
                }

                utterance.onerror = (event) => {
                    console.error('Speech error:', event)
                    setIsSpeaking(false)
                    resolve()
                }

                try {
                    speechSynthesis.speak(utterance)
                } catch (error) {
                    console.error('Error speaking:', error)
                    setIsSpeaking(false)
                    resolve()
                }
            }
        })
    }

    const startRecording = () => {
        try {
            if (recognitionRef.current) {
                recognitionRef.current.start()
                setIsRecording(true)
            }
        } catch (e) {
            // Already started or error
        }
    }

    const stopRecording = () => {
        if (recognitionRef.current) {
            try {
                recognitionRef.current.stop()
            } catch (e) {
                // Ignore
            }
            setIsRecording(false)
        }
    }

    const toggleRecording = () => {
        if (isRecording) {
            stopRecording()
        } else {
            speechSynthesis.cancel()
            setIsSpeaking(false)
            startRecording()
        }
    }

    const repeatLastCorrection = async () => {
        if (lastCorrection) {
            await speakText(lastCorrection, 'en-GB')
            toast.success('Listen carefully and repeat!')
        }
    }

    const speakWord = async (word: string) => {
        await speakText(word, 'en-GB')
    }

    const getSessionDuration = () => {
        return Math.floor((Date.now() - sessionStart) / 60000) // minutes
    }

    const getTopicsDiscussed = () => {
        // Extract topics from messages
        const topics = ['Speaking practice', 'Pronunciation', 'Grammar']
        return topics
    }

    return (
        <div className="flex flex-col h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden relative">

            {/* Top Bar */}
            <div className="absolute top-0 left-0 right-0 p-4 z-20 flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_10px_#22c55e]" />
                        <span className="font-bold text-sm tracking-wider">LIVE COACH</span>
                    </div>
                    <StreakCounter />
                </div>

                {/* Band Score Bar */}
                <ScoreBar score={bandScore} />

                <div className="flex gap-2">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-white hover:bg-white/10"
                        onClick={() => setMagicMirror(!magicMirror)}
                    >
                        <Sparkles className={cn('h-5 w-5', magicMirror ? 'text-yellow-400' : 'text-slate-400')} />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="text-white hover:bg-white/10"
                        onClick={() => setShowTranscript(!showTranscript)}
                    >
                        <MessageSquare className={cn('h-5 w-5', showTranscript ? 'text-primary' : 'text-slate-400')} />
                    </Button>
                </div>
            </div>

            {/* Split Screen Content */}
            <div className="flex-1 flex flex-col md:flex-row relative mt-16">

                {/* Avatar Section (Top/Left) */}
                <div className="flex-1 bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-900 flex items-center justify-center relative overflow-hidden">
                    <BeautifulGirlAvatar
                        isSpeaking={isSpeaking}
                        isListening={isRecording && !isProcessing}
                        emotion={lastCorrection ? 'concerned' : 'happy'}
                        className="w-full h-full max-w-2xl mx-auto"
                    />
                </div>

                {/* User Camera Section (Bottom/Right) */}
                <div className="flex-1 bg-black relative overflow-hidden border-t-2 md:border-t-0 md:border-l-2 border-white/10">
                    <video
                        ref={videoRef}
                        autoPlay
                        muted
                        playsInline
                        className={cn(
                            'w-full h-full object-cover transform scale-x-[-1]',
                            magicMirror && 'contrast-110 saturate-125 brightness-110 blur-[0.3px]' // Beauty filter
                        )}
                    />

                    {/* Transcript Overlay on Camera */}
                    {transcript && (
                        <div className="absolute bottom-24 left-4 right-4 text-center">
                            <span className="inline-block bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-2xl text-lg font-medium animate-pulse">
                                {transcript}
                            </span>
                        </div>
                    )}

                    {/* Pronunciation Heatmap */}
                    {lastPronunciationFeedback.length > 0 && (
                        <div className="absolute top-4 left-4 right-4">
                            <Heatmap
                                words={lastPronunciationFeedback.map(w => ({ word: w, score: 80 }))}
                                onWordClick={speakWord}
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Transcript Drawer */}
            {showTranscript && (
                <div className="absolute inset-y-0 right-0 w-80 bg-slate-900/95 backdrop-blur-xl border-l border-white/10 p-4 z-30 overflow-y-auto animate-in slide-in-from-right">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold">Conversation</h3>
                        <Button variant="ghost" size="sm" onClick={() => setShowTranscript(false)}>
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                    <div className="space-y-4">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={cn('flex flex-col', msg.role === 'user' ? 'items-end' : 'items-start')}>
                                <div className={cn(
                                    'max-w-[90%] rounded-2xl px-4 py-3 text-sm',
                                    msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-slate-800 border border-slate-700'
                                )}>
                                    {msg.native_text && <div className="text-xs opacity-70 mb-1 italic text-yellow-300">{msg.native_text}</div>}
                                    <div>{msg.english_text || msg.text}</div>
                                    {msg.correction && (
                                        <div className="mt-2 pt-2 border-t border-white/10 text-xs text-green-400 flex gap-1 items-center">
                                            <Sparkles className="h-3 w-3" />
                                            Tip: {msg.correction}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>
                </div>
            )}

            {/* Controls */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-6 z-20">
                <ShareClip videoRef={videoRef} />

                {lastCorrection && (
                    <Button
                        size="icon"
                        variant="secondary"
                        className="rounded-full h-12 w-12 bg-blue-500/20 hover:bg-blue-500/30 backdrop-blur-md border border-blue-400/30 text-blue-300"
                        onClick={repeatLastCorrection}
                        title="Repeat After Me"
                    >
                        <Repeat className="h-5 w-5" />
                    </Button>
                )}

                <div className="relative">
                    {isRecording && (
                        <div className="absolute inset-0 rounded-full bg-red-500 animate-ping opacity-75" />
                    )}
                    <Button
                        size="lg"
                        className={cn(
                            'h-20 w-20 rounded-full shadow-2xl transition-all duration-300 border-4 border-white/20 relative z-10',
                            isRecording
                                ? 'bg-red-500 hover:bg-red-600 scale-110'
                                : 'bg-gradient-to-br from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 hover:scale-105'
                        )}
                        onClick={toggleRecording}
                        disabled={isProcessing}
                    >
                        {isRecording ? (
                            <Square className="h-8 w-8 fill-current text-white" />
                        ) : (
                            <Mic className="h-8 w-8 text-white" />
                        )}
                    </Button>
                </div>

                <MomReport
                    sessionData={{
                        duration: getSessionDuration(),
                        bandScore: bandScore,
                        topicsDiscussed: getTopicsDiscussed()
                    }}
                />
            </div>
        </div>
    )
}
