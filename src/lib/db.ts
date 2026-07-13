// src/lib/db.ts
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// 1. ඩේටාබේස් එක කෙලින්ම ඉන්ස්ටන්ස් කරන්නේ නැතුව වෙනම ෆන්ක්ෂන් එකක් ඇතුළට දානවා
const getClient = (): PrismaClient => {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient();
  }
  return globalForPrisma.prisma;
};

// 2. JavaScript Proxy එකක් හරහා 'db' එක එක්ස්පෝර්ට් කරනවා (ලෝකල් එකේ රතු ඉරි සදහටම ඉවරයි!)
// මේකෙන් වෙන්නේ බිල්ඩ් වෙද්දී කෝඩ් එක ක්‍රෑෂ් නොවී බේරී, ලයිව් රන් ටයිම් එකේදී විතරක් ඔටෝමැටිකලි වැඩ කිරීමයි.
export const db = new Proxy({} as any, {
  get(_, prop) {
    const client = getClient() as any;
    const value = client[prop];
    if (typeof value === 'function') {
      return value.bind(client); // $transaction වගේ මෙතඩ්ස් වල context එක බේරාගැනීමට
    }
    return value;
  },
}) as PrismaClient;