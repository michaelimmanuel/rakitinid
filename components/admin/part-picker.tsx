"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { rp } from "./ui";

type Part = { id: number; name: string; price: number; quantity?: number };

// Pick any catalog part of one type (processor, ram, fan, …). No compatibility filtering: admins override freely.
export function PartPicker({ type, label, onPick, onClose }: { type: string | null; label: string; onPick: (p: Part) => void; onClose: () => void }) {
    const [parts, setParts] = useState<Part[] | null>(null);
    const [q, setQ] = useState("");

    useEffect(() => {
        if (!type) return;
        axios.get<Part[]>(`/api/${type}`).then((r) => setParts(r.data)).catch(() => setParts([]));
    }, [type]);

    const shown = (parts ?? []).filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));

    return (
        <Dialog open={!!type} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="flex max-h-[80vh] flex-col gap-0 p-0 sm:max-w-lg">
                <DialogHeader className="border-b p-4">
                    <DialogTitle>Choose {label}</DialogTitle>
                    <DialogDescription>{parts ? `${parts.length} in the catalog` : "Loading…"}</DialogDescription>
                    <div className="relative pt-2">
                        <Search className="pointer-events-none absolute left-2.5 top-[calc(50%+4px)] h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name" aria-label="Search parts" className="pl-8" autoFocus />
                    </div>
                </DialogHeader>
                <ul className="min-h-0 flex-1 divide-y overflow-y-auto">
                    {shown.map((p) => (
                        <li key={p.id}>
                            <button type="button" onClick={() => onPick(p)} className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-muted focus-visible:bg-muted focus-visible:outline-none">
                                <span className="flex-1">{p.name}</span>
                                {p.quantity != null && <span className="text-xs text-muted-foreground">{p.quantity} in stock</span>}
                                <span className="w-28 text-right tabular-nums">{rp(p.price)}</span>
                            </button>
                        </li>
                    ))}
                    {parts && shown.length === 0 && <li className="px-4 py-10 text-center text-sm text-muted-foreground">Nothing matches.</li>}
                </ul>
            </DialogContent>
        </Dialog>
    );
}
