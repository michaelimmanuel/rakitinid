import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const rp = (n: number | string | null | undefined) => `Rp ${Math.round(Number(n) || 0).toLocaleString("id-ID")}`;

export const shortDate = (d: string | Date) =>
    new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
    return (
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
                <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
            </div>
            {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
    );
}

export function Panel({ className, children }: { className?: string; children: ReactNode }) {
    return <div className={cn("rounded-xl border bg-card shadow-sm", className)}>{children}</div>;
}

export function Empty({ children }: { children: ReactNode }) {
    return <div className="px-6 py-16 text-center text-sm text-muted-foreground">{children}</div>;
}

// Build statuses as stored in build.status
export const STATUSES = ["Not Approved", "in-progress", "completed", "cancelled"] as const;
export const STATUS_LABEL: Record<string, string> = {
    "Not Approved": "New",
    "in-progress": "In progress",
    completed: "Completed",
    cancelled: "Cancelled",
};
export const STATUS_STYLE: Record<string, string> = {
    "Not Approved": "bg-amber-400/10 text-amber-300 ring-amber-400/25",
    "in-progress": "bg-sky-400/10 text-sky-300 ring-sky-400/25",
    completed: "bg-emerald-400/10 text-emerald-300 ring-emerald-400/25",
    cancelled: "bg-zinc-400/10 text-zinc-400 ring-zinc-400/20",
};

export function StatusPill({ status }: { status: string }) {
    return (
        <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset", STATUS_STYLE[status] ?? STATUS_STYLE.cancelled)}>
            {STATUS_LABEL[status] ?? status}
        </span>
    );
}
