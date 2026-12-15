"use client";

import { useState } from "react";
import axios from "axios";
import { Plus, Trash2, X } from "lucide-react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type Prebuilt = {
    id: number; name: string; subtitle: string | null; description: string; price: number; discountPrice: number;
    category: string; quantity: number; items: string[] | null; coverImage: string | null; image: string | null;
};

const digits = (v: string) => v.replace(/[^\d]/g, "");

// One form for creating and editing a prebuilt PC
export function PrebuiltForm({ open, prebuilt, onClose, onSaved }: { open: boolean; prebuilt: Prebuilt | null; onClose: () => void; onSaved: (msg: string) => void }) {
    // mounted fresh for each prebuilt (the page keys it), so state starts from it
    const [f, setF] = useState(() => ({
        name: prebuilt?.name ?? "", subtitle: prebuilt?.subtitle ?? "", description: prebuilt?.description ?? "", price: prebuilt ? String(prebuilt.price) : "",
        discountPrice: prebuilt?.discountPrice ? String(prebuilt.discountPrice) : "", category: prebuilt?.category ?? "Gaming", quantity: prebuilt ? String(prebuilt.quantity ?? 0) : "",
    }));
    const [items, setItems] = useState<string[]>(() => (prebuilt?.items?.length ? prebuilt.items : ["", "", "", ""]));
    const [coverImage, setCoverImage] = useState<File | null>(null);
    const [image, setImage] = useState<File | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
        setF((v) => ({ ...v, [k]: ["price", "discountPrice", "quantity"].includes(k) ? digits(e.target.value) : e.target.value }));

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        const data = new FormData();
        for (const [k, v] of Object.entries(f)) data.append(k, k === "discountPrice" || k === "quantity" ? v || "0" : v);
        data.append("items", JSON.stringify(items.map((i) => i.trim()).filter(Boolean)));
        if (coverImage) data.append("coverImage", coverImage);
        if (image) data.append("image", image);
        setBusy(true);
        setError(null);
        try {
            if (prebuilt) await axios.put(`/api/prebuilt/id/${prebuilt.id}`, data);
            else await axios.post("/api/prebuilt", data);
            onSaved(`Saved ${f.name}`);
        } catch {
            setError("Couldn't save. Check the required fields and try again.");
        } finally {
            setBusy(false);
        }
    };

    const remove = async () => {
        if (!prebuilt || !window.confirm(`Delete "${prebuilt.name}"? It disappears from the website.`)) return;
        setBusy(true);
        try {
            await axios.delete(`/api/prebuilt/id/${prebuilt.id}`);
            onSaved(`Deleted ${prebuilt.name}`);
        } catch {
            setError("Couldn't delete it. Try again.");
        } finally {
            setBusy(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{prebuilt ? `Edit ${prebuilt.name}` : "New prebuilt PC"}</DialogTitle>
                </DialogHeader>
                <form id="prebuilt-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="pb-name">Name</Label>
                        <Input id="pb-name" value={f.name} onChange={set("name")} required />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="pb-subtitle">Subtitle</Label>
                        <Input id="pb-subtitle" value={f.subtitle} onChange={set("subtitle")} placeholder="e.g. 1440p high settings" />
                    </div>
                    <div className="space-y-1.5 sm:col-span-2">
                        <Label htmlFor="pb-desc">Description</Label>
                        <Textarea id="pb-desc" value={f.description} onChange={set("description")} rows={4} required />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="pb-price">Selling price</Label>
                        <Input id="pb-price" inputMode="numeric" value={f.price} onChange={set("price")} required />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="pb-was">Was price <span className="font-normal text-muted-foreground">(shown crossed out, optional)</span></Label>
                        <Input id="pb-was" inputMode="numeric" value={f.discountPrice} onChange={set("discountPrice")} />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="pb-cat">Category</Label>
                        <select id="pb-cat" value={f.category} onChange={set("category")} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm">
                            <option>Gaming</option>
                            <option>Workstation</option>
                        </select>
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="pb-qty">Stock</Label>
                        <Input id="pb-qty" inputMode="numeric" value={f.quantity} onChange={set("quantity")} />
                    </div>

                    <fieldset className="space-y-2 sm:col-span-2">
                        <legend className="mb-1.5 text-sm font-medium">Key specs <span className="font-normal text-muted-foreground">(listed on the card)</span></legend>
                        {items.map((it, i) => (
                            <div key={i} className="flex gap-2">
                                <Input value={it} aria-label={`Spec ${i + 1}`} placeholder={["Ryzen 5 7600", "RTX 4060 8GB", "32GB DDR5", "1TB NVMe"][i] ?? ""} onChange={(e) => setItems((all) => all.map((x, j) => (j === i ? e.target.value : x)))} />
                                <Button type="button" variant="ghost" size="icon" aria-label={`Remove spec ${i + 1}`} onClick={() => setItems((all) => all.filter((_, j) => j !== i))}><X /></Button>
                            </div>
                        ))}
                        <Button type="button" variant="outline" size="sm" onClick={() => setItems((all) => [...all, ""])}><Plus /> Add spec</Button>
                    </fieldset>

                    <div className="space-y-1.5">
                        <Label htmlFor="pb-cover">Card photo {prebuilt?.coverImage && <span className="font-normal text-muted-foreground">(empty keeps current)</span>}</Label>
                        <Input id="pb-cover" type="file" accept="image/*" onChange={(e) => setCoverImage(e.target.files?.[0] ?? null)} />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="pb-image">Detail photo {prebuilt?.image && <span className="font-normal text-muted-foreground">(empty keeps current)</span>}</Label>
                        <Input id="pb-image" type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] ?? null)} />
                    </div>
                </form>
                {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
                <DialogFooter className="gap-2 sm:justify-between">
                    {prebuilt ? (
                        <Button variant="ghost" className="text-red-400 hover:bg-red-500/10 hover:text-red-300" onClick={remove} disabled={busy}><Trash2 /> Delete</Button>
                    ) : <span />}
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit" form="prebuilt-form" disabled={busy}>{busy ? "Saving…" : prebuilt ? "Save changes" : "Create"}</Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
