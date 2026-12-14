"use client";
import { useEffect, useState, type ReactNode } from "react";
import axios from "axios";
import { Check, Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { barlow, barlowCond } from "@/app/fonts";

export type Part = { id?: number; name: string; price: number; image?: string; socket_type_id?: string };

export const dialogShell = `${barlow.className} ${barlowCond.variable} flex max-h-[88svh] w-[calc(100%-1.5rem)] flex-col gap-0 overflow-hidden rounded-2xl border-white/10 bg-rakitin-bg p-0 text-white sm:rounded-2xl`;
const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rakitin-orange";
export const primaryBtn = `rounded-full bg-rakitin-orange px-5 py-2.5 font-semibold text-rakitin-bg transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-rakitin-orange ${focusRing}`;
export const secondaryBtn = `rounded-full border border-white/25 px-5 py-2.5 font-semibold transition-colors hover:border-white ${focusRing}`;

const FALLBACK = "/images/fallback-img.png";
const rp = (n: number) => `Rp ${n.toLocaleString("id-ID")}`;

function Thumb({ src, alt, className }: { src?: string; alt: string; className: string }) {
  // admin-uploaded images on several hosts; Next image optimization is off anyway
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src || FALLBACK} alt={alt} loading="lazy" onError={(e) => { e.currentTarget.src = FALLBACK; }} className={className} />;
}

type PickerProps = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  items: Part[];
  loading: boolean;
  problem?: ReactNode;
  emptyText: string;
  selected?: string;
  onSelect: (item: Part) => void;
  onClear?: () => void;
  layout?: "list" | "grid";
};

