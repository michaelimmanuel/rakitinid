"use client";

import { useState } from "react";
import axios from "axios";
import { FaWhatsapp } from "react-icons/fa";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { dialogShell, primaryBtn, secondaryBtn } from "./item-dialog";

interface ItemDialogProps {
  isOpen: boolean;
  onClose: () => void;
  items : {[key : string] : { name: string; price: number }};
}

export function ConfirmationDialog({ isOpen, onClose, items }: ItemDialogProps) {
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // cleared slots are stored as { name: "", price: 0 }
    const picked = Object.entries(items).filter(([, v]) => v?.name);
    const getTotalPrice = () => picked.reduce((total, [, v]) => total + v.price, 0);

    const handleSubmit = async () => {
        setSending(true);
        setError(null);

        const payload = {
          motherboard: items.Motherboard?.name || "",
          processor: items.Processor?.name || "",
          ram: items.RAM?.name || "",
          ram2: items["RAM 2"]?.name || "",
          gpu: items.GPU?.name || "",
          storage1: items["Storage 1"]?.name || "",
          storage2: items["Storage 2"]?.name || "",
          psu: items.PSU?.name || "",
          casing: items.Casing?.name || "",
          fan1 : items["Fan 1"]?.name || "",
          fan2 : items["Fan 2"]?.name || "",
          fan3 : items["Fan 3"]?.name || "",
          fan4 : items["Fan 4"]?.name || "",
          accessories1 : items["Accessories 1"]?.name || "",
          accessories2 : items["Accessories 2"]?.name || "",
          accessories3 : items["Accessories 3"]?.name || "",
          accessories4 : items["Accessories 4"]?.name || "",
          accessories5 : items["Accessories 5"]?.name || "",
          motherboardPrice: items.Motherboard?.price || 0,
          processorPrice: items.Processor?.price || 0,
          ramPrice: items.RAM?.price || 0,
          ram2Price: items["RAM 2"]?.price || 0,
          gpuPrice: items.GPU?.price || 0,
          storage1Price: items["Storage 1"]?.price || 0,
          storage2Price: items["Storage 2"]?.price || 0,
          psuPrice: items.PSU?.price || 0,
          casingPrice: items.Casing?.price || 0,
          fan1Price : items["Fan 1"]?.price || 0,
          fan2Price : items["Fan 2"]?.price || 0,
          fan3Price : items["Fan 3"]?.price || 0,
          fan4Price : items["Fan 4"]?.price || 0,
          accessories1Price : items["Accessories 1"]?.price || 0,
          accessories2Price : items["Accessories 2"]?.price || 0,
          accessories3Price : items["Accessories 3"]?.price || 0,
          accessories4Price : items["Accessories 4"]?.price || 0,
          accessories5Price : items["Accessories 5"]?.price || 0,
          cooler : items.Cooler?.name || "",
          coolerPrice : items.Cooler?.price || 0,
          monitor1 : items["Monitor 1"]?.name || "",
          monitor2 : items["Monitor 2"]?.name || "",
          monitor1Price : items["Monitor 1"]?.price || 0,
          monitor2Price : items["Monitor 2"]?.price || 0,
          totalPrice: getTotalPrice(),
        };

        try {
          await axios.post("/api/builds", payload).then((res) => {
            const id = res.data.id;
            const number = 6281381024919

            const item_msg = Object.entries(payload)
            .filter(([key, value]) => value !== undefined && value !== "" && value !== 0 && !/Price$/.test(key))
            .map(([key, value]) => `${key}: ${value}`)
            .join("\n");
           console.log(item_msg)
                  
          const message = `Hello, Saya ingin konsultasi untuk pembuatan PC. Ini adalah spek yang akan saya gunakan: \nbuild_id: ${id} \n${item_msg} \nTotal: Rp ${payload.totalPrice.toLocaleString()}`;
          window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`);
          });
          onClose();
        } catch (error) {
          console.error("Error submitting build:", error);
          setError("Your build wasn't saved. Check your connection and try again.");
        } finally {
          setSending(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => { if (!open) { setError(null); onClose(); } }}>
            <DialogContent className={`${dialogShell} max-w-xl`}>
                <DialogHeader className="border-b border-white/10 p-5 text-left sm:p-6">
                    <DialogTitle className="pr-8 font-ttSquares text-3xl font-normal leading-none tracking-tight sm:text-4xl">Review your build</DialogTitle>
                    <DialogDescription className="mt-2 text-sm text-white/55">
                        We&apos;ll save this list and open WhatsApp so you can send it to us. We reply with stock and the final price.
                    </DialogDescription>
                </DialogHeader>

                <div className="min-h-0 flex-1 overflow-y-auto px-5 sm:px-6">
                    {picked.length === 0 ? (
                        <p className="py-10 text-center text-white/60">Your build is empty. Close this and choose a processor to get started.</p>
                    ) : (
                        <dl className="divide-y divide-white/10">
                            {picked.map(([slot, part]) => (
                                <div key={slot} className="grid grid-cols-[1fr_auto] gap-x-4 py-3.5">
                                    <dt className="col-span-2 font-cond text-sm text-white/50">{slot}</dt>
                                    <dd className="min-w-0 leading-snug">{part.name}</dd>
                                    <dd className="text-right tabular-nums text-white/75">Rp {part.price.toLocaleString("id-ID")}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </div>

                <div className="border-t border-white/10 bg-white/[0.03] p-5 sm:p-6">
                    <div className="flex items-baseline justify-between gap-4">
                        <span className="text-white/60">Total</span>
                        <span className="font-ttSquares text-3xl tabular-nums">Rp {getTotalPrice().toLocaleString("id-ID")}</span>
                    </div>
                    <p className="mt-1 text-right text-xs text-white/45">Includes Windows 11 Pro, pre-installed</p>
                    {error && <p role="alert" className="mt-4 rounded-lg bg-rakitin-orange/15 px-4 py-3 text-sm text-white">{error}</p>}
                    <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <button type="button" onClick={onClose} className={secondaryBtn}>Keep editing</button>
                        <button type="button" onClick={handleSubmit} disabled={sending || picked.length === 0} className={`flex items-center justify-center gap-2 ${primaryBtn}`}>
                            <FaWhatsapp className="h-5 w-5" aria-hidden="true" />
                            {sending ? "Saving your build…" : "Send to WhatsApp"}
                        </button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
