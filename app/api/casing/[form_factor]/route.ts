import { hideCost } from "@/lib/hide-cost";
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

// get casing by form factor

export async function GET(req: Request, { params }: { params: Promise<{ form_factor: string }> }) {
  const prisma = new PrismaClient();
  const { form_factor } = await params;
 
  try {
    const casings = await prisma.casing.findMany({
      where: {
         form_factor: { equals: form_factor.replace(/\s/g, ""), mode: "insensitive" }
      },
    });

    return NextResponse.json(await hideCost(casings), { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}