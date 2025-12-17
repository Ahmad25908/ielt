'use client'

import { cn } from '@/lib/utils'
import { Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { memo } from 'react'

interface HeatmapProps {
    words: { word: string; score: number }[]
    onWordClick?: (word: string) => void
    className?: string
}

export const Heatmap = memo(function Heatmap({ words, onWordClick, className }: HeatmapProps) {
    const getWordColor = (score: number) => {
        if (score >= 80) return 'bg-green-500/20 text-green-300 border-green-500/30'
        if (score >= 60) return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
        return 'bg-red-500/20 text-red-300 border-red-500/30'
    }

    if (words.length === 0) return null

    return (
        <div className={cn('p-4 bg-slate-900/50 rounded-lg backdrop-blur-sm border border-white/10', className)}>
            <div className="flex items-center gap-2 mb-3">
                <div className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
                <h4 className="text-sm font-semibold text-white/90">Pronunciation Analysis</h4>
            </div>

            <div className="flex flex-wrap gap-2">
                {words.map((item, idx) => (
                    <button
                        key={idx}
                        onClick={() => onWordClick?.(item.word)}
                        className={cn(
                            'px-3 py-1.5 rounded-full text-sm font-medium transition-all hover:scale-105 border backdrop-blur-sm',
                            getWordColor(item.score),
                            'cursor-pointer hover:shadow-lg'
                        )}
                        title={`Click to hear pronunciation (${item.score}%)`}
                    >
                        <span className="flex items-center gap-1">
                            {item.word}
                            <Volume2 className="h-3 w-3 opacity-60" />
                        </span>
                    </button>
                ))}
            </div>

            {/* Legend */}
            <div className="flex gap-4 mt-3 text-xs text-slate-400">
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-green-500/40 border border-green-500/30" />
                    <span>Good</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-yellow-500/40 border border-yellow-500/30" />
                    <span>Okay</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/40 border border-red-500/30" />
                    <span>Practice</span>
                </div>
            </div>
        </div>
    )
})
