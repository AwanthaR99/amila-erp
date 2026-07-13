import { defineConfig } from '@prisma/config';
import * as dotenv from 'dotenv';

// .env ෆයිල් එක බලෙන්ම ලෝඩ් කරවනවා
dotenv.config();

export default defineConfig({
  schema: './prisma/schema.prisma',
  datasource: {
    url: process.env.DATABASE_URL,
  },
});