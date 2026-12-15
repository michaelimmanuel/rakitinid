import { AdminShell } from "./shell";

export const fetchCache = "auto";

export default function Layout({ children }: { children: React.ReactNode }) {
    return <AdminShell>{children}</AdminShell>;
}
