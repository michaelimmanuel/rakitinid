"use client";

import { use, useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Empty, PageHeader, Panel, rp } from "@/components/admin/ui";
import { PartForm, humanize } from "./part-form";

export const dynamic = "force-dynamic";
export const fetchCache = "auto";

const TITLES: Record<string, string> = {
    processor: "Processors", motherboard: "Motherboards", ram: "RAM", gpu: "GPUs", storage: "Storage", psu: "Power supplies",
    casing: "Cases", cooler: "Coolers", fan: "Fans", monitor: "Monitors", accessories: "Accessories",
};
// shown in their own columns (or not at all); everything else is a spec column
// socket_type is the API's display copy of socket_type_id
const FIXED = ["id", "name", "image", "price", "purchase_price", "quantity", "createdAt", "updatedAt", "socket_type"];

type Part = Record<string, string | number | null> & { id: number; name: string; price: number };

export default function PartsPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = use(params);
    const { toast } = useToast();
    const [parts, setParts] = useState<Part[] | null>(null);
    const [sockets, setSockets] = useState<{ id: number; name: string }[]>([]);
    const [q, setQ] = useState("");
    const [editing, setEditing] = useState<Part | "new" | null>(null);

    const load = () => axios.get<Part[]>(`/api/${slug}`).then((r) => setParts(r.data)).catch(() => setParts([]));

    useEffect(() => {
        load();
        axios.get("/api/socket_types").then((r) => setSockets(r.data)).catch(() => {});
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [slug]);

    const specs = useMemo(() => Object.keys(parts?.[0] ?? {}).filter((k) => !FIXED.includes(k)), [parts]);
    const shown = (parts ?? []).filter((p) => Object.values(p).join(" ").toLowerCase().includes(q.toLowerCase()));
    const socketName = (id: unknown) => sockets.find((s) => s.id === Number(id))?.name ?? "—";

    const remove = async (p: Part) => {
        if (!window.confirm(`Delete "${p.name}"? It disappears from the website's PC builder.`)) return;
        try {
            await axios.delete(`/api/${slug}/id/${p.id}`);
            setParts((list) => list?.filter((x) => x.id !== p.id) ?? null);
            toast({ title: `Deleted ${p.name}` });
        } catch {
            toast({ title: "Part wasn't deleted", variant: "destructive" });
        }
    };

    return (
        <>
            <PageHeader
                title={TITLES[slug] ?? humanize(slug)}
                description={parts ? `${parts.length} parts in the catalog. Prices here are what the website's PC builder shows.` : "Loading…"}
                actions={<Button onClick={() => setEditing("new")} disabled={!parts?.length}><Plus /> Add part</Button>}
            />

            <div className="relative mb-4 max-w-sm">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, brand, spec…" aria-label="Search parts" className="bg-background pl-8" />
            </div>

            <Panel className="overflow-hidden">
                {parts && shown.length === 0 ? (
                    <Empty>{parts.length ? "Nothing matches." : "No parts yet."}</Empty>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-muted/40 hover:bg-muted/40">
                                <TableHead className="pl-5">Part</TableHead>
                                {specs.map((k) => <TableHead key={k}>{humanize(k)}</TableHead>)}
                                <TableHead className="text-right">Price</TableHead>
                                <TableHead className="text-right">Cost</TableHead>
                                <TableHead className="text-right">Stock</TableHead>
                                <TableHead className="w-24 pr-5" />
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {!parts && Array.from({ length: 8 }).map((_, i) => (
                                <TableRow key={i}><TableCell colSpan={6} className="px-5"><div className="h-9 animate-pulse rounded bg-muted" /></TableCell></TableRow>
                            ))}
                            {shown.map((p) => (
                                <TableRow key={p.id}>
                                    <TableCell className="pl-5">
                                        <div className="flex items-center gap-3">
                                            {p.image ? (
                                                // eslint-disable-next-line @next/next/no-img-element -- remote catalog photos, image optimization is off
                                                <img src={String(p.image)} alt="" className="h-10 w-10 shrink-0 rounded-md border bg-white object-contain" />
                                            ) : <div className="h-10 w-10 shrink-0 rounded-md border bg-muted" />}
                                            <span className="font-medium">{p.name}</span>
                                        </div>
                                    </TableCell>
                                    {specs.map((k) => (
                                        <TableCell key={k} className="whitespace-nowrap text-muted-foreground">
                                            {k === "socket_type_id" ? socketName(p[k]) : (p[k] ?? "—")}
                                        </TableCell>
                                    ))}
                                    <TableCell className="text-right tabular-nums">{rp(p.price)}</TableCell>
                                    <TableCell className="text-right tabular-nums text-muted-foreground">{p.purchase_price ? rp(p.purchase_price) : "—"}</TableCell>
                                    <TableCell className={`text-right tabular-nums ${Number(p.quantity) > 0 ? "" : "text-muted-foreground"}`}>{p.quantity ?? 0}</TableCell>
                                    <TableCell className="pr-5">
                                        <div className="flex justify-end gap-1">
                                            <Button variant="ghost" size="icon" aria-label={`Edit ${p.name}`} onClick={() => setEditing(p)}><Pencil /></Button>
                                            <Button variant="ghost" size="icon" aria-label={`Delete ${p.name}`} className="text-red-400 hover:bg-red-500/10 hover:text-red-300" onClick={() => remove(p)}><Trash2 /></Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                )}
            </Panel>

            {editing != null && <PartForm
                key={editing === "new" ? "new" : editing.id}
                slug={slug}
                part={editing === "new" ? null : editing}
                open={editing != null}
                fields={Object.keys(parts?.[0] ?? {}).filter((k) => !["id", "image", "createdAt", "updatedAt", "socket_type"].includes(k))}
                sockets={sockets}
                onClose={() => setEditing(null)}
                onSaved={(name) => {
                    setEditing(null);
                    load();
                    toast({ title: `Saved ${name}` });
                }}
            />}
        </>
    );
}
