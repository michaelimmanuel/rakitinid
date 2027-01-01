import { hideCost } from "@/lib/hide-cost";
import { NextResponse } from 'next/server';
import { prisma } from "@/lib/prisma";
import { uploadImage } from '@/lib/storage';


export async function GET(req: Request) {
  try {
    const processors = await prisma.processor.findMany({
      include: {
        socket_type: true,
      },
      orderBy: [{ name: 'asc' }],
    });

    // Format the response to include socket type name
    const processedData = processors.map((processor) => ({
      ...processor,
      socket_type: processor.socket_type.name, // Replace socket_type_id with its name
    }));

    return NextResponse.json(await hideCost(processedData), { status: 200 });
  } catch (error: any) {
    console.error('Error fetching processors:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const fields: Record<string, any> = {};

    for (const [key, value] of formData.entries()) {
      if (key === 'image' && value instanceof File) {
        fields.image = await uploadImage(value, 'processor');
      } else {
        fields[key] = value;
      }
    }

    // Convert fields to proper types
    if (fields.price) fields.price = parseFloat(fields.price);
    if (fields.socket_type_id) fields.socket_type_id = parseInt(fields.socket_type_id, 10);
    if (fields.quantity) fields.quantity = parseInt(fields.quantity, 10);

    // Validate that socket_type_id exists
    const socketTypeExists = await prisma.socket_type.findUnique({
      where: { id: fields.socket_type_id },
    });

    if (!socketTypeExists) {
      return NextResponse.json({ error: 'Invalid socket_type_id' }, { status: 400 });
    }

    // Create a new processor entry
    const newProcessor = await prisma.processor.create({
      data: {
        name: fields.name,
        brand: fields.brand, // Add the brand property
        price: fields.price,
        quantity: fields.quantity,
        image: fields.image,
        socket_type: {
          connect: { id: fields.socket_type_id }, // Connect the processor to socket_type
        },
      },
      include: {
        socket_type: true, // Return socket type data
      },
    });

    return NextResponse.json(newProcessor, { status: 201 });
  } catch (error: any) {
    console.error('Error in POST handler:', error);
    return NextResponse.json({ error: error.message || 'An error occurred' }, { status: 500 });
  }
}
