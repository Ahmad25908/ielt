'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useLocalization } from '@/components/providers/localization-provider'
import { PenTool, Mic, TrendingUp, CheckCircle } from 'lucide-react'

export default function Home() {
  const { t } = useLocalization()

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="flex-1 flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center space-y-8 text-center">
            <div className="space-y-4 max-w-3xl">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600">
                {t('hero.title')}
              </h1>
              <p className="mx-auto max-w-[700px] text-gray-600 md:text-xl dark:text-gray-300">
                {t('hero.subtitle')}
              </p>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Link href="/login">
                <Button size="lg" className="w-full sm:w-auto text-lg px-8 py-6">
                  {t('hero.cta')}
                </Button>
              </Link>
              <Link href="/pricing">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg px-8 py-6">
                  {t('nav.pricing')}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-gray-900">
        <div className="container px-4 md:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
              Powerful Features
            </h2>
            <p className="mt-4 text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Everything you need to ace your IELTS exam
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <Card className="border-2 hover:border-blue-500 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-blue-100 dark:bg-blue-900 flex items-center justify-center mb-4">
                  <PenTool className="w-6 h-6 text-blue-600 dark:text-blue-300" />
                </div>
                <CardTitle>Writing Checker</CardTitle>
                <CardDescription>
                  AI-powered essay grading for Task 1 & 2 with detailed feedback
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-purple-500 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-purple-100 dark:bg-purple-900 flex items-center justify-center mb-4">
                  <Mic className="w-6 h-6 text-purple-600 dark:text-purple-300" />
                </div>
                <CardTitle>Speaking Evaluation</CardTitle>
                <CardDescription>
                  Record and get instant feedback on fluency, vocabulary, and pronunciation
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="border-2 hover:border-green-500 transition-colors">
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900 flex items-center justify-center mb-4">
                  <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-300" />
                </div>
                <CardTitle>Progress Tracking</CardTitle>
                <CardDescription>
                  Visual charts and analytics to monitor your improvement over time
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="container px-4 md:px-6">
          <div className="grid gap-12 lg:grid-cols-2 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl">
                Why Choose Our Platform?
              </h2>
              <div className="space-y-4">
                {[
                  'Instant AI-powered feedback',
                  'Bilingual support (English & Urdu)',
                  'Unlimited practice tests',
                  'Band 9 sample essays',
                  'Affordable pricing for Pakistani students'
                ].map((benefit, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-lg">{benefit}</span>
                  </div>
                ))}
              </div>
              <Link href="/login">
                <Button size="lg" className="mt-4">
                  Get Started Now
                </Button>
              </Link>
            </div>
            <div className="bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 rounded-2xl p-8 h-[400px] flex items-center justify-center">
              <div className="text-center space-y-4">
                <div className="text-6xl font-bold text-blue-600 dark:text-blue-300">7.5+</div>
                <p className="text-xl font-semibold">Average Band Score</p>
                <p className="text-gray-600 dark:text-gray-300">Achieved by our students</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
