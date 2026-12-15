"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { DragDropContext, Draggable, Droppable, type DropResult } from "@hello-pangea/dnd";
import { GripVertical, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Empty, PageHeader, Panel } from "@/components/admin/ui";

type Banner = { id: number; src: string; src_mobile: string; alt: string; order: number };

const ordered = (list: Banner[]) => list.map((b, i) => ({ ...b, order: i + 1 }));

export default function BannerPage() {
    const { toast } = useToast();
    const [banners, setBanners] = useState<Banner[] | null>(null);
    const [savedOrder, setSavedOrder] = useState("");
    const [desktop, setDesktop] = useState<File | null>(null);
    const [mobile, setMobile] = useState<File | null>(null);
    const [alt, setAlt] = useState("");
    const [busy, setBusy] = useState(false);
    const [formKey, setFormKey] = useState(0);

    const load = () =>
        axios.get<Banner[]>("/api/banner").then((r) => {
            setBanners(r.data);
            setSavedOrder(r.data.map((b) => b.id).join());
        });
    useEffect(() => {
        load().catch(() => setBanners([]));
    }, []);

    const orderChanged = !!banners && banners.map((b) => b.id).join() !== savedOrder;

    const saveOrder = async (list = banners) => {
        if (!list) return;
        await axios.put("/api/banner", ordered(list).map(({ id, order }) => ({ id, order })));
        setSavedOrder(list.map((b) => b.id).join());
    };

    const onDragEnd = (r: DropResult) => {
        if (!r.destination || !banners) return;
        const list = [...banners];
        const [moved] = list.splice(r.source.index, 1);
        list.splice(r.destination.index, 0, moved);
        setBanners(list);
    };

    const add = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!desktop || !mobile) return;
        const data = new FormData();
        data.append("src", desktop);
        data.append("src_mobile", mobile);
        data.append("alt", alt);
        setBusy(true);
        try {
            const r = await axios.post<Banner>("/api/banner", data);
            // new banners come back with order 0; put it at the end of the current order
            await saveOrder([...(banners ?? []), r.data]);
            await load();
            setDesktop(null);
            setMobile(null);
            setAlt("");
            setFormKey((k) => k + 1);
            toast({ title: "Banner added" });
        } catch {
            toast({ title: "Banner wasn't added", description: "Both images are required.", variant: "destructive" });
        } finally {
            setBusy(false);
        }
    };

    const remove = async (b: Banner) => {
        if (!window.confirm(`Delete the banner "${b.alt}"?`)) return;
        try {
            await axios.delete(`/api/banner/${b.id}`);
            await load();
            toast({ title: "Banner deleted" });
        } catch {
            toast({ title: "Banner wasn't deleted", variant: "destructive" });
        }
    };

    const preview = (f: File | null) => (f ? URL.createObjectURL(f) : null);

    return (
        <>
            <PageHeader title="Banners" description="The slides at the top of the website, in the order shown. Drag to reorder." />

            <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
                <Panel>
                    <div className="flex items-center justify-between border-b px-5 py-3">
                        <h2 className="font-medium">Current banners</h2>
                        {orderChanged && (
                            <div className="flex gap-2">
                                <Button variant="ghost" size="sm" onClick={() => load()}>Undo</Button>
                                <Button size="sm" onClick={() => saveOrder().then(() => toast({ title: "Order saved" }), () => toast({ title: "Order wasn't saved", variant: "destructive" }))}>
                                    Save order
                                </Button>
                            </div>
                        )}
                    </div>
                    {banners && banners.length === 0 ? (
                        <Empty>No banners yet.</Empty>
                    ) : (
                        <DragDropContext onDragEnd={onDragEnd}>
                            <Droppable droppableId="banners">
                                {(drop) => (
                                    <ol ref={drop.innerRef} {...drop.droppableProps} className="divide-y">
                                        {banners?.map((b, i) => (
                                            <Draggable key={b.id} draggableId={String(b.id)} index={i}>
                                                {(drag, snap) => (
                                                    <li ref={drag.innerRef} {...drag.draggableProps} className={`flex items-center gap-3 bg-card px-3 py-3 ${snap.isDragging ? "rounded-lg shadow-lg ring-1 ring-border" : ""}`}>
                                                        <span {...drag.dragHandleProps} aria-label={`Move banner ${i + 1}`} className="cursor-grab rounded p-1 text-muted-foreground hover:bg-muted">
                                                            <GripVertical className="h-4 w-4" />
                                                        </span>
                                                        <span className="w-5 text-sm tabular-nums text-muted-foreground">{i + 1}</span>
                                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                                        <img src={b.src} alt="" className="aspect-[16/6] w-40 rounded-md border object-cover" />
                                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                                        <img src={b.src_mobile} alt="" className="hidden aspect-[4/5] w-12 rounded-md border object-cover sm:block" />
                                                        <span className="min-w-0 flex-1 truncate text-sm">{b.alt || <span className="text-muted-foreground">No description</span>}</span>
                                                        <Button variant="ghost" size="icon" aria-label={`Delete banner ${i + 1}`} className="text-red-400 hover:bg-red-500/10 hover:text-red-300" onClick={() => remove(b)}>
                                                            <Trash2 />
                                                        </Button>
                                                    </li>
                                                )}
                                            </Draggable>
                                        ))}
                                        {drop.placeholder}
                                    </ol>
                                )}
                            </Droppable>
                        </DragDropContext>
                    )}
                </Panel>

                <Panel className="h-fit">
                    <form key={formKey} onSubmit={add} className="space-y-4 p-5">
                        <h2 className="font-medium">Add a banner</h2>
                        <div className="space-y-1.5">
                            <Label htmlFor="bn-desktop">Desktop image <span className="font-normal text-muted-foreground">(wide)</span></Label>
                            <Input id="bn-desktop" type="file" accept="image/*" required onChange={(e) => setDesktop(e.target.files?.[0] ?? null)} />
                            {desktop && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={preview(desktop)!} alt="" className="aspect-[16/6] w-full rounded-md border object-cover" />
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="bn-mobile">Phone image <span className="font-normal text-muted-foreground">(tall)</span></Label>
                            <Input id="bn-mobile" type="file" accept="image/*" required onChange={(e) => setMobile(e.target.files?.[0] ?? null)} />
                            {mobile && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={preview(mobile)!} alt="" className="aspect-[4/5] w-24 rounded-md border object-cover" />
                            )}
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="bn-alt">Description</Label>
                            <Input id="bn-alt" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="What the banner says, for screen readers" required />
                        </div>
                        <Button type="submit" className="w-full" disabled={busy}>
                            <Upload /> {busy ? "Uploading…" : "Add banner"}
                        </Button>
                    </form>
                </Panel>
            </div>
        </>
    );
}
