'use client'

import React, { createContext, useContext, useState } from 'react'

type Language = 'en' | 'ur'

interface LocalizationContextType {
    language: Language
    setLanguage: (lang: Language) => void
    t: (key: string) => string
    dir: 'ltr' | 'rtl'
}

const LocalizationContext = createContext<LocalizationContextType | undefined>(undefined)

export const translations = {
    en: {
        'nav.home': 'Home',
        'nav.dashboard': 'Dashboard',
        'nav.pricing': 'Pricing',
        'nav.login': 'Login',
        'hero.title': 'Master IELTS Writing & Speaking',
        'hero.subtitle': 'AI-powered grading for Pakistani students. Get instant band scores and feedback.',
        'hero.cta': 'Start Free Trial',
        'dashboard.writing': 'Writing Checker',
        'dashboard.speaking': 'Speaking Checker',
        'dashboard.progress': 'Your Progress',
        'upload.label': 'Upload Essay or Paste Text',
        'upload.button': 'Grade My Essay',
        'speaking.record': 'Start Recording',
        'speaking.stop': 'Stop Recording',
        'result.band': 'Band Score',
        'result.feedback': 'Feedback',
        'common.loading': 'Loading...',
        'common.error': 'Something went wrong',
    },
    ur: {
        'nav.home': 'ہوم',
        'nav.dashboard': 'ڈیش بورڈ',
        'nav.pricing': 'قیمتیں',
        'nav.login': 'لاگ ان',
        'hero.title': 'IELTS کی تحریر اور بول چال میں مہارت حاصل کریں',
        'hero.subtitle': 'پاکستانی طلباء کے لیے AI سے چلنے والی گریڈنگ۔ فوری بینڈ سکور اور فیڈ بیک حاصل کریں۔',
        'hero.cta': 'مفت ٹرائل شروع کریں',
        'dashboard.writing': 'رائٹنگ چیکر',
        'dashboard.speaking': 'سپیکنگ چیکر',
        'dashboard.progress': 'آپ کی پیشرفت',
        'upload.label': 'مضمون اپ لوڈ کریں یا متن پیسٹ کریں',
        'upload.button': 'میرے مضمون کی درجہ بندی کریں',
        'speaking.record': 'ریکارڈنگ شروع کریں',
        'speaking.stop': 'ریکارڈنگ بند کریں',
        'result.band': 'بینڈ سکور',
        'result.feedback': 'فیڈ بیک',
        'common.loading': 'لوڈ ہو رہا ہے...',
        'common.error': 'کچھ غلط ہو گیا',
    },
}

export function LocalizationProvider({ children }: { children: React.ReactNode }) {
    const [language, setLanguage] = useState<Language>('en')

    const t = (key: string) => {
        return translations[language][key as keyof typeof translations['en']] || key
    }

    const dir = language === 'ur' ? 'rtl' : 'ltr'

    return (
        <LocalizationContext.Provider value={{ language, setLanguage, t, dir }}>
            <div dir={dir} className={language === 'ur' ? 'font-urdu' : 'font-sans'}>
                {children}
            </div>
        </LocalizationContext.Provider>
    )
}

export function useLocalization() {
    const context = useContext(LocalizationContext)
    if (context === undefined) {
        throw new Error('useLocalization must be used within a LocalizationProvider')
    }
    return context
}
