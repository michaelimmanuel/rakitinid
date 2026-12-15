"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { FileText, Plus, Trash2, X } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { PartPicker } from "@/components/admin/part-picker";
import { StatusPill, rp, shortDate } from "@/components/admin/ui";

// Slot labels; the build column is the label lowercased without spaces ("RAM 2" -> ram2, price in ram2Price)
const GROUPS = [
    { title: "Core parts", slots: ["Processor", "Motherboard", "GPU", "RAM", "RAM 2", "PSU", "Casing", "Cooler"] },
    { title: "Storage", slots: ["Storage 1", "Storage 2"] },
    { title: "Fans", slots: ["Fan 1", "Fan 2", "Fan 3", "Fan 4"] },
    { title: "Monitors", slots: ["Monitor 1", "Monitor 2"] },
    { title: "Accessories", slots: ["Accessories 1", "Accessories 2", "Accessories 3", "Accessories 4", "Accessories 5"] },
];
const col = (slot: string) => slot.toLowerCase().replace(/\s/g, "");
const partType = (slot: string) => col(slot).replace(/\d+$/, ""); // storage1 -> storage, ram2 -> ram

type Line = { name: string; price: number };
type Service = { name: string; price: string };
type Build = Record<string, unknown> & { id: number; status: string; createdAt: string; totalPrice: number | null; service: Service[] | null };

