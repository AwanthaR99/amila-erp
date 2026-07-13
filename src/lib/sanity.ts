// src/lib/sanity.ts
import { createClient } from '@sanity/client';

export const sanityClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || 'production',
  useCdn: false, // ඩේටා write කරන නිසා සහ real-time ඕන නිසා CDN false කරන්න
  apiVersion: '2026-07-13', // අද දිනය හෝ ස්ථාවර api version එකක්
  token: process.env.SANITY_API_WRITE_TOKEN, // Write permission තියෙන token එක
});