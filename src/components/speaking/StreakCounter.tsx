'use client'

import { useState, useEffect } from 'react'
import { Award, Flame } from 'lucide-react'
import { cn } from '@/lib/utils'
import confetti from 'canvas-confetti'

interface StreakCounterProps {
    className?: string
}

export function StreakCounter({ className }: StreakCounterProps) {
    const [streak, setStreak] = useState(0)
    const [showBadge, setShowBadge] = useState(false)

    useEffect(() => {
        // Load streak from localStorage
        const today = new Date().toDateString()
        const lastPractice = localStorage.getItem('lastPracticeDate')
        const currentStreak = parseInt(localStorage.getItem('practiceStreak') || '0')

        if (lastPractice === today) {
            // Already practiced today
            setStreak(currentStreak)
        } else if (lastPractice) {
            const lastDate = new Date(lastPractice)
            const daysDiff = Math.floor((new Date().getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24))

            if (daysDiff === 1) {
                // Consecutive day
                const newStreak = currentStreak + 1
                setStreak(newStreak)
                localStorage.setItem('practiceStreak', newStreak.toString())
                localStorage.setItem('lastPracticeDate', today)

                // Check for milestones
                if ([7, 30, 100].includes(newStreak)) {
                    triggerConfetti()
                    setShowBadge(true)
                    setTimeout(() => setShowBadge(false), 5000)
                }
            } else if (daysDiff > 1) {
                // Streak broken, reset
                setStreak(1)
                localStorage.setItem('practiceStreak', '1')
                localStorage.setItem('lastPracticeDate', today)
            }
        } else {
            // First time
            setStreak(1)
            localStorage.setItem('practiceStreak', '1')
            localStorage.setItem('lastPracticeDate', today)
        }
    }, [])

    const triggerConfetti = () => {
        const count = 200
        const defaults = {
            origin: { y: 0.7 },
            zIndex: 9999
        }

        function fire(particleRatio: number, opts: any) {
            confetti({
                ...defaults,
                ...opts,
                particleCount: Math.floor(count * particleRatio),
            })
        }

        fire(0.25, {
            spread: 26,
            startVelocity: 55,
        })

        fire(0.2, {
            spread: 60,
        })

        fire(0.35, {
            spread: 100,
            decay: 0.91,
            scalar: 0.8,
        })

        fire(0.1, {
            spread: 120,
            startVelocity: 25,
            decay: 0.92,
            scalar: 1.2,
        })

        fire(0.1, {
            spread: 120,
            startVelocity: 45,
        })
    }

    const getBadge = () => {
        if (streak >= 100) return { icon: '🏆', color: 'text-yellow-400', label: 'Legend' }
        if (streak >= 30) return { icon: '💎', color: 'text-blue-400', label: 'Diamond' }
        if (streak >= 7) return { icon: '⭐', color: 'text-green-400', label: 'Week Warrior' }
        return null
    }

    const badge = getBadge()

    return (
        <div className={cn('relative', className)}>
            <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-full border border-orange-500/30 backdrop-blur-sm">
                <Flame className="h-5 w-5 text-orange-400 animate-pulse" />
                <div className="flex flex-col">
                    <span className="text-xs text-slate-400 leading-none">Streak</span>
                    <span className="text-lg font-bold text-orange-400 leading-none">{streak}</span>
                </div>
                {badge && (
                    <div className="ml-2 flex items-center gap-1">
                        <span className="text-lg">{badge.icon}</span>
                    </div>
                )}
            </div>

            {/* Badge Popup */}
            {showBadge && badge && (
                <div className="absolute -top-20 left-1/2 -translate-x-1/2 animate-in zoom-in slide-in-from-bottom-4 duration-500">
                    <div className="bg-gradient-to-br from-yellow-500 to-orange-600 text-white px-6 py-3 rounded-2xl shadow-2xl border-2 border-yellow-300">
                        <div className="flex items-center gap-2">
                            <Award className="h-6 w-6" />
                            <div>
                                <p className="font-bold">{badge.label}!</p>
                                <p className="text-sm opacity-90">{streak} day streak</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
