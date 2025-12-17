'use client'

import { useState, useRef } from 'react'
import { Share2, Download, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { toast } from 'sonner'

interface ShareClipProps {
    videoRef: React.RefObject<HTMLVideoElement | null>
}

export function ShareClip({ videoRef }: ShareClipProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [isRecording, setIsRecording] = useState(false)
    const [recordedUrl, setRecordedUrl] = useState<string | null>(null)
    const mediaRecorderRef = useRef<MediaRecorder | null>(null)
    const chunksRef = useRef<Blob[]>([])

    const startRecording = async () => {
        try {
            if (!videoRef.current || !videoRef.current.srcObject) {
                toast.error('Camera not available')
                return
            }

            const stream = videoRef.current.srcObject as MediaStream
            const mediaRecorder = new MediaRecorder(stream, {
                mimeType: 'video/webm;codecs=vp8,opus'
            })

            chunksRef.current = []

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data)
                }
            }

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: 'video/webm' })
                const url = URL.createObjectURL(blob)
                setRecordedUrl(url)
                setIsRecording(false)
            }

            mediaRecorderRef.current = mediaRecorder
            mediaRecorder.start()
            setIsRecording(true)

            // Auto-stop after 15 seconds
            setTimeout(() => {
                if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
                    mediaRecorderRef.current.stop()
                }
            }, 15000)

            toast.success('Recording started (15 seconds)')
        } catch (error) {
            console.error('Recording error:', error)
            toast.error('Failed to start recording')
        }
    }

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
            mediaRecorderRef.current.stop()
        }
    }

    const downloadClip = () => {
        if (!recordedUrl) return

        const a = document.createElement('a')
        a.href = recordedUrl
        a.download = `ielts-practice-${Date.now()}.webm`
        a.click()
        toast.success('Clip downloaded!')
    }

    const shareClip = async () => {
        if (!recordedUrl) return

        try {
            const blob = await fetch(recordedUrl).then(r => r.blob())
            const file = new File([blob], `ielts-practice-${Date.now()}.webm`, { type: 'video/webm' })

            if (navigator.share && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    title: 'My IELTS Speaking Practice',
                    text: 'Check out my practice session!',
                    files: [file]
                })
                toast.success('Shared successfully!')
            } else {
                // Fallback: copy link
                toast.info('Sharing not supported. Downloading instead.')
                downloadClip()
            }
        } catch (error) {
            console.error('Share error:', error)
            toast.error('Failed to share')
        }
    }

    return (
        <>
            <Button
                size="icon"
                variant="secondary"
                className="rounded-full h-12 w-12 bg-white/10 hover:bg-white/20 backdrop-blur-md border-none text-white"
                onClick={() => setIsOpen(true)}
            >
                <Share2 className="h-5 w-5" />
            </Button>

            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogContent className="bg-slate-900 border-slate-700 text-white">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Share2 className="h-5 w-5 text-primary" />
                            Share Your Best Moment
                        </DialogTitle>
                    </DialogHeader>

                    <div className="space-y-4">
                        {!recordedUrl ? (
                            <div className="text-center py-8">
                                <p className="text-slate-400 mb-6">
                                    Record a 15-second clip of your practice session
                                </p>
                                <Button
                                    onClick={isRecording ? stopRecording : startRecording}
                                    className={isRecording ? 'bg-red-500 hover:bg-red-600' : ''}
                                    disabled={isRecording}
                                >
                                    {isRecording ? 'Recording...' : 'Start Recording'}
                                </Button>
                                {isRecording && (
                                    <p className="text-sm text-yellow-400 mt-4 animate-pulse">
                                        Recording will auto-stop in 15 seconds
                                    </p>
                                )}
                            </div>
                        ) : (
                            <div>
                                <video
                                    src={recordedUrl}
                                    controls
                                    className="w-full rounded-lg mb-4"
                                />
                                <div className="flex gap-2">
                                    <Button onClick={shareClip} className="flex-1">
                                        <Share2 className="h-4 w-4 mr-2" />
                                        Share
                                    </Button>
                                    <Button onClick={downloadClip} variant="outline" className="flex-1">
                                        <Download className="h-4 w-4 mr-2" />
                                        Download
                                    </Button>
                                    <Button
                                        onClick={() => {
                                            setRecordedUrl(null)
                                            if (recordedUrl) URL.revokeObjectURL(recordedUrl)
                                        }}
                                        variant="ghost"
                                        size="icon"
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    )
}
