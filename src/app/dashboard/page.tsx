'use client'

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ProgressChart } from "@/components/dashboard/progress-chart"
import { useLocalization } from "@/components/providers/localization-provider"
import { PenTool, Mic, TrendingUp, Activity } from "lucide-react"

export default function DashboardPage() {
    const { t } = useLocalization()

    return (
        <div className="flex-1 space-y-4">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">{t('nav.dashboard')}</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Writing Average
                        </CardTitle>
                        <PenTool className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">6.5</div>
                        <p className="text-xs text-muted-foreground">
                            +0.5 from last week
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Speaking Average
                        </CardTitle>
                        <Mic className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">7.0</div>
                        <p className="text-xs text-muted-foreground">
                            +1.0 from last week
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Tests Taken</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">12</div>
                        <p className="text-xs text-muted-foreground">
                            +3 this week
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            Goal Progress
                        </CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">85%</div>
                        <p className="text-xs text-muted-foreground">
                            Target: Band 7.5
                        </p>
                    </CardContent>
                </Card>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <ProgressChart />
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle>Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-8">
                            <div className="flex items-center">
                                <div className="ml-4 space-y-1">
                                    <p className="text-sm font-medium leading-none">Writing Task 2</p>
                                    <p className="text-sm text-muted-foreground">
                                        Band 6.5 - &ldquo;Technology in Education&rdquo;
                                    </p>
                                </div>
                                <div className="ml-auto font-medium">2h ago</div>
                            </div>
                            <div className="flex items-center">
                                <div className="ml-4 space-y-1">
                                    <p className="text-sm font-medium leading-none">Speaking Part 2</p>
                                    <p className="text-sm text-muted-foreground">
                                        Band 7.0 - &ldquo;Describe a memorable trip&rdquo;
                                    </p>
                                </div>
                                <div className="ml-auto font-medium">1d ago</div>
                            </div>
                            <div className="flex items-center">
                                <div className="ml-4 space-y-1">
                                    <p className="text-sm font-medium leading-none">Writing Task 1</p>
                                    <p className="text-sm text-muted-foreground">
                                        Band 6.0 - &ldquo;Bar Chart Analysis&rdquo;
                                    </p>
                                </div>
                                <div className="ml-auto font-medium">3d ago</div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
