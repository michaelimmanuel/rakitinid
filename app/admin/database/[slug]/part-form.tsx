"use client";

import { useCallback, useState } from "react";
import axios from "axios";
import Cropper, { type Area } from "react-easy-crop";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const humanize = (k: string) =>
    ({ socket_type_id: "Socket", purchase_price: "Purchase price (cost)", quantity: "Stock" } as Record<string, string>)[k] ??
    k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

const NUMBER = ["price", "purchase_price", "quantity"];
const OPTIONAL = ["purchase_price", "quantity"];

type Part = Record<string, string | number | null> & { id: number; name: string };

async function crop(src: string, area: Area): Promise<File> {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = area.width;
    canvas.height = area.height;
    canvas.getContext("2d")!.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, area.width, area.height);
    const blob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), "image/png"));
    return new File([blob], "part.png", { type: "image/png" });
}

// Create or edit one catalog part. Fields come from the table's columns, so it works for every part type.
export function PartForm({ slug, part, open, fields, sockets, onClose, onSaved }: {
    slug: string; part: Part | null; open: boolean; fields: string[]; sockets: { id: number; name: string }[];
    onClose: () => void; onSaved: (name: string) => void;
}) {
    // mounted fresh for each part (the page keys it), so state starts from the part
    const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f, part?.[f] == null ? "" : String(part[f])])));
    const [photo, setPhoto] = useState<{ src: string; area?: Area } | null>(null);
    const [cropPos, setCropPos] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [error, setError] = useState<string | null>(null);
    const [saving, setSaving] = useState(false);

    const onCropComplete = useCallback((_: Area, area: Area) => setPhoto((p) => (p ? { ...p, area } : p)), []);

    const pickPhoto = (file?: File) => {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => setPhoto({ src: reader.result as string });
        reader.readAsDataURL(file);
    };

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        const data = new FormData();
        // empty purchase_price clears it (the API stores null); other empty optional fields keep their value
        for (const f of fields) if (values[f] || f === "purchase_price") data.append(f, values[f] ?? "");
        if (photo?.area) data.append("image", await crop(photo.src, photo.area));
        setSaving(true);
        setError(null);
        try {
            if (part) await axios.put(`/api/${slug}/id/${part.id}`, data);
            else await axios.post(`/api/${slug}`, data);
            onSaved(values.name);
        } catch {
            setError("Couldn't save. Check that every required field is filled in.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>{part ? `Edit ${part.name}` : "Add part"}</DialogTitle>
                </DialogHeader>
                <form id="part-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
                    {fields.map((f) => (
                        <div key={f} className={`space-y-1.5 ${f === "name" ? "sm:col-span-2" : ""}`}>
                            <Label htmlFor={`f-${f}`}>
                                {humanize(f)} {OPTIONAL.includes(f) && <span className="font-normal text-muted-foreground">(optional)</span>}
                            </Label>
                            {f === "socket_type_id" ? (
                                <select
                                    id={`f-${f}`}
                                    required
                                    value={values[f] ?? ""}
                                    onChange={(e) => setValues((v) => ({ ...v, [f]: e.target.value }))}
                                    className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                >
                                    <option value="">Choose a socket</option>
                                    {sockets.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                            ) : (
                                <Input
                                    id={`f-${f}`}
                                    value={values[f] ?? ""}
                                    required={!OPTIONAL.includes(f)}
                                    inputMode={NUMBER.includes(f) ? "numeric" : undefined}
                                    onChange={(e) => setValues((v) => ({ ...v, [f]: NUMBER.includes(f) ? e.target.value.replace(/[^\d]/g, "") : e.target.value }))}
                                />
                            )}
                        </div>
                    ))}

                    <div className="space-y-2 sm:col-span-2">
                        <Label htmlFor="f-image">Photo {part && <span className="font-normal text-muted-foreground">(leave empty to keep the current one)</span>}</Label>
                        <div className="flex items-center gap-3">
                            {part?.image && !photo && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={String(part.image)} alt="" className="h-14 w-14 rounded-md border object-contain" />
                            )}
                            <Input id="f-image" type="file" accept="image/*" onChange={(e) => pickPhoto(e.target.files?.[0])} />
                        </div>
                        {photo && (
                            <>
                                <div className="relative h-64 overflow-hidden rounded-lg bg-muted">
                                    <Cropper image={photo.src} crop={cropPos} zoom={zoom} aspect={1} onCropChange={setCropPos} onZoomChange={setZoom} onCropComplete={onCropComplete} />
                                </div>
                                <p className="text-xs text-muted-foreground">Drag to frame the part; scroll or pinch to zoom. It&apos;s saved as a square.</p>
                            </>
                        )}
                    </div>
                </form>
                {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button type="submit" form="part-form" disabled={saving}>{saving ? "Saving…" : part ? "Save changes" : "Add part"}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
