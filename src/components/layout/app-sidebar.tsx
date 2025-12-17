'use client'

import { PenTool, Mic, LayoutDashboard, CreditCard } from "lucide-react"

import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarFooter,
} from "@/components/ui/sidebar"
import { useLocalization } from "@/components/providers/localization-provider"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "../ui/button"
import { useAuth } from "../providers/auth-provider"

export function AppSidebar() {
    const { t } = useLocalization()
    const pathname = usePathname()
    const { signOut } = useAuth()

    const items = [
        {
            title: t('nav.dashboard'),
            url: "/dashboard",
            icon: LayoutDashboard,
        },
        {
            title: t('dashboard.writing'),
            url: "/dashboard/writing",
            icon: PenTool,
        },
        {
            title: t('dashboard.speaking'),
            url: "/dashboard/speaking",
            icon: Mic,
        },
        {
            title: t('nav.pricing'),
            url: "/pricing",
            icon: CreditCard,
        },
    ]

    return (
        <Sidebar>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>IELTS Prep</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {items.map((item) => (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton asChild isActive={pathname === item.url}>
                                        <Link href={item.url}>
                                            <item.icon />
                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
            <SidebarFooter className="p-4">
                <Button variant="outline" onClick={signOut} className="w-full justify-start">
                    Sign Out
                </Button>
            </SidebarFooter>
        </Sidebar>
    )
}
