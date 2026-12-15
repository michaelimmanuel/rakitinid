"use client";

import { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLoginPage() {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    const login = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        setBusy(true);
        setError(null);
        try {
            await axios.post("/api/admin/login", { username: form.get("username"), password: form.get("password") });
            router.push("/admin");
        } catch {
            setError("That username and password don't match.");
            setBusy(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center p-4">
            <div className="w-full max-w-sm">
                <div className="mb-6 flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rakitin-orange font-bold text-white">R</span>
                    <div>
                        <h1 className="text-lg font-semibold">Rakitinlah admin</h1>
                        <p className="text-sm text-muted-foreground">Sign in to manage orders and the catalog.</p>
                    </div>
                </div>
                <form onSubmit={login} className="space-y-4 rounded-xl border bg-card p-6 shadow-sm">
                    <div className="space-y-1.5">
                        <Label htmlFor="username">Username</Label>
                        <Input id="username" name="username" autoComplete="username" required autoFocus />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="password">Password</Label>
                        <Input id="password" name="password" type="password" autoComplete="current-password" required />
                    </div>
                    {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
                    <Button type="submit" className="w-full" disabled={busy}>
                        {busy ? "Signing in…" : "Sign in"}
                    </Button>
                </form>
            </div>
        </div>
    );
}
