import { Barlow, Barlow_Condensed } from "next/font/google";

// Landing page fonts. Dialogs render in a portal outside <main>, so they import these too.
export const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"] });
export const barlowCond = Barlow_Condensed({ subsets: ["latin"], weight: ["500"], variable: "--font-cond" });
