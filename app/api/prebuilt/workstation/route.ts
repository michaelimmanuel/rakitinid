import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";


export async function GET(req: NextRequest) {
  try {
    const prebuilts = await prisma.prebuilt.findMany({
        where:{
            category: "Workstation"
        },
        orderBy: {
            price: "asc",
        },
    });

    // Let Vercel's cache answer repeat visits for a minute, so the home page
    // and crawlers don't open a database connection on every request.
    return NextResponse.json(prebuilts, {
      status: 200,
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch (error) {
    console.error("Error fetching prebuilts:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
