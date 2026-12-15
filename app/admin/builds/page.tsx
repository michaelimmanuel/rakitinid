"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import axios from "axios";
import { ArrowDown, ArrowUp, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Empty, PageHeader, Panel, STATUSES, STATUS_LABEL, StatusPill, rp, shortDate } from "@/components/admin/ui";
import { OrderSheet } from "./order-sheet";

type Order = { id: number; status: string; totalPrice: number | null; createdAt: string };
type SortKey = "id" | "totalPrice" | "createdAt";

function SortHead({ k, sort, onSort, children, className }: { k: SortKey; sort: { key: SortKey; desc: boolean }; onSort: (k: SortKey) => void; children: React.ReactNode; className?: string }) {
    return (
        <TableHead className={className}>
            <button type="button" onClick={() => onSort(k)} className={cn("inline-flex items-center gap-1 hover:text-foreground", sort.key === k && "text-foreground")}>
                {children}
                {sort.key === k && (sort.desc ? <ArrowDown className="h-3.5 w-3.5" /> : <ArrowUp className="h-3.5 w-3.5" />)}
            </button>
        </TableHead>
    );
}

export default function OrdersPage() {
    return (
        <Suspense>
            <Orders />
        </Suspense>
    );
}

function Orders() {
    const { toast } = useToast();
    const params = useSearchParams();
    const [orders, setOrders] = useState<Order[] | null>(null);
    const [search, setSearch] = useState("");
    // links from the overview: ?status=… filters, ?open=… opens an order
    const [status, setStatus] = useState(params.get("status") ?? "all");
    const [sort, setSort] = useState<{ key: SortKey; desc: boolean }>({ key: "createdAt", desc: true });
    const [open, setOpen] = useState<number | null>(params.get("open") ? Number(params.get("open")) : null);

    const load = () => axios.get<Order[]>("/api/builds").then((r) => setOrders(r.data)).catch(() => setOrders([]));

    useEffect(() => {
        load();
    }, []);

    const counts = useMemo(() => {
        const c: Record<string, number> = { all: orders?.length ?? 0 };
        for (const o of orders ?? []) c[o.status] = (c[o.status] ?? 0) + 1;
        return c;
    }, [orders]);

    const rows = useMemo(() => {
        const term = search.replace(/\D/g, "");
        return (orders ?? [])
            .filter((o) => (status === "all" || o.status === status) && (!term || String(o.id).includes(term)))
            .sort((a, b) => {
                const av = sort.key === "createdAt" ? +new Date(a.createdAt) : (a[sort.key] ?? 0);
                const bv = sort.key === "createdAt" ? +new Date(b.createdAt) : (b[sort.key] ?? 0);
                return (av - bv) * (sort.desc ? -1 : 1);
            });
    }, [orders, search, status, sort]);

    const sortBy = (k: SortKey) => setSort((s) => ({ key: k, desc: s.key === k ? !s.desc : true }));

    const changeStatus = async (id: number, next: string) => {
        const prev = orders;
        setOrders((list) => list?.map((o) => (o.id === id ? { ...o, status: next } : o)) ?? null);
        try {
            await axios.put(`/api/builds/${id}/status`, { status: next });
            toast({ title: `RKTN-${id} marked ${STATUS_LABEL[next]}` });
        } catch {
            setOrders(prev);
            toast({ title: "Status wasn't saved", description: "Check your connection and try again.", variant: "destructive" });
        }
    };

    return (
        <>
            <PageHeader title="Orders" description="Custom builds sent from the website's PC builder." />

            <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap gap-1.5">
                    {["all", ...STATUSES].map((s) => (
                        <button
                            key={s}
                            type="button"
                            onClick={() => setStatus(s)}
                            aria-pressed={status === s}
                            className={cn(
                                "rounded-full border px-3 py-1 text-sm transition-colors",
                                status === s ? "border-foreground bg-foreground text-background" : "bg-background hover:bg-muted",
                            )}
                        >
                            {s === "all" ? "All" : STATUS_LABEL[s]}
                            <span className="ml-1.5 tabular-nums opacity-60">{counts[s] ?? 0}</span>
                        </button>
                    ))}
                </div>
                <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Find order number"
                        aria-label="Find order number"
                        className="w-full bg-background pl-8 lg:w-64"
                    />
                </div>
            </div>

            <Panel className="overflow-hidden">
                {orders && rows.length === 0 ? (
                    <Empty>{orders.length ? "No orders match." : "No orders yet."}</Empty>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/40 hover:bg-muted/40">
                                <SortHead k="id" sort={sort} onSort={sortBy} className="pl-5">Order</SortHead>
                                <TableHead>Status</TableHead>
                                <SortHead k="totalPrice" sort={sort} onSort={sortBy} className="text-right">Total</SortHead>
                                <SortHead k="createdAt" sort={sort} onSort={sortBy} className="pr-5 text-right">Received</SortHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {!orders &&
                                Array.from({ length: 6 }).map((_, i) => (
                                    <TableRow key={i}>
                                        <TableCell colSpan={4} className="px-5">
                                            <div className="h-5 animate-pulse rounded bg-muted" />
                                        </TableCell>
                                    </TableRow>
                                ))}
                            {rows.map((o) => (
                                <TableRow key={o.id} onClick={() => setOpen(o.id)} className="cursor-pointer">
                                    <TableCell className="pl-5">
                                        <button type="button" onClick={() => setOpen(o.id)} className="font-mono font-medium hover:underline">
                                            RKTN-{o.id}
                                        </button>
                                    </TableCell>
                                    <TableCell onClick={(e) => e.stopPropagation()}>
                                        <Select value={o.status} onValueChange={(v) => changeStatus(o.id, v)}>
                                            <SelectTrigger aria-label={`Status of RKTN-${o.id}`} className="h-8 w-auto gap-2 border-transparent bg-transparent px-1.5 shadow-none hover:border-input">
                                                <StatusPill status={o.status} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {STATUSES.map((s) => (
                                                    <SelectItem key={s} value={s}>{STATUS_LABEL[s]}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                    <TableCell className="text-right tabular-nums">{rp(o.totalPrice)}</TableCell>
                                    <TableCell className="pr-5 text-right text-muted-foreground">{shortDate(o.createdAt)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </Panel>

            <OrderSheet key={open ?? "closed"} id={open} onClose={() => setOpen(null)} onChanged={load} />
        </>
    );
}
