"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Empty, PageHeader, Panel, StatusPill, rp, shortDate } from "@/components/admin/ui";

type Order = { id: number; status: string; totalPrice: number | null; createdAt: string };

export default function AdminPage() {
    const [orders, setOrders] = useState<Order[] | null>(null);

    useEffect(() => {
        axios.get<Order[]>("/api/builds").then((r) => setOrders(r.data)).catch(() => setOrders([]));
    }, []);

    const list = orders ?? [];
    const now = new Date();
    const thisMonth = list.filter((o) => {
        const d = new Date(o.createdAt);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const stats = [
        { label: "New, waiting for you", value: list.filter((o) => o.status === "Not Approved").length, href: "/admin/builds?status=Not Approved" },
        { label: "In progress", value: list.filter((o) => o.status === "in-progress").length, href: "/admin/builds?status=in-progress" },
        { label: "Orders this month", value: thisMonth.length, href: "/admin/builds" },
        { label: "Value this month", value: rp(thisMonth.filter((o) => o.status !== "cancelled").reduce((s, o) => s + (o.totalPrice ?? 0), 0)), href: "/admin/builds" },
    ];
    const recent = [...list].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 8);

    return (
        <>
            <PageHeader title="Overview" description="Custom build orders from the website at a glance." />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {stats.map((s) => (
                    <Link key={s.label} href={s.href} className="rounded-xl border bg-card p-5 shadow-sm transition-colors hover:border-foreground/20">
                        <p className="text-sm text-muted-foreground">{s.label}</p>
                        <p className="mt-2 text-2xl font-semibold tabular-nums">{orders ? s.value : "—"}</p>
                    </Link>
                ))}
            </div>

            <Panel className="mt-6">
                <div className="flex items-center justify-between border-b px-5 py-3">
                    <h2 className="font-medium">Latest orders</h2>
                    <Button asChild variant="ghost" size="sm">
                        <Link href="/admin/builds">All orders <ArrowRight /></Link>
                    </Button>
                </div>
                {orders && recent.length === 0 ? (
                    <Empty>No orders yet.</Empty>
                ) : (
                    <ul className="divide-y">
                        {recent.map((o) => (
                            <li key={o.id}>
                                <Link href={`/admin/builds?open=${o.id}`} className="flex items-center gap-4 px-5 py-3 text-sm hover:bg-muted/50">
                                    <span className="w-24 font-mono font-medium">RKTN-{o.id}</span>
                                    <StatusPill status={o.status} />
                                    <span className="ml-auto tabular-nums">{rp(o.totalPrice)}</span>
                                    <span className="hidden w-44 text-right text-muted-foreground sm:block">{shortDate(o.createdAt)}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </Panel>
        </>
    );
}
