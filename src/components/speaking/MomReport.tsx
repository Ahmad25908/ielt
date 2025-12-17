'use client'

import { useState } from 'react'
import { Heart, Download, Share } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toast } from 'sonner'

interface MomReportProps {
    sessionData: {
        duration: number // minutes
        bandScore: number
        topicsDiscussed: string[]
    }
}

export function MomReport({ sessionData }: MomReportProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [isSpeaking, setIsSpeaking] = useState(false)

    const generateUrduReport = () => {
        const { duration, bandScore, topicsDiscussed } = sessionData

        const urduReport = `
      Assalamu Alaikum! Aaj aapke bete ya beti ne IELTS speaking ki practice ki hai.
      
      Aaj ka session ${duration} minute ka tha.
      Unka band score ${bandScore.toFixed(1)} hai, jo ke bahut acha hai!
      
      Unhone aaj in topics pe baat ki: ${topicsDiscussed.join(', ')}.
      
      Woh rozana practice kar rahe hain aur behtar ho rahe hain.
      Masha Allah! Inki mehnat rang la rahi hai.
      
      Shukriya!
    `.trim()

        return urduReport
    }

    const speakReport = () => {
        const report = generateUrduReport()

        setIsSpeaking(true)

        // Cancel any ongoing speech
        if (speechSynthesis.speaking) {
            speechSynthesis.cancel()
        }

        const utterance = new SpeechSynthesisUtterance(report)
        utterance.rate = 0.9
        utterance.pitch = 1.0

        // Try to find Urdu/Hindi voice
        const voices = speechSynthesis.getVoices()
        const urduVoice = voices.find(v =>
            v.lang.includes('ur') ||
            v.lang.includes('hi') ||
            v.name.toLowerCase().includes('urdu') ||
            v.name.toLowerCase().includes('hindi')
        )

        if (urduVoice) {
            utterance.voice = urduVoice
        }

        utterance.onend = () => {
            setIsSpeaking(false)
            toast.success('Report completed!')
        }

        utterance.onerror = () => {
            setIsSpeaking(false)
            toast.error('Failed to speak report')
        }

        speechSynthesis.speak(utterance)
    }

    const shareViaWhatsApp = () => {
        const report = generateUrduReport()
        const encodedReport = encodeURIComponent(report)
        const whatsappUrl = `https://wa.me/?text=${encodedReport}`
        window.open(whatsappUrl, '_blank')
        toast.success('Opening WhatsApp...')
    }

    return (
        <>
            <Button
                size="icon"
                variant="secondary"
                className="rounded-full h-12 w-12 bg-white/10 hover:bg-white/20 backdrop-blur-md border-none text-white"
                onClick={() => setIsOpen(true)}
            >
                <Heart className="h-5 w-5" />
            </Button>

            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="bg-slate-900 border-slate-700 text-white max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Heart className="h-5 w-5 text-pink-400" />
                            Send Report to Mom
                        </DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4">
                        <div className="bg-pink-500/10 border border-pink-500/30 rounded-lg p-4">
                            <p className="text-sm text-slate-300 leading-relaxed" style={{ direction: 'rtl', textAlign: 'right' }}>
                                {generateUrduReport()}
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <Button
                                onClick={speakReport}
                                disabled={isSpeaking}
                                className="flex-1 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600"
                            >
                                {isSpeaking ? 'Speaking...' : '🔊 Listen in Urdu'}
                            </Button>
                            <Button
                                onClick={shareViaWhatsApp}
                                className="flex-1 bg-green-600 hover:bg-green-700"
                            >
                                <Share className="h-4 w-4 mr-2" />
                                WhatsApp
                            </Button>
                        </div>

                        <p className="text-xs text-slate-500 text-center">
                            Share your progress with your family 💕
                        </p>
                    </div>
                </DialogContent>
            </Dialog>
        </>
    )
}
