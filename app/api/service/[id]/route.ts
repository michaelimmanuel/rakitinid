import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";


export async function DELETE(req: any) {
  const { id } = req.query;
  const service = await prisma.service.delete({
    where: {
      id: id,
    },
  });

  return NextResponse.json(service);
}

export async function GET(req: any,  { params }: { params: Promise<{ id: string }> }) {

    const { id } = await params;
    
    const service = await prisma.service.findUnique({
        where: {
            id: parseInt(id),
        },
    });
    
    return NextResponse.json(service);
}

