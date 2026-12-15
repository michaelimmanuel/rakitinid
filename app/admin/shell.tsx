"use client";

import { usePathname } from "next/navigation";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { Toaster } from "@/components/ui/toaster";

// data-admin switches the whole document (portals included) to the light theme, see globals.css
export function AdminShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    if (pathname === "/admin/login") {
        return <div data-admin className="min-h-screen text-foreground">{children}</div>;
    }

    return (
        <div data-admin className="text-foreground">
            <SidebarProvider>
                <AppSidebar />
                <SidebarInset className="bg-transparent">
                    <header className="sticky top-0 z-20 flex h-12 items-center border-b bg-background/80 px-3 backdrop-blur">
                        <SidebarTrigger />
                    </header>
                    <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main>
                </SidebarInset>
            </SidebarProvider>
            <Toaster />
        </div>
    );
}
