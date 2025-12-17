'use client'

import { useState, useRef } from 'react'
import { Button } from "@/components/ui/button"
import { Mic, Square } from "lucide-react"

interface AudioRecorderProps {
    onRecordingComplete: (audioBlob: Blob) => void
}

export function AudioRecorder({ onRecordingComplete }: AudioRecorderProps) {
    const [isRecording, setIsRecording] = useState(false)
    const [recordingTime, setRecordingTime] = useState(0)
    const mediaRecorderRef = useRef<MediaRecorder | null>(null)
    const chunksRef = useRef<Blob[]>([])
    const timerRef = useRef<NodeJS.Timeout | null>(null)

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            const mediaRecorder = new MediaRecorder(stream)
            mediaRecorderRef.current = mediaRecorder
            chunksRef.current = []

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunksRef.current.push(e.data)
                }
            }

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' })
                onRecordingComplete(audioBlob)
                stream.getTracks().forEach(track => track.stop())
            }

            mediaRecorder.start()
            setIsRecording(true)

            timerRef.current = setInterval(() => {
                setRecordingTime(prev => prev + 1)
            }, 1000)
        } catch (error) {
            console.error("Error accessing microphone:", error)
            alert("Could not access microphone. Please check permissions.")
        }
    }

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop()
            setIsRecording(false)
            if (timerRef.current) {
                clearInterval(timerRef.current)
                setRecordingTime(0)
            }
        }
    }

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins}:${secs.toString().padStart(2, '0')}`
    }

    return (
        <div className="flex flex-col items-center gap-4 p-6 border rounded-lg bg-muted/50">
            <div className="text-4xl font-mono font-bold">
                {formatTime(recordingTime)}
            </div>

            {!isRecording ? (
                <Button size="lg" className="rounded-full w-16 h-16" onClick={startRecording}>
                    <Mic className="h-8 w-8" />
                </Button>
            ) : (
                <Button size="lg" variant="destructive" className="rounded-full w-16 h-16 animate-pulse" onClick={stopRecording}>
                    <Square className="h-8 w-8" />
                </Button>
            )}

            <p className="text-sm text-muted-foreground">
                {isRecording ? "Recording in progress..." : "Click to start recording"}
            </p>
        </div>
    )
}
