'use client'

import { useState } from 'react'
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useLocalization } from "@/components/providers/localization-provider"
import { gradeEssay, GradeResult } from '@/app/actions/grade-essay'
import { Loader2, Download, CheckCircle } from "lucide-react"
import jsPDF from 'jspdf'

export default function WritingCheckerPage() {
    const { t } = useLocalization()
    const [essay, setEssay] = useState('')
    const [taskType, setTaskType] = useState<'task1' | 'task2'>('task2')
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState<GradeResult | null>(null)

    const handleGrade = async () => {
        if (!essay.trim()) return
        setLoading(true)
        try {
            const data = await gradeEssay(essay, taskType)
            setResult(data)
        } catch (error) {
            console.error(error)
            alert(t('common.error'))
        } finally {
            setLoading(false)
        }
    }

    const downloadPDF = () => {
        if (!result) return
        const doc = new jsPDF()

        doc.setFontSize(20)
        doc.text("IELTS Writing Result", 20, 20)

        doc.setFontSize(12)
        doc.text(`Band Score: ${result.band}`, 20, 40)
        doc.text(`Task Response: ${result.taskResponse}`, 20, 50)
        doc.text(`Coherence & Cohesion: ${result.coherenceCohesion}`, 20, 60)
        doc.text(`Lexical Resource: ${result.lexicalResource}`, 20, 70)
        doc.text(`Grammatical Range: ${result.grammaticalRange}`, 20, 80)

        doc.text("Feedback:", 20, 100)
        const splitFeedback = doc.splitTextToSize(result.feedback, 170)
        doc.text(splitFeedback, 20, 110)

        doc.save("ielts-result.pdf")
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">{t('dashboard.writing')}</h2>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <Card className="h-fit">
                    <CardHeader>
                        <CardTitle>{t('upload.label')}</CardTitle>
                        <CardDescription>Select task type and paste your essay below.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Select value={taskType} onValueChange={(v: 'task1' | 'task2') => setTaskType(v)}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select Task Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="task1">Task 1 (Report/Letter)</SelectItem>
                                <SelectItem value="task2">Task 2 (Essay)</SelectItem>
                            </SelectContent>
                        </Select>
                        <Textarea
                            placeholder="Paste your essay here..."
                            className="min-h-[400px] resize-none"
                            value={essay}
                            onChange={(e) => setEssay(e.target.value)}
                        />
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full" onClick={handleGrade} disabled={loading || !essay.trim()}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {t('upload.button')}
                        </Button>
                    </CardFooter>
                </Card>

                {result && (
                    <Card className="h-fit border-primary">
                        <CardHeader>
                            <CardTitle className="flex items-center justify-between">
                                <span>Result</span>
                                <span className="text-2xl font-bold text-primary">Band {result.band}</span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <p className="text-sm text-muted-foreground">Task Response</p>
                                    <p className="font-medium">{result.taskResponse}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm text-muted-foreground">Coherence</p>
                                    <p className="font-medium">{result.coherenceCohesion}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm text-muted-foreground">Lexical Resource</p>
                                    <p className="font-medium">{result.lexicalResource}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm text-muted-foreground">Grammar</p>
                                    <p className="font-medium">{result.grammaticalRange}</p>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-semibold flex items-center gap-2">
                                    <CheckCircle className="h-4 w-4 text-green-500" />
                                    Feedback
                                </h4>
                                <p className="text-sm text-muted-foreground leading-relaxed">
                                    {result.feedback}
                                </p>
                            </div>

                            <div className="space-y-2">
                                <h4 className="font-semibold">Improved Version</h4>
                                <div className="bg-muted p-4 rounded-md text-sm max-h-[200px] overflow-y-auto">
                                    {result.improvedVersion}
                                </div>
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button variant="outline" className="w-full" onClick={downloadPDF}>
                                <Download className="mr-2 h-4 w-4" />
                                Download PDF
                            </Button>
                        </CardFooter>
                    </Card>
                )}
            </div>
        </div>
    )
}
