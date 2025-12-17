'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function TestPage() {
    const [status, setStatus] = useState('Testing...')
    const [details, setDetails] = useState<string[]>([])

    useEffect(() => {
        const testConnection = async () => {
            const supabase = createClient()
            const logs: string[] = []

            // Test 1: Check if client is created
            logs.push('✓ Supabase client created')

            // Test 2: Check environment variables
            const url = process.env.NEXT_PUBLIC_SUPABASE_URL
            const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
            logs.push(`URL: ${url ? '✓ Set' : '✗ Missing'}`)
            logs.push(`Key: ${key ? '✓ Set' : '✗ Missing'}`)

            // Test 3: Try to get session
            try {
                const { data, error } = await supabase.auth.getSession()
                if (error) {
                    logs.push(`✗ Session error: ${error.message}`)
                } else {
                    logs.push(`✓ Session check successful`)
                    logs.push(`User: ${data.session?.user?.email || 'Not logged in'}`)
                }
            } catch (err) {
                logs.push(`✗ Exception: ${err instanceof Error ? err.message : 'Unknown error'}`)
            }

            setDetails(logs)
            setStatus('Test Complete')
        }

        testConnection()
    }, [])

    return (
        <div className="container py-10">
            <Card>
                <CardHeader>
                    <CardTitle>Supabase Connection Test</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <p className="font-bold">{status}</p>
                        {details.map((detail, i) => (
                            <p key={i} className="text-sm font-mono">{detail}</p>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
