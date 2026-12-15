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
    "Not Approved": "bg-amber-50 text-amber-800 ring-amber-600/20",
    "in-progress": "bg-blue-50 text-blue-800 ring-blue-600/20",
    completed: "bg-emerald-50 text-emerald-800 ring-emerald-600/20",
    cancelled: "bg-zinc-100 text-zinc-600 ring-zinc-500/20",
};

export function StatusPill({ status }: { status: string }) {
    return (
        <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset", STATUS_STYLE[status] ?? STATUS_STYLE.cancelled)}>
            {STATUS_LABEL[status] ?? status}
        </span>
    );
}
