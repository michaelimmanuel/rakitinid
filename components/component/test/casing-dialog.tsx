"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { PartPicker, secondaryBtn, type Part } from "./item-dialog";

interface CasingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  sendDataToParent: (data: Part) => void;
  selected?: string;
}

export default function CasingDialog({ isOpen, onClose, sendDataToParent, selected }: CasingDialogProps) {
  const [items, setItems] = useState<Part[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!isOpen) return;
    let ignore = false;
    const load = async () => {
      setLoading(true);
      setFailed(false);
      try {
        const response = await axios.get(`/api/casing`);
        if (!ignore) setItems(response.data);
      } catch (error) {
        console.error(`Failed to fetch data for Casing:`, error);
        if (!ignore) setFailed(true);
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    load();
    return () => { ignore = true; };
  }, [isOpen, attempt]);

  return (
    <PartPicker
      layout="grid"
      isOpen={isOpen}
      onClose={onClose}
      title="Casing"
      items={items}
      loading={loading}
      problem={failed ? (
        <>
          <p className="text-white/70">The casing list didn&apos;t load. Check your connection and try again.</p>
          <button type="button" onClick={() => setAttempt((n) => n + 1)} className={`mt-5 ${secondaryBtn}`}>Try again</button>
        </>
      ) : null}
      emptyText="No casings listed right now. Message us on WhatsApp and we'll check what's in stock."
      selected={selected}
      onSelect={(item) => { sendDataToParent(item); onClose(); }}
      onClear={() => { sendDataToParent({ name: "", price: 0 }); onClose(); }}
    />
  );
}
