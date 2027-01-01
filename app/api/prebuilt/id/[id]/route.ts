import { prisma } from "@/lib/prisma";
import { uploadImage, deleteImage } from '@/lib/storage';

import { NextRequest, NextResponse } from 'next/server';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    
    // get data from form
    const formData = await req.formData();
    const fields: Record<string, any> = {};
    for (const [key, value] of formData.entries()) {

        if (key === 'image' && value instanceof File) {
            fields.image = await uploadImage(value, `prebuilt-${id}`);
        } else if (key === 'coverImage' && value instanceof File) {
            fields.coverImage = await uploadImage(value, `prebuilt-cover-${id}`);
        } else {
            fields[key] = value;
        }
    }

    fields.price = parseFloat(fields.price);
    fields.discountPrice = fields.discountPrice === "" ? 0 : parseInt(fields.discountPrice);
    fields.quantity = fields.quantity === "" ? 0 : parseInt(fields.quantity);

    fields.items = JSON.parse(fields.items);
    
    console.log(fields);

    // Update the record in the database
    const prebuilt = await prisma.prebuilt.update({
        where: { id: parseInt(id) },
        data: fields,
    });

    return NextResponse.json(prebuilt, { status: 200 });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const prebuilt = await prisma.prebuilt.findUnique({
    where: { id: parseInt(id) },
  });

  if (!prebuilt) {
    return NextResponse.json({ error: 'Prebuilt not found' }, { status: 404 });
  }

  await deleteImage(prebuilt.image);
  await deleteImage(prebuilt.coverImage);
  await prisma.prebuilt.delete({
    where: { id: parseInt(id) },
  });

  return NextResponse.json({ success: true }, { status: 200 });
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  
  const prebuilt = await prisma.prebuilt.findUnique({
    where: { id: parseInt(id) },
  });
  return NextResponse.json(prebuilt, { status: 200 });
}
