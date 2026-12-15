"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import axios from "axios";
import {
    LayoutDashboard, ClipboardList, Wrench, Hammer, Cpu, CircuitBoard, MemoryStick, Gpu, HardDrive, Zap, Box, Fan,
    Mouse, Snowflake, Monitor, MonitorSmartphone, Images, LogOut,
} from "lucide-react";
import {
    Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
    SidebarMenu, SidebarMenuButton, SidebarMenuItem,
} from "@/components/ui/sidebar";

const nav = [
    { label: "", items: [{ title: "Overview", url: "/admin", icon: LayoutDashboard }] },
    {
        label: "Orders",
        items: [
            { title: "Orders", url: "/admin/builds", icon: ClipboardList },
            { title: "New build", url: "/admin/builds/create", icon: Hammer },
            { title: "Service invoice", url: "/admin/service", icon: Wrench },
        ],
    },
    {
        label: "Parts",
        items: [
            { title: "Processors", url: "/admin/database/processor", icon: Cpu },
            { title: "Motherboards", url: "/admin/database/motherboard", icon: CircuitBoard },
            { title: "RAM", url: "/admin/database/ram", icon: MemoryStick },
            { title: "GPUs", url: "/admin/database/gpu", icon: Gpu },
            { title: "Storage", url: "/admin/database/storage", icon: HardDrive },
            { title: "Power supplies", url: "/admin/database/psu", icon: Zap },
            { title: "Cases", url: "/admin/database/casing", icon: Box },
            { title: "Coolers", url: "/admin/database/cooler", icon: Snowflake },
            { title: "Fans", url: "/admin/database/fan", icon: Fan },
            { title: "Monitors", url: "/admin/database/monitor", icon: Monitor },
            { title: "Accessories", url: "/admin/database/accessories", icon: Mouse },
        ],
    },
    {
        label: "Website",
        items: [
            { title: "Prebuilt PCs", url: "/admin/prebuilt", icon: MonitorSmartphone },
            { title: "Banners", url: "/admin/banner", icon: Images },
        ],
    },
];

export function AppSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    // the longest matching url wins, so /admin/builds/create doesn't also light up /admin/builds
    const active = nav.flatMap((g) => g.items).filter((i) => pathname === i.url || pathname.startsWith(i.url + "/"))
        .sort((a, b) => b.url.length - a.url.length)[0]?.url;

    const logout = async () => {
        await axios.delete("/api/admin/login").catch(() => {});
        router.push("/admin/login");
    };

    return (
        <Sidebar>
            <SidebarHeader className="border-b px-4 py-4">
                <Link href="/admin" className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rakitin-orange text-sm font-bold text-white">R</span>
                    <span className="leading-tight">
                        <span className="block text-sm font-semibold">Rakitinlah</span>
                        <span className="block text-xs text-muted-foreground">Admin</span>
                    </span>
                </Link>
            </SidebarHeader>
            <SidebarContent>
                {nav.map((group) => (
                    <SidebarGroup key={group.label || "top"}>
                        {group.label && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {group.items.map((item) => (
                                    <SidebarMenuItem key={item.url}>
                                        <SidebarMenuButton asChild isActive={item.url === active}>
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
                ))}
            </SidebarContent>
            <SidebarFooter className="border-t">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton onClick={logout}>
                            <LogOut />
                            <span>Log out</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}
