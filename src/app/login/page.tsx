'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useLocalization } from '@/components/providers/localization-provider'
import { Loader2, AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState<string | null>(null)
    const router = useRouter()
    const supabase = createClient()
    const { t } = useLocalization()

    const handleEmailAuth = async (type: 'login' | 'signup') => {
        setLoading(true)
        setError(null)
        setSuccess(null)

        try {
            if (type === 'signup') {
                // Signup with email confirmation disabled for development
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: `${window.location.origin}/auth/callback`,
                    }
                })

                if (error) throw error

                console.log('Signup response:', data)

                if (data.user) {
                    if (data.user.identities && data.user.identities.length === 0) {
                        setError('This email is already registered. Please login instead.')
                    } else if (data.session) {
                        // Email confirmation is disabled - user is logged in immediately
                        setSuccess('Account created successfully! Redirecting...')
                        setTimeout(() => {
                            router.push('/dashboard')
                            router.refresh()
                        }, 1000)
                    } else {
                        // Email confirmation is required
                        setSuccess('Account created! Please check your email to confirm your account before logging in.')
                    }
                } else {
                    setError('Signup failed. Please try again.')
                }
            } else {
                // Login
                const { data, error } = await supabase.auth.signInWithPassword({ email, password })

                if (error) throw error

                console.log('Login response:', data)

                setSuccess('Login successful! Redirecting...')
                setTimeout(() => {
                    router.push('/dashboard')
                    router.refresh()
                }, 1000)
            }
        } catch (err) {
            console.error('Auth error:', err)
            setError(err instanceof Error ? err.message : 'An error occurred')
        } finally {
            setLoading(false)
        }
    }

    const handleGoogleLogin = async () => {
        setLoading(true)
        setError(null)
        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/auth/callback`,
            },
        })
        if (error) {
            setError('Google login is not configured. Please use email/password or contact support.')
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center py-10 px-4">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-bold text-center">{t('nav.login')}</CardTitle>
                    <CardDescription className="text-center">
                        Enter your email and password to access your account
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="grid gap-4">
                        <Tabs defaultValue="login" className="w-full">
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="login">Login</TabsTrigger>
                                <TabsTrigger value="signup">Sign Up</TabsTrigger>
                            </TabsList>
                            <TabsContent value="login">
                                <div className="grid gap-4 mt-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="email">Email</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="m@example.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            disabled={loading}
                                            onKeyDown={(e) => e.key === 'Enter' && handleEmailAuth('login')}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="password">Password</Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            disabled={loading}
                                            onKeyDown={(e) => e.key === 'Enter' && handleEmailAuth('login')}
                                        />
                                    </div>
                                    <Button className="w-full" onClick={() => handleEmailAuth('login')} disabled={loading}>
                                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Login
                                    </Button>
                                </div>
                            </TabsContent>
                            <TabsContent value="signup">
                                <div className="grid gap-4 mt-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="signup-email">Email</Label>
                                        <Input
                                            id="signup-email"
                                            type="email"
                                            placeholder="m@example.com"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            disabled={loading}
                                        />
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="signup-password">Password</Label>
                                        <Input
                                            id="signup-password"
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            disabled={loading}
                                            placeholder="Minimum 6 characters"
                                        />
                                    </div>
                                    <Button className="w-full" onClick={() => handleEmailAuth('signup')} disabled={loading}>
                                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        Sign Up
                                    </Button>
                                </div>
                            </TabsContent>
                        </Tabs>

                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <span className="w-full border-t" />
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-background px-2 text-muted-foreground">
                                    Or continue with
                                </span>
                            </div>
                        </div>

                        <Button variant="outline" onClick={handleGoogleLogin} disabled={loading}>
                            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            Google (Setup Required)
                        </Button>

                        <Alert>
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription className="text-xs">
                                To enable Google login, configure OAuth in your Supabase dashboard under Authentication → Providers
                            </AlertDescription>
                        </Alert>
                    </div>
                </CardContent>
                <CardFooter className="flex flex-col gap-2">
                    {error && <Alert variant="destructive" className="w-full"><AlertDescription>{error}</AlertDescription></Alert>}
                    {success && <Alert className="w-full border-green-500"><AlertDescription className="text-green-600">{success}</AlertDescription></Alert>}
                </CardFooter>
            </Card>
        </div>
    )
}
