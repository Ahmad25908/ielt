'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

interface BeautifulGirlAvatarProps {
    isSpeaking: boolean
    isListening: boolean
    emotion?: 'happy' | 'neutral' | 'concerned'
    className?: string
}

export function BeautifulGirlAvatar({
    isSpeaking,
    isListening,
    emotion = 'neutral',
    className
}: BeautifulGirlAvatarProps) {
    const [blink, setBlink] = useState(false)
    const [headTilt, setHeadTilt] = useState(0)

    // Random blinking logic
    useEffect(() => {
        const blinkInterval = setInterval(() => {
            setBlink(true)
            setTimeout(() => setBlink(false), 150)
        }, Math.random() * 3000 + 3000) // Blink every 3-6 seconds

        return () => clearInterval(blinkInterval)
    }, [])

    // Random natural head movement
    useEffect(() => {
        const moveInterval = setInterval(() => {
            setHeadTilt(Math.random() * 4 - 2) // Tilt between -2 and 2 degrees
        }, 4000)
        return () => clearInterval(moveInterval)
    }, [])

    return (
        <div className={cn("relative w-full h-full flex items-center justify-center overflow-hidden", className)}>
            {/* Premium Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-b from-indigo-900/50 to-purple-900/50 backdrop-blur-sm" />

            {/* Avatar Container */}
            <div
                className="relative w-[80%] h-[80%] transition-transform duration-1000 ease-in-out"
                style={{
                    transform: `rotate(${headTilt}deg) ${isListening ? 'scale(1.05)' : 'scale(1)'}`,
                    willChange: 'transform'
                }}
            >
                <svg viewBox="0 0 400 500" className="w-full h-full drop-shadow-2xl">
                    <defs>
                        <linearGradient id="skinGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#FFE0BD" />
                            <stop offset="100%" stopColor="#FFD1A3" />
                        </linearGradient>
                        <linearGradient id="hairGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stopColor="#4A3728" />
                            <stop offset="100%" stopColor="#2C1B10" />
                        </linearGradient>
                        <filter id="softGlow">
                            <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                            <feMerge>
                                <feMergeNode in="coloredBlur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>

                    {/* Body/Blazer */}
                    <path d="M100,450 Q200,500 300,450 L320,500 L80,500 Z" fill="#1a1a2e" />
                    <path d="M100,450 L140,500 L260,500 L300,450" fill="#303050" /> {/* Inner shirt */}

                    {/* Neck */}
                    <path d="M170,350 L170,400 Q200,420 230,400 L230,350" fill="url(#skinGradient)" />

                    {/* Hair (Back) */}
                    <path d="M120,150 Q200,100 280,150 Q320,250 300,400 L100,400 Q80,250 120,150" fill="url(#hairGradient)" />

                    {/* Face Shape */}
                    <ellipse cx="200" cy="250" rx="90" ry="110" fill="url(#skinGradient)" filter="url(#softGlow)" />

                    {/* Eyes Container */}
                    <g transform={`translate(0, ${isListening ? 2 : 0})`}>
                        {/* Left Eye */}
                        <g transform="translate(165, 240)">
                            <ellipse cx="0" cy="0" rx="12" ry={blink ? 0.5 : 8} fill="#fff" />
                            <circle cx="0" cy="0" r={blink ? 0 : 4} fill="#4B6982" /> {/* Blue eyes */}
                            <path d="M-15,-12 Q0,-15 15,-12" stroke="#2C1B10" strokeWidth="2" fill="none" /> {/* Eyebrow */}
                        </g>

                        {/* Right Eye */}
                        <g transform="translate(235, 240)">
                            <ellipse cx="0" cy="0" rx="12" ry={blink ? 0.5 : 8} fill="#fff" />
                            <circle cx="0" cy="0" r={blink ? 0 : 4} fill="#4B6982" />
                            <path d="M-15,-12 Q0,-15 15,-12" stroke="#2C1B10" strokeWidth="2" fill="none" />
                        </g>
                    </g>

                    {/* Nose */}
                    <path d="M195,260 Q200,285 205,280" stroke="#E0B090" strokeWidth="2" fill="none" opacity="0.6" />

                    {/* Mouth - Animated Lip Sync */}
                    <g transform="translate(200, 310)">
                        {isSpeaking ? (
                            <path
                                d="M-15,0 Q0,15 15,0 Q0,-5 -15,0"
                                fill="#D46A6A"
                                className="animate-talk-lips"
                            />
                        ) : (
                            <path
                                d={emotion === 'happy' ? "M-15,0 Q0,10 15,0" : "M-10,0 Q0,2 10,0"}
                                stroke="#D46A6A"
                                strokeWidth="3"
                                fill="none"
                                strokeLinecap="round"
                            />
                        )}
                    </g>

                    {/* Hair (Front/Bangs) */}
                    <path d="M130,160 Q200,200 270,160 Q260,120 200,110 Q140,120 130,160" fill="url(#hairGradient)" />

                    {/* Earrings */}
                    <circle cx="120" cy="280" r="3" fill="#FFD700" />
                    <circle cx="280" cy="280" r="3" fill="#FFD700" />
                </svg>
            </div>

            <style jsx>{`
                @keyframes talk-lips {
                    0%, 100% { d: path("M-15,0 Q0,15 15,0 Q0,-5 -15,0"); }
                    50% { d: path("M-15,0 Q0,25 15,0 Q0,-10 -15,0"); }
                }
                .animate-talk-lips {
                    animation: talk-lips 0.2s infinite ease-in-out;
                }
            `}</style>
        </div>
    )
}
