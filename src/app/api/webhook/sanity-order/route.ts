// src/app/api/webhooks/sanity-order/route.ts
import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // සැනිටි වෙබ්හුක් එකෙන් එන මුළු ඕඩර් එකේ items ලැයිස්තුව
    const { items, orderId } = body;

    if (!items || !Array.isArray(items)) {
      return NextResponse.json({ success: false, error: 'Items array එක සොයාගත නොහැක!' }, { status: 400 });
    }

    console.log(`[Web Order Received] Processing Order ID: ${orderId}`);

    // Database Transaction එකක් හරහා ඕඩර් එකේ තියෙන හැම Item එකකම ස්ටොක් එක ලෝකල් ඩේටාබේස් එකෙන් අඩු කිරීම
    await db.$transaction(async (tx: any) => {
      for (const item of items) {
        if (!item.sku || !item.quantity) continue;

        // ලෝකල් ඩේටාබේස් එකේ SKU එක තියෙනවාදැයි බැලීම
        const dbVariant = await tx.productVariant.findUnique({
          where: { sku: String(item.sku) },
        });

        if (!dbVariant) {
          console.warn(`[Sync Warning] Web order SKU ${item.sku} ERP එකේ නැත!`);
          continue; // ERP එකේ නැත්නම් ඊළඟ item එකට යනවා
        }

        // Shared Stock එක අඩු කිරීම
        await tx.productVariant.update({
          where: { sku: String(item.sku) },
          data: {
            quantity: {
              decrement: parseInt(item.quantity, 10),
            },
          },
        });

        console.log(`[Stock Decremented] SKU: ${item.sku} | Qty Sold: ${item.quantity}`);
      }
    });

    return NextResponse.json({ success: true, message: 'වෙබ් ඕඩර් ස්ටොක් එක සාර්ථකව ERP එකට සින්ක් වුණා!' }, { status: 200 });

  } catch (error: any) {
    console.error('Sanity Webhook Transaction Error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}