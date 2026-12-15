"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { PageHeader, Panel, rp } from "@/components/admin/ui";

type Line = { name: string; price: string };

// A standalone invoice for walk-in service work (cleaning, repairs, installs)
export default function ServicePage() {
    const router = useRouter();
    const { toast } = useToast();
    const [lines, setLines] = useState<Line[]>([{ name: "", price: "" }]);
    const [busy, setBusy] = useState(false);

    const filled = lines.filter((l) => l.name.trim() && Number(l.price) > 0);
    const total = filled.reduce((s, l) => s + Number(l.price), 0);
    const update = (i: number, patch: Partial<Line>) => setLines((all) => all.map((l, j) => (j === i ? { ...l, ...patch } : l)));

    const create = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        try {
            const r = await axios.post<{ id: number }>("/api/service", { name: filled, price: total });
            router.push(`/admin/service/invoice/${r.data.id}`);
        } catch {
            toast({ title: "Invoice wasn't created", variant: "destructive" });
            setBusy(false);
        }
    };

    return (
        <>
            <PageHeader title="Service invoice" description="Bill walk-in work like cleaning, repairs or installs. You'll get a PDF to print or send." />
            <Panel className="max-w-2xl">
                <form onSubmit={create}>
                    <div className="space-y-2 p-5">
                        <div className="grid grid-cols-[1fr_9rem_2.25rem] gap-2 px-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                            <span>Service</span>
                            <span className="text-right">Price (Rp)</span>
                        </div>
                        {lines.map((l, i) => (
                            <div key={i} className="grid grid-cols-[1fr_9rem_2.25rem] gap-2">
                                <Input value={l.name} aria-label={`Service ${i + 1}`} placeholder="e.g. Platinum cleaning" onChange={(e) => update(i, { name: e.target.value })} />
                                <Input value={l.price} aria-label={`Price ${i + 1}`} inputMode="numeric" className="text-right" placeholder="0" onChange={(e) => update(i, { price: e.target.value.replace(/[^\d]/g, "") })} />
                                <Button type="button" variant="ghost" size="icon" aria-label={`Remove line ${i + 1}`} disabled={lines.length === 1} onClick={() => setLines((all) => all.filter((_, j) => j !== i))}>
                                    <X />
                                </Button>
                            </div>
                        ))}
                        <Button type="button" variant="outline" size="sm" onClick={() => setLines((all) => [...all, { name: "", price: "" }])}>
                            <Plus /> Add line
                        </Button>
                    </div>
                    <div className="flex items-center justify-between border-t bg-muted/30 px-5 py-4">
                        <div>
                            <p className="text-sm text-muted-foreground">Total</p>
                            <p className="text-xl font-semibold tabular-nums">{rp(total)}</p>
                        </div>
                        <Button type="submit" disabled={!filled.length || busy}>{busy ? "Creating…" : "Create invoice"}</Button>
                    </div>
                </form>
            </Panel>
        </>
    );
}
