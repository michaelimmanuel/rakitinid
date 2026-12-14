import { hideCost } from "@/lib/hide-cost";
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';


export async function GET(req: Request, { params }: { params: Promise<{ type: string }> }) {
  const prisma = new PrismaClient();
  const { type } = await params;
 
  try {
    const ram = await prisma.ram.findMany({
      where: {
         memory_type: { equals: type.replace(/\s/g, ""), mode: "insensitive" }
      },
    });

    return NextResponse.json(await hideCost(ram), { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
