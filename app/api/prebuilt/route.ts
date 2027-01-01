import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { uploadImage } from "@/lib/storage";


export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const fields: Record<string, any> = {};

    for (const [key, value] of formData.entries()) {
      if (value instanceof File) {
        try {
          fields[key] = await uploadImage(value, key === "coverImage" ? "prebuilt-cover" : "prebuilt");
        } catch (uploadError) {
          console.error(`Error uploading ${key}:`, uploadError);
          return NextResponse.json(
            { error: `Error uploading ${key}` },
            { status: 500 }
          );
        }
      } else {
        fields[key] = value;
      }
    }

    if (fields.price && typeof fields.price === "string") {
      fields.price = parseFloat(fields.price);
    }

    // parse items as JSON
    if (fields.items && typeof fields.items === "string") {
      fields.items = JSON.parse(fields.items);
    }

    const newPrebuilt = await prisma.prebuilt.create({
      data: {
        name: fields.name,
        description: fields.description,
        subtitle: fields.subtitle,
        category: fields.category,
        price: fields.price,
        coverImage: fields.coverImage,
        image: fields.image,
        discountPrice: parseInt(fields.discountPrice),
        quantity: parseInt(fields.quantity) || 0,
        items: fields.items,
      },
    });

    return NextResponse.json(newPrebuilt, { status: 201 });
  } catch (error) {
    console.error("Error creating prebuilt:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const prebuilts = await prisma.prebuilt.findMany({
      orderBy: {
        price: "asc",
      },
    });

    return NextResponse.json(prebuilts, { status: 200 });
  } catch (error) {
    console.error("Error fetching prebuilts:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
