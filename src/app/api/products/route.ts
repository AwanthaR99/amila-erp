// src/app/api/products/route.ts
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sanityClient } from '@/lib/sanity';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, basePrice, costPrice, isSyncedToWeb, variants, description, subCategory, occasion } = body;

    const variantList = Array.isArray(variants) ? variants : [];



    // 1. PostgreSQL Database Transaction එක ආරම්භ කිරීම
    const newProduct = await db.$transaction(async (tx: any) => {
      // ලෝකල් ඩේටාබේස් එකේ Product එක ක්‍රියේට් කිරීම
      const product = await tx.product.create({
        data: {
          title,
          basePrice,
          costPrice,
          isSyncedToWeb,
          variants: {
            create: variantList.map((v: any) => ({
    sku: String(v.sku),
    size: String(v.size),
    color: String(v.color),
    quantity: parseInt(v.quantity, 10) || 0,
            })),
          },
        },
        include: { variants: true },
      });

      return product;
    });

    // 2. "Publish to Web" ටොගල් එක ON නම් පමණක් සැනිටි එකට ඩේටා දැමීම
    if (isSyncedToWeb) {
      // සැනිටි එකට අවශ්‍ය විදිහට stock array එක සකස් කිරීම
      const sanityStockVariants = variants.map((v: any) => ({
        _key: `variant-${v.sku}`, // unique key එකක් අනිවාර්යයි array ඇතුළට
        sku: v.sku,
        color: v.color,
        size: v.size,
        quantity: v.quantity, // අපේ අලුත් Shared Single quantity field එක
      }));

      // සැනිටි එකට සේව් කරන Document එක
      const sanityProductDoc = {
        _type: 'product',
        _id: newProduct.id, // PostgreSQL එකේ ID එකම සැනිටි ID එක විදිහට දානවා ලෙහෙසියෙන් ලින්ක් කරන්න
        title,
        slug: {
          _type: 'slug',
          current: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
        },
        price: parseFloat(basePrice),
        description,
        subCategory,
        occasion,
        isSyncedToWeb: true,
        stock: sanityStockVariants,
      };

      // Sanity Cloud එකට පුෂ් කිරීම (Create or Replace)
      await sanityClient.createOrReplace(sanityProductDoc);
    }

    return NextResponse.json({ success: true, data: newProduct }, { status: 201 });

  } catch (error: any) {
    console.error('Product Creation Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}