export function OrderSheet({ id, onClose, onChanged }: { id: number | null; onClose: () => void; onChanged: () => void }) {
    const { toast } = useToast();
    const [build, setBuild] = useState<Build | null>(null);
    const [edits, setEdits] = useState<Record<string, Line>>({});
    const [services, setServices] = useState<Service[]>([]);
    const [picking, setPicking] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (id == null) return;
        axios.get<Build>(`/api/builds/${id}`).then((r) => {
            setBuild(r.data);
            setServices(Array.isArray(r.data.service) ? r.data.service : []);
        }).catch(() => toast({ title: `Couldn't load RKTN-${id}`, variant: "destructive" }));
    }, [id, toast]);

    const line = (slot: string): Line =>
        edits[slot] ?? { name: (build?.[col(slot)] as string) || "", price: Number(build?.[`${col(slot)}Price`]) || 0 };

    const partsTotal = GROUPS.flatMap((g) => g.slots).reduce((s, slot) => s + (line(slot).name ? line(slot).price : 0), 0);
    const servicesTotal = services.reduce((s, x) => s + (Number(x.price) || 0), 0);
    const total = partsTotal + servicesTotal;
    const savedServices = JSON.stringify(Array.isArray(build?.service) ? build.service : []);
    const dirty = Object.keys(edits).length > 0 || JSON.stringify(services) !== savedServices;

    const save = async () => {
        if (!build) return;
        const payload: Record<string, unknown> = { totalPrice: total, service: services.filter((s) => s.name || s.price) };
        for (const [slot, l] of Object.entries(edits)) {
            payload[col(slot)] = l.name || null;
            payload[`${col(slot)}Price`] = l.name ? l.price : 0;
        }
        setSaving(true);
        try {
            const r = await axios.put<Build>(`/api/builds/${build.id}`, payload);
            setBuild(r.data);
            setEdits({});
            setServices(Array.isArray(r.data.service) ? r.data.service : []);
            onChanged();
            toast({ title: `RKTN-${build.id} saved` });
        } catch {
            toast({ title: "Changes weren't saved", description: "Check your connection and try again.", variant: "destructive" });
        } finally {
            setSaving(false);
        }
    };

    const remove = async () => {
        if (!build || !window.confirm(`Delete order RKTN-${build.id}? This can't be undone.`)) return;
        try {
            await axios.delete(`/api/builds/${build.id}`);
            toast({ title: `RKTN-${build.id} deleted` });
            onChanged();
            onClose();
        } catch {
            toast({ title: "Order wasn't deleted", variant: "destructive" });
        }
    };

    const close = () => {
        if (dirty && !window.confirm("Discard your unsaved changes?")) return;
        onClose();
    };

    return (
        <Sheet open={id != null} onOpenChange={(o) => !o && close()}>
            <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-2xl">
                <SheetHeader className="border-b px-6 py-4 text-left">
                    <div className="flex items-center gap-3">
                        <SheetTitle className="font-mono">RKTN-{id}</SheetTitle>
                        {build && <StatusPill status={build.status} />}
                    </div>
                    <SheetDescription>{build ? `Received ${shortDate(build.createdAt)}` : "Loading…"}</SheetDescription>
                </SheetHeader>

                <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                    {!build ? (
                        <div className="space-y-3">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-9 animate-pulse rounded bg-muted" />)}</div>
                    ) : (
                        <div className="space-y-6">
                            {GROUPS.map((g) => (
                                <section key={g.title}>
                                    <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">{g.title}</h3>
                                    <ul className="divide-y rounded-lg border">
                                        {g.slots.map((slot) => {
                                            const l = line(slot);
                                            return (
                                                <li key={slot} className={`flex items-center gap-3 px-3 py-2 text-sm ${edits[slot] ? "bg-amber-400/10" : ""}`}>
                                                    <span className="w-28 shrink-0 text-muted-foreground">{slot}</span>
                                                    <button type="button" onClick={() => setPicking(slot)} className="min-w-0 flex-1 truncate text-left hover:underline">
                                                        {l.name || <span className="text-muted-foreground/60">Choose…</span>}
                                                    </button>
                                                    <span className="w-28 text-right tabular-nums">{l.name ? rp(l.price) : ""}</span>
                                                    {l.name ? (
                                                        <Button variant="ghost" size="icon" className="h-7 w-7" aria-label={`Remove ${slot}`} onClick={() => setEdits((e) => ({ ...e, [slot]: { name: "", price: 0 } }))}>
                                                            <X />
                                                        </Button>
                                                    ) : <span className="w-7" />}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </section>
                            ))}

                            <section>
                                <div className="mb-2 flex items-center justify-between">
                                    <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Services</h3>
                                    <Button variant="outline" size="sm" onClick={() => setServices((s) => [...s, { name: "", price: "" }])}>
                                        <Plus /> Add service
                                    </Button>
                                </div>
                                {services.length === 0 ? (
                                    <p className="rounded-lg border border-dashed px-3 py-4 text-center text-sm text-muted-foreground">No services, e.g. assembly or Windows install.</p>
                                ) : (
                                    <ul className="space-y-2">
                                        {services.map((s, i) => (
                                            <li key={i} className="flex gap-2">
                                                <Input value={s.name} placeholder="Service" aria-label="Service name" onChange={(e) => setServices((all) => all.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                                                <Input value={s.price} placeholder="Price" aria-label="Service price" inputMode="numeric" className="w-36 text-right" onChange={(e) => setServices((all) => all.map((x, j) => (j === i ? { ...x, price: e.target.value.replace(/[^\d]/g, "") } : x)))} />
                                                <Button variant="ghost" size="icon" aria-label="Remove service" onClick={() => setServices((all) => all.filter((_, j) => j !== i))}>
                                                    <X />
                                                </Button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </section>
                        </div>
                    )}
                </div>

                {build && (
                    <div className="border-t bg-muted/30 px-6 py-4">
                        <div className="mb-3 flex items-baseline justify-between">
                            <span className="text-sm text-muted-foreground">
                                Total {dirty && build.totalPrice != null && <>· was {rp(build.totalPrice)}</>}
                            </span>
                            <span className="text-xl font-semibold tabular-nums">{rp(total)}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Button onClick={save} disabled={!dirty || saving}>{saving ? "Saving…" : "Save changes"}</Button>
                            <Button variant="outline" onClick={() => window.open(`/test/test/${build.id}`, "_blank")} disabled={dirty} title={dirty ? "Save first" : undefined}>
                                <FileText /> Invoice
                            </Button>
                            <Button variant="ghost" className="ml-auto text-red-400 hover:bg-red-500/10 hover:text-red-300" onClick={remove}>
                                <Trash2 /> Delete
                            </Button>
                        </div>
                    </div>
                )}

                <PartPicker
                    key={picking ?? "none"}
                    type={picking ? partType(picking) : null}
                    label={picking ?? ""}
                    onClose={() => setPicking(null)}
                    onPick={(p) => {
                        setEdits((e) => ({ ...e, [picking!]: { name: p.name, price: p.price } }));
                        setPicking(null);
                    }}
                />
            </SheetContent>
        </Sheet>
    );
}
