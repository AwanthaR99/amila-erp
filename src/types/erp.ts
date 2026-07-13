// src/types/erp.ts

export interface VariantInput {
  sku: string;
  size: string;
  color: string;
  quantity: number; // Shared Quantity එක
}

export interface ProductFormInput {
  title: string;
  basePrice: number;
  costPrice: number;
  isSyncedToWeb: boolean; // "Publish to Web?" Toggle එක
  variants: VariantInput[];
  
  // Conditional fields (වෙබ් එක ON කළොත් පමණක් අත්‍යවශ්‍ය වේ)
  description?: string;
  mainCategoryId?: string; // Sanity Category Reference ID
  subCategory?: string;     // Sanity subCategory string value
  occasion?: string;        // Sanity occasion string value
  images?: File[];          // local එකෙන් upload කරන high-res images
}