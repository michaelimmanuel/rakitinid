import { hideCost } from "@/lib/hide-cost";
import { prisma } from "@/lib/prisma";
import { NextResponse } from 'next/server';
import { uploadImage, deleteImage } from '@/lib/storage';
type Slug = 'casing' | 'processor' | 'gpu' | 'motherboard' | 'psu' | 'ram' | 'storage' | 'fan' | 'accessories' | 'cooler' | 'monitor';



const modelMap: Record<Slug, any> = {
  casing: prisma.casing,
  processor: prisma.processor,
  gpu: prisma.gpu,
  motherboard: prisma.motherboard,
  psu: prisma.psu,
  ram: prisma.ram,
  storage: prisma.storage,
  fan: prisma.fan,
  accessories: prisma.accessories,
  cooler: prisma.cooler,
  monitor: prisma.monitor,
};

export async function PUT(req: Request, { params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = (await params) as { slug: Slug; id: string };

  if (!slug || !id) {
    return NextResponse.json({ error: 'Missing slug or id in the request' }, { status: 400 });
  }

  const db = modelMap[slug];
  try {
    // Parse the form data (body and file)
    const formData = await req.formData();
    const fields: Record<string, any> = {};
    let imageUrl: string | undefined;

    for (const [key, value] of formData.entries()) {
      if (key === 'image' && value instanceof File) {
        try {
          imageUrl = await uploadImage(value, `${slug}-${id}`);
          fields.image = imageUrl;
        } catch (uploadError) {
          console.error('Error during file upload:', uploadError);
          return NextResponse.json({ error: 'Error uploading image' }, { status: 500 });
        }
      } else {
        fields[key] = value;
      }
    }



    // Convert price if it's a string
    if (fields.price && typeof fields.price === 'string') {
      fields.price = parseFloat(fields.price);
    }

    if (fields.quantity && typeof fields.quantity === 'string') {
      fields.quantity = parseFloat(fields.quantity);
    }
    // purchase_price is an Int column; the admin form sends it as text
    if (typeof fields.purchase_price === 'string') {
      fields.purchase_price = fields.purchase_price === '' ? null : parseInt(fields.purchase_price, 10);
    }

    if (fields.socket_type_id && typeof fields.socket_type_id === 'string') {
      fields.socket_type_id = parseInt(fields.socket_type_id, 10);
    }
    
    // Handle foreign key properly
    if (fields.socket_type_id) {
      fields.socket_type = { connect: { id: fields.socket_type_id } };
      delete fields.socket_type_id; // Prisma does not accept direct foreign key updates
    }
    

    
    const updatedData = await db.update({
      where: { id: parseInt(id) },
      data: fields,
    });
    
    

    // Remove id to avoid overwriting it
    delete fields.id;



    return NextResponse.json({ message: 'Updated successfully', updated: updatedData }, { status: 200 });
  } catch (error: any) {
    console.error('Error in PUT handler:', error);
    return NextResponse.json({ error: error.message || 'An error occurred' }, { status: 500 });
  }
}


// GET handler: Fetch data by slug and ID
export async function GET(req: Request, { params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = (await params) as { slug: Slug; id: string };

  const db = modelMap[slug];
  try {
    const record = await db.findFirst({
      where: { id: parseInt(id) },
    });

    return NextResponse.json(await hideCost(record), { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}


// DELETE handler: Delete data and its image
export async function DELETE(req: Request, { params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = (await params) as { slug: Slug; id: string };

  const db = modelMap[slug];

  try {
    const record = await db.findFirst({
      where: { id: parseInt(id) },
    });

    if (!record) {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 });
    }

    await deleteImage(record.image);

    const deletedRecord = await db.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ message: 'Deleted successfully', deleted: deletedRecord }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
