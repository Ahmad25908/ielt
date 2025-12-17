'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useLocalization } from '@/components/providers/localization-provider'
import { Globe, Menu } from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { useState } from 'react'

export function Navbar() {
    const { t, language, setLanguage } = useLocalization()
    const [isOpen, setIsOpen] = useState(false)

    const toggleLanguage = () => {
        setLanguage(language === 'en' ? 'ur' : 'en')
    }

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-14 items-center justify-between">
                <div className="flex items-center gap-2">
                    <Link href="/" className="flex items-center space-x-2">
                        <span className="font-bold text-xl">IELTS Prep</span>
                    </Link>
                </div>

                {/* Desktop Nav */}
                <nav className="hidden md:flex items-center gap-6">
                    <Link href="/dashboard" className="text-sm font-medium transition-colors hover:text-primary">
                        {t('nav.dashboard')}
                    </Link>
                    <Link href="/pricing" className="text-sm font-medium transition-colors hover:text-primary">
                        {t('nav.pricing')}
                    </Link>
                    <Button variant="ghost" size="icon" onClick={toggleLanguage}>
                        <Globe className="h-4 w-4" />
                        <span className="sr-only">Toggle language</span>
                    </Button>
                    <Link href="/login">
                        <Button variant="default" size="sm">
                            {t('nav.login')}
                        </Button>
                    </Link>
                </nav>

                {/* Mobile Nav */}
                <div className="flex md:hidden items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={toggleLanguage}>
                        <Globe className="h-4 w-4" />
                    </Button>
                    <Sheet open={isOpen} onOpenChange={setIsOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <Menu className="h-5 w-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side={language === 'ur' ? 'right' : 'left'}>
                            <nav className="flex flex-col gap-4 mt-8">
                                <Link href="/dashboard" onClick={() => setIsOpen(false)} className="text-lg font-medium">
                                    {t('nav.dashboard')}
                                </Link>
                                <Link href="/pricing" onClick={() => setIsOpen(false)} className="text-lg font-medium">
                                    {t('nav.pricing')}
                                </Link>
                                <Link href="/login" onClick={() => setIsOpen(false)}>
                                    <Button className="w-full">{t('nav.login')}</Button>
                                </Link>
                            </nav>
                        </SheetContent>
                    </Sheet>
                </div>
            </div>
        </header>
    )
}
