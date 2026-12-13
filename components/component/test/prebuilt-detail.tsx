import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import Image from "next/image";
import { FaWhatsapp } from "react-icons/fa";
import { dialogShell, primaryBtn } from "@/components/component/test/item-dialog";
import { parseItems, rp } from "@/components/component/test/prebuilt-card";

export interface PrebuiltItem {
    id: number;
    coverImage: string | null;
    name: string;
    subtitle?: string | null;
    price: number;
    discountPrice?: number;
    description: string;
    items: unknown;
}

const contactWa = (name: string) => {
    const message = `Hai min, saya mau beli prebuilt pc ${name}`;
    const url = `https://wa.me/6281381024919?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
};

export default function PrebuiltDetails({ isOpen, onClose, item }: { isOpen: boolean; onClose: () => void; item: PrebuiltItem | null }) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className={`${dialogShell} max-w-4xl`}>
                {item && (
                    <div className="grid min-h-0 overflow-y-auto md:grid-cols-2">
                        <div className="relative aspect-square bg-rakitin-blue">
                            <Image src={item.coverImage || "/images/fallback-img.png"} alt={item.name} fill sizes="(min-width: 768px) 450px, 100vw" className="object-cover" />
                        </div>

                        <div className="flex flex-col p-6 md:p-8">
                            <DialogTitle className="pr-8 font-ttSquares text-3xl font-normal leading-tight md:text-4xl">{item.name}</DialogTitle>
                            <DialogDescription className="mt-1 text-white/60">{item.subtitle || "Ready to ship"}</DialogDescription>

                            <div className="mt-5 flex items-baseline gap-3">
                                <span className="text-3xl font-semibold text-rakitin-orange">{rp(item.price)}</span>
                                {!!item.discountPrice && <span className="text-white/45 line-through">{rp(item.discountPrice)}</span>}
                            </div>

                            {parseItems(item.items).length > 0 && (
                                <ul className="mt-6 divide-y divide-white/10 border-y border-white/10 text-sm text-white/80">
                                    {parseItems(item.items).map((part, i) => <li key={i} className="py-2">{part}</li>)}
                                </ul>
                            )}

                            {item.description && <p className="mt-6 whitespace-pre-line leading-relaxed text-white/70">{item.description}</p>}

                            <button type="button" onClick={() => contactWa(item.name)} className={`${primaryBtn} mt-8 flex items-center justify-center gap-2`}>
                                <FaWhatsapp aria-hidden="true" className="h-5 w-5" />
                                Order on WhatsApp
                            </button>
                            <p className="mt-3 text-center text-sm text-white/50">We&apos;ll reply in the chat to confirm stock.</p>
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}
