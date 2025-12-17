'use client'

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const data = [
    {
        name: "Week 1",
        writing: 5.5,
        speaking: 6.0,
    },
    {
        name: "Week 2",
        writing: 6.0,
        speaking: 6.5,
    },
    {
        name: "Week 3",
        writing: 6.5,
        speaking: 6.5,
    },
    {
        name: "Week 4",
        writing: 7.0,
        speaking: 7.5,
    },
]

export function ProgressChart() {
    return (
        <Card className="col-span-4">
            <CardHeader>
                <CardTitle>Band Score Progress</CardTitle>
                <CardDescription>Your improvement over the last 4 weeks</CardDescription>
            </CardHeader>
            <CardContent className="pl-2">
                <ResponsiveContainer width="100%" height={350}>
                    <BarChart data={data}>
                        <XAxis
                            dataKey="name"
                            stroke="#888888"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke="#888888"
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => `${value}`}
                            domain={[0, 9]}
                        />
                        <Tooltip
                            cursor={{ fill: 'transparent' }}
                            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        />
                        <Bar dataKey="writing" fill="currentColor" radius={[4, 4, 0, 0]} className="fill-primary" name="Writing" />
                        <Bar dataKey="speaking" fill="currentColor" radius={[4, 4, 0, 0]} className="fill-muted-foreground" name="Speaking" />
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}
