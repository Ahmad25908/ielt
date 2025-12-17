'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function DebugPage() {
    const [email, setEmail] = useState('test@example.com')
    const [password, setPassword] = useState('password123')
    const [result, setResult] = useState<string>('')
    const [loading, setLoading] = useState(false)

    const testSignup = async () => {
        setLoading(true)
        setResult('Testing signup...')
        const supabase = createClient()

        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
            })

            if (error) {
                setResult(`❌ Error: ${error.message}\nCode: ${error.status}\nDetails: ${JSON.stringify(error, null, 2)}`)
            } else {
                setResult(`✅ Success!\nUser: ${JSON.stringify(data.user, null, 2)}\nSession: ${data.session ? 'Created' : 'Pending email confirmation'}`)
            }
        } catch (err) {
            setResult(`❌ Exception: ${err instanceof Error ? err.message : JSON.stringify(err)}`)
        } finally {
            setLoading(false)
        }
    }

    const testConnection = async () => {
        setLoading(true)
        setResult('Testing connection...')
        const supabase = createClient()

        try {
            const { data, error } = await supabase.auth.getSession()
            if (error) {
                setResult(`❌ Connection Error: ${error.message}`)
            } else {
                setResult(`✅ Connection OK!\nSession: ${data.session ? 'Active' : 'None'}\nURL: ${process.env.NEXT_PUBLIC_SUPABASE_URL}\nKey: ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.substring(0, 20)}...`)
            }
        } catch (err) {
            setResult(`❌ Exception: ${err instanceof Error ? err.message : JSON.stringify(err)}`)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="container py-10 max-w-2xl">
            <Card>
                <CardHeader>
                    <CardTitle>Supabase Debug Tool</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-2">
                        <label>Email</label>
                        <Input value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div className="grid gap-2">
                        <label>Password</label>
                        <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    <div className="flex gap-2">
                        <Button onClick={testConnection} disabled={loading}>Test Connection</Button>
                        <Button onClick={testSignup} disabled={loading}>Test Signup</Button>
                    </div>
                    {result && (
                        <pre className="bg-muted p-4 rounded text-xs overflow-auto max-h-96">
                            {result}
                        </pre>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
