'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Mic, Square, Volume2, MessageSquare, X, Award, Camera, Sparkles, Share2, Heart } from 'lucide-react'
import { liveCoach } from '@/utils/liveCoach'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

interface Message {
    role: 'user' | 'model'
    text: string
    native_text?: string
    english_text?: string
    correction?: string
    pronunciation_score?: number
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
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
    const [voicesLoaded, setVoicesLoaded] = useState(false)
    const [isConnected, setIsConnected] = useState(false)

    const recognitionRef = useRef<any>(null)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const videoRef = useRef<HTMLVideoElement>(null)
    const [stream, setStream] = useState<MediaStream | null>(null)

    // Scroll to bottom of chat
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages, transcript, showTranscript])

    // Load Voices
    useEffect(() => {
        const loadVoices = () => {
            const availableVoices = speechSynthesis.getVoices()
            if (availableVoices.length > 0) {
                setVoices(availableVoices)
                setVoicesLoaded(true)
                console.log('Voices loaded:', availableVoices.length)
            }
        }

        // Load voices immediately if available
        loadVoices()

        // Listen for voiceschanged event (required for Chrome/Edge)
        speechSynthesis.addEventListener('voiceschanged', loadVoices)

        return () => {
            speechSynthesis.removeEventListener('voiceschanged', loadVoices)
        }
    }, [])

    // Initialize Camera
    useEffect(() => {
        const startCamera = async () => {
            try {
                const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true })
                setStream(mediaStream)
                if (videoRef.current) {
                    videoRef.current.srcObject = mediaStream
                }
            } catch (e) {
                console.error("Camera error:", e)
                toast.error("Could not access camera. Using voice only.")
            }
        }
        startCamera()

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop())
            }
        }
    }, [])

    // Initialize Socket & Speech Recognition
    useEffect(() => {
        // Connect to Python Backend
        liveCoach.connect(
            (data) => {
                handleCoachResponse(data)
            },
            (error) => {
                console.error("Socket error:", error)
                setIsConnected(false)
                toast.error("Connection lost. Reconnecting...")
            }
        )

        // Monitor connection status hack (since liveCoach doesn't expose onConnect directly yet)
        const checkConnection = setInterval(() => {
            if (liveCoach.socket?.connected) {
                if (!isConnected) {
                    setIsConnected(true)
                    toast.success("Connected to Coach")
                }
            } else {
                if (isConnected) setIsConnected(false)
            }
        }, 1000)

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
            }
        }

        return () => {
            clearInterval(checkConnection)
            if (recognitionRef.current) recognitionRef.current.stop()
            speechSynthesis.cancel()
            liveCoach.disconnect()
        }
    }, [])

    const handleUserMessage = (text: string) => {
        if (!text.trim()) return

        // Stop recording temporarily
        if (recognitionRef.current) recognitionRef.current.stop()
        setIsRecording(false)

        const newUserMsg: Message = { role: 'user', text: text.trim() }
        setMessages(prev => [...prev, newUserMsg])
        setIsProcessing(true)

        // Send to Python Backend
        liveCoach.sendAudioText(text)
    }

    const handleCoachResponse = async (data: any) => {
        setIsProcessing(false)

        const modelMsg: Message = {
            role: 'model',
            text: data.text,
            native_text: data.native_text,
            english_text: data.english_text,
            correction: data.correction,
            pronunciation_score: data.pronunciation_score
        }

        if (data.pronunciation_score) {
            setBandScore(prev => (prev + data.pronunciation_score) / 2) // Moving average
        }

        setMessages(prev => [...prev, modelMsg])

        // Speak response
        if (data.native_text && data.english_text) {
            await speakText(data.native_text, 'ur-PK') // Assuming Urdu/Hindi context
            await new Promise(r => setTimeout(r, 500))
            await speakText(data.english_text, 'en-GB')
        } else {
            await speakText(data.text, 'en-GB')
        }

        // Resume listening
        startRecording()
    }

    const speakText = (text: string, lang: string) => {
        return new Promise<void>((resolve) => {
            // Wait for voices to load
            if (!voicesLoaded || voices.length === 0) {
                console.warn('Voices not loaded yet, waiting...')
                setTimeout(() => speakText(text, lang).then(resolve), 100)
                return
            }

            console.log(`Speaking: "${text}" in ${lang}`)
            setIsSpeaking(true)

            // Cancel any ongoing speech
            if (speechSynthesis.speaking) {
                speechSynthesis.cancel()
            }

            const utterance = new SpeechSynthesisUtterance(text)
            utterance.rate = 1.0
            utterance.pitch = 1.05

            // Enhanced voice selection with fallbacks
            const langPrefix = lang.split('-')[0]
            let selectedVoice = voices.find(v => v.lang === lang) // Exact match first
            if (!selectedVoice) {
                selectedVoice = voices.find(v => v.lang.startsWith(langPrefix)) // Language match
            }
            if (!selectedVoice) {
                selectedVoice = voices.find(v => v.lang.includes('en')) // English fallback
            }
            if (!selectedVoice) {
                selectedVoice = voices[0] // Any voice as last resort
            }

            if (selectedVoice) {
                utterance.voice = selectedVoice
                console.log(`Using voice: ${selectedVoice.name} (${selectedVoice.lang})`)
            } else {
                console.warn('No voice selected, using default')
            }

            utterance.onstart = () => {
                console.log('Speech started')
            }

            utterance.onend = () => {
                console.log('Speech ended')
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
                console.error('Error calling speechSynthesis.speak:', error)
                setIsSpeaking(false)
                resolve()
            }
        })
    }

    const startRecording = () => {
        try {
            if (recognitionRef.current) {
                recognitionRef.current.start()
                setIsRecording(true)
            }
        } catch (e) { }
    }

    const stopRecording = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop()
            setIsRecording(false)
        }
    }

    const toggleRecording = () => {
        if (isRecording) stopRecording()
        else {
            speechSynthesis.cancel()
            setIsSpeaking(false)
            startRecording()
        }
    }

    return (
        <div className="flex flex-col h-[calc(100vh-4rem)] bg-slate-950 text-white overflow-hidden relative">

            {/* Top Bar */}
            <div className="absolute top-0 left-0 right-0 p-4 z-20 flex justify-between items-center bg-gradient-to-b from-black/80 to-transparent">
                <div className="flex items-center gap-2">
                    <div className={cn("w-2 h-2 rounded-full animate-pulse shadow-[0_0_10px]", isConnected ? "bg-green-500 shadow-green-500" : "bg-red-500 shadow-red-500")} />
                    <span className="font-bold text-sm tracking-wider">LIVE COACH</span>
                </div>

                {/* Band Score Bar */}
                <div className="flex-1 max-w-xs mx-4">
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                        <span>Band Score</span>
                        <span className="text-yellow-400 font-bold">{bandScore.toFixed(1)}</span>
                    </div>
                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 transition-all duration-1000"
                            style={{ width: `${(bandScore / 9) * 100}%` }}
                        />
                    </div>
                </div>

                <div className="flex gap-2">
                    <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" onClick={() => setMagicMirror(!magicMirror)}>
                        <Sparkles className={cn("h-5 w-5", magicMirror ? "text-yellow-400" : "text-slate-400")} />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-white hover:bg-white/10" onClick={() => setShowTranscript(!showTranscript)}>
                        <MessageSquare className={cn("h-5 w-5", showTranscript ? "text-primary" : "text-slate-400")} />
                    </Button>
                </div>
            </div>

            {/* Split Screen Content */}
            <div className="flex-1 flex flex-col md:flex-row relative">

                {/* Avatar Section (Top/Left) */}
                <div className="flex-1 bg-gradient-to-br from-indigo-900 to-slate-900 flex items-center justify-center relative overflow-hidden">
                    {/* Animated Background Elements */}
                    <div className="absolute inset-0 opacity-20">
                        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500 rounded-full blur-3xl animate-pulse" />
                        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-500 rounded-full blur-3xl animate-pulse delay-1000" />
                    </div>

                    {/* CSS Avatar */}
                    <div className={cn("relative transition-transform duration-300", isSpeaking ? "scale-110" : "scale-100")}>
                        <div className="w-48 h-48 rounded-full bg-[#f3d2c1] shadow-2xl flex flex-col items-center justify-center relative z-10 border-4 border-white/10">
                            {/* Eyes */}
                            <div className="flex gap-8 mb-4">
                                <div className="w-4 h-4 bg-slate-800 rounded-full animate-[blink_4s_infinite]" />
                                <div className="w-4 h-4 bg-slate-800 rounded-full animate-[blink_4s_infinite]" />
                            </div>
                            {/* Mouth */}
                            <div className={cn(
                                "w-12 h-6 bg-red-400 rounded-full transition-all duration-100",
                                isSpeaking ? "animate-[talk_0.2s_infinite]" : "h-2 w-8"
                            )} />
                        </div>
                        {/* Shoulders */}
                        <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-64 h-32 bg-slate-800 rounded-t-full -z-0" />
                    </div>

                    <div className="absolute bottom-8 text-center w-full px-4">
                        <p className="text-white/80 font-medium text-lg animate-in fade-in slide-in-from-bottom-2">
                            {isSpeaking ? "Speaking..." : isProcessing ? "Thinking..." : "Listening..."}
                        </p>
                    </div>
                </div>

                {/* User Camera Section (Bottom/Right) */}
                <div className="flex-1 bg-black relative overflow-hidden border-t-2 md:border-t-0 md:border-l-2 border-white/10">
                    <video
                        ref={videoRef}
                        autoPlay
                        muted
                        playsInline
                        className={cn(
                            "w-full h-full object-cover transform scale-x-[-1]",
                            magicMirror && "contrast-110 saturate-125 brightness-110 blur-[0.5px]" // Beauty filter
                        )}
                    />

                    {/* Transcript Overlay on Camera */}
                    {transcript && (
                        <div className="absolute bottom-24 left-4 right-4 text-center">
                            <span className="inline-block bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-2xl text-lg font-medium">
                                {transcript}
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* Transcript Drawer */}
            {showTranscript && (
                <div className="absolute inset-y-0 right-0 w-80 bg-slate-900/95 backdrop-blur-xl border-l border-white/10 p-4 z-30 overflow-y-auto animate-in slide-in-from-right">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold">Conversation</h3>
                        <Button variant="ghost" size="sm" onClick={() => setShowTranscript(false)}><X className="h-4 w-4" /></Button>
                    </div>
                    <div className="space-y-4">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={cn("flex flex-col", msg.role === 'user' ? "items-end" : "items-start")}>
                                <div className={cn(
                                    "max-w-[90%] rounded-2xl px-4 py-3 text-sm",
                                    msg.role === 'user' ? "bg-primary text-primary-foreground" : "bg-slate-800 border border-slate-700"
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
                <Button size="icon" variant="secondary" className="rounded-full h-12 w-12 bg-white/10 hover:bg-white/20 backdrop-blur-md border-none text-white">
                    <Share2 className="h-5 w-5" />
                </Button>

                <Button
                    size="lg"
                    className={cn(
                        "h-20 w-20 rounded-full shadow-2xl transition-all duration-300 border-4 border-white/20",
                        isRecording ? "bg-red-500 hover:bg-red-600 scale-110 animate-pulse" : "bg-primary hover:bg-primary/90"
                    )}
                    onClick={toggleRecording}
                >
                    {isRecording ? (
                        <Square className="h-8 w-8 fill-current" />
                    ) : (
                        <Mic className="h-8 w-8" />
                    )}
                </Button>

                <Button size="icon" variant="secondary" className="rounded-full h-12 w-12 bg-white/10 hover:bg-white/20 backdrop-blur-md border-none text-white">
                    <Heart className="h-5 w-5" />
                </Button>
            </div>
        </div>
    )
}
