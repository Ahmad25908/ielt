'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { AlertTriangle } from 'lucide-react'

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        console.error(error)
    }, [error])

    return (
        <div className="flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4">
            <div className="text-center space-y-6 max-w-md">
                <div className="flex justify-center">
                    <AlertTriangle className="h-20 w-20 text-destructive" />
                </div>
                <div className="space-y-2">
                    <h2 className="text-3xl font-semibold">Something went wrong!</h2>
                    <p className="text-muted-foreground">
                        We apologize for the inconvenience. Please try again.
                    </p>
                </div>
                <Button onClick={reset} className="w-full sm:w-auto">
                    Try again
                </Button>
            </div>
        </div>
    )
}
