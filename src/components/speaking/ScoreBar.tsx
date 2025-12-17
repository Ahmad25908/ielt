'use client'

import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

interface ScoreBarProps {
    score: number // 0-9 IELTS band score
    className?: string
}

export function ScoreBar({ score, className }: ScoreBarProps) {
    const percentage = (score / 9) * 100

    // Color based on score
    const getColor = () => {
        if (score >= 7) return 'from-green-500 to-emerald-600'
        if (score >= 5) return 'from-yellow-500 to-amber-600'
        return 'from-red-500 to-orange-600'
    }

    return (
        <div className={cn('flex-1 max-w-xs', className)}>
            <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span className="font-medium">Band Score</span>
                <span className={cn(
                    'font-bold transition-colors',
                    score >= 7 ? 'text-green-400' : score >= 5 ? 'text-yellow-400' : 'text-red-400'
                )}>
                    {score.toFixed(1)}
                </span>
            </div>

            <div className="h-2 bg-slate-800/50 rounded-full overflow-hidden backdrop-blur-sm border border-white/5">
                <div
                    className={cn(
                        'h-full transition-all duration-1000 ease-out bg-gradient-to-r',
                        getColor()
                    )}
                    style={{ width: `${percentage}%` }}
                />
            </div>

            {/* Score guide */}
            <div className="flex justify-between text-[10px] text-slate-500 mt-1 px-1">
                <span>0</span>
                <span>4.5</span>
                <span>9</span>
            </div>
        </div>
    )
}