// Shared shell for every part picker: search, price sort, list or photo grid.
export function PartPicker({ isOpen, onClose, title, items, loading, problem, emptyText, selected, onSelect, onClear, layout = "list" }: PickerProps) {
  const [query, setQuery] = useState("");
  const [desc, setDesc] = useState(false);

  const shown = items
    .filter((i) => i.name?.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => (desc ? b.price - a.price : a.price - b.price));

  const close = (open: boolean) => {
    if (open) return;
    setQuery("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={close}>
      <DialogContent className={`${dialogShell} ${layout === "grid" ? "max-w-5xl" : "max-w-2xl"}`}>
        <DialogHeader className="space-y-4 border-b border-white/10 p-5 text-left sm:p-6">
          <div className="pr-8">
            <DialogTitle className="font-ttSquares text-3xl font-normal leading-none tracking-tight sm:text-4xl">{title}</DialogTitle>
            <DialogDescription className="mt-2 text-sm text-white/55">
              {problem ? "Choose one for your build" : loading ? "Loading options…" : `${items.length} ${items.length === 1 ? "option" : "options"}`}
            </DialogDescription>
          </div>
          {!problem && items.length > 0 && (
            <div className="flex gap-2">
              <label className="relative flex-1">
                <span className="sr-only">Search {title.toLowerCase()}</span>
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name"
                  className={`h-11 w-full rounded-full border border-white/15 bg-white/5 pl-10 pr-4 text-sm placeholder:text-white/40 ${focusRing}`}
                />
              </label>
              <button type="button" onClick={() => setDesc(!desc)} className={`h-11 shrink-0 rounded-full border border-white/15 px-4 text-sm text-white/80 hover:border-white/40 ${focusRing}`}>
                Price {desc ? "high to low" : "low to high"}
              </button>
            </div>
          )}
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-4">
          {problem ? (
            <div className="px-3 py-10 text-center">{problem}</div>
          ) : loading ? (
            <ul className={layout === "grid" ? "grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4" : "space-y-1.5"} aria-label="Loading">
              {Array.from({ length: layout === "grid" ? 8 : 6 }, (_, i) => (
                <li key={i} className={`animate-pulse rounded-xl bg-white/5 motion-reduce:animate-none ${layout === "grid" ? "aspect-[3/4]" : "h-[72px]"}`} />
              ))}
            </ul>
          ) : items.length === 0 ? (
            <p className="px-3 py-10 text-center text-white/60">{emptyText}</p>
          ) : shown.length === 0 ? (
            <p className="px-3 py-10 text-center text-white/60">Nothing matches &ldquo;{query}&rdquo;. Try a shorter name or a brand.</p>
          ) : (
            <ul className={layout === "grid" ? "grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4" : "space-y-1.5"}>
              {shown.map((item, i) => {
                const isPicked = !!selected && item.name === selected;
                const state = isPicked ? "border-rakitin-orange bg-rakitin-orange/10" : "border-transparent hover:border-white/20 hover:bg-white/5";
                return (
                  <li key={item.id ?? `${item.name}-${i}`}>
                    <button
                      type="button"
                      onClick={() => { setQuery(""); onSelect(item); }}
                      aria-pressed={isPicked}
                      className={`w-full rounded-xl border text-left transition-colors ${state} ${focusRing} ${layout === "grid" ? "flex h-full flex-col p-2" : "flex items-center gap-4 p-2.5 pr-4"}`}
                    >
                      {layout === "grid" ? (
                        <>
                          <span className="relative block aspect-[4/3] overflow-hidden rounded-lg bg-white">
                            <Thumb src={item.image} alt="" className="h-full w-full object-contain p-2" />
                            {isPicked && <Check className="absolute right-2 top-2 h-6 w-6 rounded-full bg-rakitin-orange p-1 text-rakitin-bg" aria-hidden="true" />}
                          </span>
                          <span className="mt-3 line-clamp-2 px-1 text-sm font-medium leading-snug">{item.name}</span>
                          <span className="mt-auto px-1 pb-1 pt-2 text-sm tabular-nums text-white/70">{rp(item.price)}</span>
                        </>
                      ) : (
                        <>
                          <Thumb src={item.image} alt="" className="h-14 w-14 shrink-0 rounded-lg bg-white object-contain p-1" />
                          <span className="min-w-0 flex-1 line-clamp-2 font-medium leading-snug">{item.name}</span>
                          <span className="shrink-0 tabular-nums text-white/75">{rp(item.price)}</span>
                          <Check className={`h-5 w-5 shrink-0 text-rakitin-orange ${isPicked ? "" : "invisible"}`} aria-hidden="true" />
                        </>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {selected && onClear && (
          <div className="flex items-center justify-between gap-4 border-t border-white/10 px-5 py-4 sm:px-6">
            <p className="min-w-0 truncate text-sm text-white/55">
              In your build: <span className="text-white">{selected}</span>
            </p>
            <button type="button" onClick={() => { onClear(); setQuery(""); }} className={`shrink-0 text-sm font-semibold text-white/70 underline-offset-4 hover:text-white hover:underline ${focusRing}`}>
              Remove from build
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

const endpointFor = (name: string, socketId?: string | null) => {
  if (name.toLowerCase() === "motherboard") return `/api/motherboard/${socketId}`;
  if (/^fan/i.test(name)) return "/api/fan";
  if (/^accessories/i.test(name)) return "/api/accessories";
  if (/^storage/i.test(name)) return "/api/storage";
  if (/^ram/i.test(name)) return "/api/ram";
  if (/^monitor/i.test(name)) return "/api/monitor";
  return `/api/${name.toLowerCase()}`;
};

interface ItemDialogProps {
  isOpen: boolean;
  onClose: () => void;
  itemName: string; // builder slot, e.g. "Processor" or "Fan 2"
  sendDataToParent: (data: Part) => void;
  socketId?: string | null;
  selected?: string;
  onRequestSlot?: (slot: string) => void;
}

export function ItemDialog({ isOpen, onClose, itemName, sendDataToParent, socketId, selected, onRequestSlot }: ItemDialogProps) {
  const [items, setItems] = useState<Part[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const needsProcessor = itemName.toLowerCase() === "motherboard" && !socketId;
  const part = itemName.replace(/\s\d+$/, "");

  useEffect(() => {
    if (!isOpen || needsProcessor) return;
    let ignore = false; // drop responses for a slot the user already left
    const load = async () => {
      setLoading(true);
      setFailed(false);
      setItems([]);
      try {
        const response = await axios.get(endpointFor(itemName, socketId));
        if (!ignore) setItems(response.data);
      } catch (error) {
        console.error(`Failed to fetch data for ${itemName}:`, error);
        if (!ignore) setFailed(true);
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    load();
    return () => { ignore = true; };
  }, [isOpen, itemName, socketId, needsProcessor, attempt]);

  const problem = needsProcessor ? (
    <>
      <p className="text-white/70">Choose a processor first. We&apos;ll then show only the motherboards that fit it.</p>
      {onRequestSlot && (
        <button type="button" onClick={() => onRequestSlot("Processor")} className={`mt-5 ${primaryBtn}`}>Choose a processor</button>
      )}
    </>
  ) : failed ? (
    <>
      <p className="text-white/70">The {part.toLowerCase()} list didn&apos;t load. Check your connection and try again.</p>
      <button type="button" onClick={() => setAttempt((n) => n + 1)} className={`mt-5 ${secondaryBtn}`}>Try again</button>
    </>
  ) : null;

  return (
    <PartPicker
      isOpen={isOpen}
      onClose={onClose}
      title={part}
      items={items}
      loading={loading}
      problem={problem}
      emptyText={`No ${part.toLowerCase()} listed right now. Message us on WhatsApp and we'll check what's in stock.`}
      selected={selected}
      onSelect={(item) => { sendDataToParent(item); onClose(); }}
      onClear={() => { sendDataToParent({ name: "", price: 0 }); onClose(); }}
    />
  );
}
