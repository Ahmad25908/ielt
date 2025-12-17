'use client'

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Check } from "lucide-react"
import { useLocalization } from "@/components/providers/localization-provider"
import { useState } from "react"

const plans = [
    {
        name: "Basic",
        price: "$12",
        period: "/month",
        description: "Essential tools for IELTS preparation",
        features: [
            "3 Writing corrections per week",
            "3 Speaking evaluations per week",
            "Basic progress tracking",
            "Email support",
        ],
        priceId: "price_basic_id_placeholder",
    },
    {
        name: "Pro",
        price: "$25",
        period: "/month",
        description: "Unlimited access to all features",
        features: [
            "Unlimited Writing corrections",
            "Unlimited Speaking evaluations",
            "Advanced analytics & insights",
            "Priority support",
            "Band 9 sample essays",
        ],
        priceId: "price_pro_id_placeholder",
    },
]

export default function PricingPage() {
    const { t } = useLocalization()
    const [loading, setLoading] = useState<string | null>(null)

    const handleSubscribe = async (priceId: string) => {
        setLoading(priceId)
        try {
            const response = await fetch('/api/stripe/checkout', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ priceId }),
            })

            const { url } = await response.json()

            // Modern approach: redirect directly to the checkout URL
            if (url) {
                window.location.href = url
            }
        } catch (error) {
            console.error(error)
            alert("Failed to start checkout. Please check your configuration.")
        } finally {
            setLoading(null)
        }
    }

    return (
        <div className="container py-10">
            <div className="text-center mb-10 space-y-4">
                <h2 className="text-3xl font-bold tracking-tight">{t('nav.pricing')}</h2>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                    Choose the plan that fits your needs. Start with a free trial or upgrade for unlimited access.
                </p>
            </div>

            <div className="grid gap-8 md:grid-cols-2 lg:max-w-4xl lg:mx-auto">
                {plans.map((plan) => (
                    <Card key={plan.name} className="flex flex-col">
                        <CardHeader>
                            <CardTitle className="text-2xl">{plan.name}</CardTitle>
                            <CardDescription>{plan.description}</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-1">
                            <div className="text-4xl font-bold mb-6">
                                {plan.price}
                                <span className="text-sm font-normal text-muted-foreground">{plan.period}</span>
                            </div>
                            <ul className="space-y-3">
                                {plan.features.map((feature) => (
                                    <li key={feature} className="flex items-center gap-2">
                                        <Check className="h-4 w-4 text-green-500" />
                                        <span className="text-sm">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                        <CardFooter>
                            <Button
                                className="w-full"
                                onClick={() => handleSubscribe(plan.priceId)}
                                disabled={loading === plan.priceId}
                            >
                                {loading === plan.priceId ? "Processing..." : "Subscribe Now"}
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    )
}
