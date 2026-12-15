"use client";

import { useEffect, useState } from "react";
import { Check, Plus } from "lucide-react";
import { ItemDialog } from "./item-dialog";
import { ConfirmationDialog } from "./confirmation-dialog";
import CasingDialog from "./casing-dialog";

// Slot names are the keys sent to ItemDialog and the build request; don't rename them.
const groups = [
  { title: "Core parts", slots: ["Processor", "Motherboard", "GPU", "RAM", "RAM 2", "PSU", "Casing", "Cooler"] },
  { title: "Storage", slots: ["Storage 1", "Storage 2"] },
  { title: "Fans", slots: ["Fan 1", "Fan 2", "Fan 3", "Fan 4"] },
  { title: "Monitors", slots: ["Monitor 1", "Monitor 2"] },
  { title: "Accessories", slots: ["Accessories 1", "Accessories 2", "Accessories 3", "Accessories 4", "Accessories 5"] },
];

export default function PcBuilder() {
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [selectedData, setSelectedData] = useState<{ [key: string]: { name: string; price: number; socket_type_id?: string } }>({});
  const [openDialog, setOpenDialog] = useState(false);

  // the PC advisor (landing v2) hands over a whole build, keyed by the same slot names
  useEffect(() => {
    const load = (e: Event) => setSelectedData((e as CustomEvent).detail);
    window.addEventListener("advisor:load", load);
    return () => window.removeEventListener("advisor:load", load);
  }, []);

  const handleChildData = (item: { name: string; price: number; socket_type_id?: string }) => {
    setSelectedData((prev) => ({
      ...prev,
      [selectedItem || ""]: item,
    }));
    setSelectedItem(null);
  };

  const chosen = Object.values(selectedData).filter((d) => d?.name);
  const total = Object.values(selectedData).reduce((acc, curr) => acc + curr.price, 0);

  return (
    <div className="blueprint-grid border-t border-white/10">
      <div className="mx-auto max-w-[1600px] px-5 py-24 lg:px-10 lg:py-32">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <h2 className="font-ttSquares text-5xl leading-[0.9] lg:text-8xl">Build<br />your own</h2>
          <p className="max-w-sm text-lg text-white/75">
            Choose a processor first, and we&apos;ll only show motherboards that fit it. Send the list and we&apos;ll confirm
            stock and price on WhatsApp.
          </p>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            {groups.map((group) => (
              <fieldset key={group.title}>
                <legend className="mb-3 flex w-full items-baseline justify-between font-cond text-xl text-white/90">
                  {group.title}
                  <span className="font-mono text-xs tabular-nums text-white/50">
                    {group.slots.filter((s) => selectedData[s]?.name).length}/{group.slots.length} chosen
                  </span>
                </legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {group.slots.map((item) => {
                    const picked = selectedData[item];
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        // solid cards: the blueprint grid behind the section must not show through the slots
                        className={`flex min-h-[76px] items-center gap-4 rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rakitin-orange ${
                          picked?.name
                            ? "border-rakitin-orange/70 bg-[#1f1612] hover:border-rakitin-orange"
                            : "border-white/15 bg-[#151413] hover:border-white/40 hover:bg-[#1b1a18]"
                        }`}
                      >
                        <span className="min-w-0 flex-1">
                          <span className={`block font-mono text-[11px] uppercase tracking-[0.08em] ${picked?.name ? "text-rakitin-orange" : "text-white/60"}`}>{item}</span>
                          <span className={`mt-1 block font-medium leading-snug ${picked?.name ? "text-white" : "text-white/85"}`}>{picked?.name || `Choose ${item}`}</span>
                          {picked?.price ? (
                            <span className="mt-0.5 block text-sm tabular-nums text-white/75">Rp {picked.price.toLocaleString("id-ID")}</span>
                          ) : null}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${picked?.name ? "bg-rakitin-orange text-rakitin-bg" : "border border-white/25 text-white/70"}`}
                        >
                          {picked?.name ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-white/15 bg-[#151413] p-6 lg:sticky lg:top-24">
              <h3 className="text-lg font-semibold">Your build</h3>
              {chosen.length === 0 ? (
                <p className="mt-3 text-sm text-white/70">No parts yet. Start with a processor.</p>
              ) : (
                <ul className="mt-4 max-h-72 space-y-2 overflow-y-auto pr-1 text-sm">
                  {chosen.map((d, i) => (
                    <li key={i} className="flex justify-between gap-3">
                      <span className="text-white/90">{d.name}</span>
                      <span className="shrink-0 tabular-nums text-white/70">{d.price.toLocaleString("id-ID")}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-6 border-t border-white/10 pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-white/75">Total</span>
                  <span className="font-ttSquares text-2xl tabular-nums">Rp {total.toLocaleString("id-ID")}</span>
                </div>
                <p className="mt-1 text-xs text-white/60">Includes Windows 11 Pro, pre-installed.</p>
              </div>
              <button
                type="button"
                onClick={() => setOpenDialog(true)}
                className="mt-6 w-full rounded-full bg-rakitin-orange px-5 py-3 font-semibold text-rakitin-bg transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Build now
              </button>
            </div>
          </aside>
        </div>
      </div>

      {/* Casing gets a photo grid; every other slot uses the list picker */}
      <ItemDialog
        isOpen={!!selectedItem && selectedItem !== "Casing"}
        onClose={() => setSelectedItem(null)}
        itemName={selectedItem || ""}
        sendDataToParent={handleChildData}
        socketId={selectedData["Processor"]?.socket_type_id}
        selected={selectedItem ? selectedData[selectedItem]?.name : undefined}
        onRequestSlot={setSelectedItem}
      />

      <CasingDialog
        isOpen={selectedItem === "Casing"}
        onClose={() => setSelectedItem(null)}
        sendDataToParent={handleChildData}
        selected={selectedData.Casing?.name}
      />

      <ConfirmationDialog
        isOpen={openDialog}
        onClose={() => setOpenDialog(false)}
        items={selectedData}
      />
    </div>
  );
}
