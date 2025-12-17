'use client'

import { cn } from '@/lib/utils'

interface AvatarProps {
    isSpeaking: boolean
    isProcessing: boolean
    className?: string
}

export function Avatar({ isSpeaking, isProcessing, className }: AvatarProps) {
    const status = isProcessing ? 'Thinking...' : isSpeaking ? 'Speaking...' : 'Listening...'

    return (
        <div className={cn('flex flex-col items-center justify-center relative', className)}>
            {/* Animated Background Elements */}
            <div className="absolute inset-0 opacity-20 pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-500 rounded-full blur-3xl animate-pulse" />
                <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-purple-500 rounded-full blur-3xl animate-pulse delay-1000"
                    style={{ animationDelay: '1s' }} />
            </div>

            {/* Avatar Face */}
            <div className={cn(
                'relative transition-transform duration-300 z-10',
                isSpeaking ? 'scale-110' : 'scale-100'
            )}>
                {/* Head */}
                <div className="w-48 h-48 rounded-full bg-gradient-to-br from-[#f3d2c1] to-[#e8c4b0] shadow-2xl flex flex-col items-center justify-center relative border-4 border-white/10">
                    {/* Eyes */}
                    <div className="flex gap-8 mb-4">
                        <div className="w-4 h-4 bg-slate-800 rounded-full animate-blink" />
                        <div className="w-4 h-4 bg-slate-800 rounded-full animate-blink"
                            style={{ animationDelay: '0.1s' }} />
                    </div>

                    {/* Mouth */}
                    <div className={cn(
                        'bg-gradient-to-b from-red-400 to-red-500 rounded-full transition-all duration-100',
                        isSpeaking
                            ? 'w-12 h-6 animate-talk'
                            : 'w-8 h-2'
                    )} />

                    {/* Blush */}
                    <div className="absolute left-6 top-24 w-6 h-3 bg-pink-300 rounded-full opacity-40 blur-sm" />
                    <div className="absolute right-6 top-24 w-6 h-3 bg-pink-300 rounded-full opacity-40 blur-sm" />
                </div>

                {/* Shoulders/Body */}
                <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-64 h-32 bg-gradient-to-b from-indigo-600 to-indigo-800 rounded-t-full -z-10 shadow-xl" />
            </div>

            {/* Status Text */}
            <div className="mt-24 text-center">
                <p className="text-white/90 font-medium text-lg animate-in fade-in slide-in-from-bottom-2 flex items-center gap-2 justify-center">
                    {isProcessing && (
                        <span className="inline-flex gap-1">
                            <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </span>
                    )}
                    <span>{status}</span>
                </p>
            </div>

            <style jsx>{`
        @keyframes blink {
          0%, 90%, 100% { transform: scaleY(1); }
          95% { transform: scaleY(0.1); }
        }
        
        @keyframes talk {
          0%, 100% { height: 1.5rem; border-radius: 9999px; }
          50% { height: 1rem; border-radius: 9999px 9999px 9999px 9999px; }
        }
        
        .animate-blink {
          animation: blink 4s infinite;
        }
        
        .animate-talk {
          animation: talk 0.2s infinite;
        }
      `}</style>
        </div>
    )
}
