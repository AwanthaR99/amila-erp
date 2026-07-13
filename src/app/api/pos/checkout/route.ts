// src/app/api/pos/checkout/route.ts
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sanityClient } from '@/lib/sanity';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { billNumber, items, paymentMode, discount } = body; 
    // items කියන්නේ array එකක්: [{ sku: 'AMILA-TSH-BLK-M', qtySold: 2, unitPrice: 1500 }]

    let totalAmount = 0;
    const itemList = Array.isArray(items) ? items : [];

    // 1. PostgreSQL Database Transaction එකක් ඇතුළේ බිල සහ ස්ටොක් අඩු කිරීම සිදු කිරීම
    const currentSale = await db.$transaction(async (tx: any) => {
      
      // එක් එක් Item එක සඳහා ස්ටොක් පරීක්ෂා කර අඩු කිරීම
      for (const item of itemList) {
        // ලෝකල් ඩේටාබේස් එකෙන් Variant එක කියවීම
        const variant = await tx.productVariant.findUnique({
          where: { sku: String(item.sku) },
          include: { product: true }
        });

        if (!variant) {
          throw new Error(`Variant with SKU ${item.sku} not found!`);
        }

        // ස්ටොක් මදිදැයි බැලීම
        if (variant.quantity < item.qtySold) {
          throw new Error(`SKU ${item.sku} සඳහා ප්‍රමාණවත් තොග නොමැත! (Available: ${variant.quantity})`);
        }

        // ඩේටාබේස් එකේ ස්ටොක් එක අඩු කිරීම (Decrement)
        await tx.productVariant.update({
          where: { sku: String(item.sku) },
          data: {
            quantity: {
              decrement: parseInt(item.qtySold, 10)
            }
          }
        });

        totalAmount += Number(item.unitPrice) * parseInt(item.qtySold, 10);
      }

      const total = Number(totalAmount);
      const disc = Number(discount || 0);
      const net = total - disc;

      // බිල (Sale Record) එක ක්‍රියේට් කිරීම
      const sale = await tx.sale.create({
        data: {
          billNumber: String(billNumber),
          totalAmount: total,
          discount: disc,
          netAmount: net,
          paymentMode: String(paymentMode),
          items: {
            create: itemList.map((item: any) => ({
              productVariantId: String(item.sku),
              qtySold: parseInt(item.qtySold, 10),
              unitPrice: Number(item.unitPrice),
              subTotal: Number(item.unitPrice) * parseInt(item.qtySold, 10),
            }))
          }
        },
        include: { items: true }
      });

      return sale;
    });

    // 2. 🌟 Real-time Sanity Cloud Sync Logic (Background Event)
    // බිල වැදුණු භාණ්ඩ වෙබ් එකටත් සින්ක් කර ඇති ඒවා නම්, සැනිටි එකේ ස්ටොක් එකත් අඩු කරනවා
    for (const item of itemList) {
      const dbVariant = await db.productVariant.findUnique({
        where: { sku: String(item.sku) },
        include: { product: true }
      });

      // භාණ්ඩය වෙබ් එකට සින්ක් කරලා තියෙනවා නම් විතරක් සැනිටි එක අප්ඩේට් කරනවා
      if (dbVariant?.product.isSyncedToWeb) {
        const productId = dbVariant.productId; // මතකද, අපි PostgreSQL ID එකමයි සැනිටි ID එකට දුන්නේ

        try {
          // සැනිටි එකේ අදාළ Product එක කියවා ගැනීම
          const sanityProduct = await sanityClient.getDocument(productId);
          
          if (sanityProduct && Array.isArray(sanityProduct.stock)) {
            // සැනිටි ස්ටොක් එක ඇතුළේ අපේ SKU එක තියෙන තැන සොයා නව ප්‍රමාණය සකස් කිරීම
            const updatedStock = sanityProduct.stock.map((v: any) => {
              if (v.sku === item.sku) {
                return { ...v, quantity: dbVariant.quantity }; // ලෝකල් එකේ ඉතිරි වුණු අලුත්ම quantity එක කෙලින්ම දානවා
              }
              return v;
            });

            // සැනිටි ඩොකියුමන්ට් එක පෑච් (Patch) කිරීම
            await sanityClient
              .patch(productId)
              .set({ stock: updatedStock })
              .commit();
            
            console.log(`Sanity stock updated for SKU: ${item.sku}`);
          }
        } catch (sanityErr) {
          console.error(`Sanity sync failed for SKU: ${item.sku}`, sanityErr);
          // POS බිලට බාධාවක් නොවීමට මෙතනදී error එකක් throw කරන්නේ නැත
        }
      }
    }

    return NextResponse.json({ success: true, data: currentSale }, { status: 201 });

  } catch (error: any) {
    console.error('POS Checkout Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}