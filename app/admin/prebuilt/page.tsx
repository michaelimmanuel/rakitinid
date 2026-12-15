"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Empty, PageHeader, Panel, rp } from "@/components/admin/ui";
import { PrebuiltForm, type Prebuilt } from "./prebuilt-form";

export default function PrebuiltPage() {
    const { toast } = useToast();
    const [list, setList] = useState<Prebuilt[] | null>(null);
    const [editing, setEditing] = useState<Prebuilt | "new" | null>(null);

    const load = () => axios.get<Prebuilt[]>("/api/prebuilt").then((r) => setList(r.data)).catch(() => setList([]));
    useEffect(() => {
        load();
    }, []);

    return (
        <>
            <PageHeader
                title="Prebuilt PCs"
                description="The ready-to-ship PCs in the website's “Ready to ship” section."
                actions={<Button onClick={() => setEditing("new")}><Plus /> New prebuilt</Button>}
            />

            {list && list.length === 0 ? (
                <Panel><Empty>No prebuilt PCs yet. Add one and it shows up on the website.</Empty></Panel>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {!list && Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-80 animate-pulse rounded-xl bg-muted" />)}
                    {list?.map((p) => (
                        <button key={p.id} type="button" onClick={() => setEditing(p)} className="group overflow-hidden rounded-xl border bg-card text-left shadow-sm transition-colors hover:border-foreground/25">
                            <div className="aspect-[4/3] bg-muted">
                                {p.coverImage && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={p.coverImage} alt="" className="h-full w-full object-cover" />
                                )}
                            </div>
                            <div className="space-y-2 p-4">
                                <div className="flex items-center gap-2 text-xs">
                                    <span className="rounded-full bg-muted px-2 py-0.5 font-medium">{p.category}</span>
                                    <span className={p.quantity > 0 ? "text-emerald-400" : "text-muted-foreground"}>{p.quantity > 0 ? `${p.quantity} in stock` : "Out of stock"}</span>
                                </div>
                                <div>
                                    <p className="font-medium group-hover:underline">{p.name}</p>
                                    {p.subtitle && <p className="text-sm text-muted-foreground">{p.subtitle}</p>}
                                </div>
                                <p className="tabular-nums">
                                    <span className="font-semibold">{rp(p.price)}</span>
                                    {!!p.discountPrice && <span className="ml-2 text-sm text-muted-foreground line-through">{rp(p.discountPrice)}</span>}
                                </p>
                                {!!p.items?.length && <p className="line-clamp-2 text-xs text-muted-foreground">{p.items.join(" · ")}</p>}
                            </div>
                        </button>
                    ))}
                </div>
            )}

            {editing != null && <PrebuiltForm
                key={editing === "new" ? "new" : editing.id}
                open={editing != null}
                prebuilt={editing === "new" ? null : editing}
                onClose={() => setEditing(null)}
                onSaved={(msg) => {
                    setEditing(null);
                    load();
                    toast({ title: msg });
                }}
            />}
        </>
    );
}
