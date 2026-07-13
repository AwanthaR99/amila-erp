// src/app/admin/products/new/page.tsx
'use client';

import React, { useState } from 'react';
import { ProductFormInput, VariantInput } from '@/types/erp';

export default function NewProductPage() {
  const [formData, setFormData] = useState<ProductFormInput>({
    title: '',
    basePrice: 0,
    costPrice: 0,
    isSyncedToWeb: false,
    variants: [{ sku: '', size: 'Free Size', color: 'Universal', quantity: 0 }],
    description: '',
    mainCategoryId: '',
    subCategory: 't-shirt',
    occasion: 'casual'
  });

  // Variant එකක් අලුතින් එකතු කිරීම
  const addVariant = () => {
    setFormData({
      ...formData,
      variants: [...formData.variants, { sku: '', size: '', color: '', quantity: 0 }]
    });
  };

  // Variant එකක අගයන් වෙනස් කිරීම
  const handleVariantChange = (index: number, field: keyof VariantInput, value: any) => {
    const updatedVariants = [...formData.variants];
    updatedVariants[index] = { ...updatedVariants[index], [field]: value };
    setFormData({ ...formData, variants: updatedVariants });
  };

 const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const result = await response.json();
      
      if (result.success) {
        alert('භාණ්ඩය සාර්ථකව සුරැකිණි! (Product Saved Successfully)');
        // ෆෝම් එක reset කිරීම හෝ වෙනත් පිටුවකට රීඩිරෙක්ට් කිරීම
      } else {
        alert('දෝෂයක් සිදු වුණා: ' + result.error);
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('කනෙක්ෂන් දෝෂයක්!');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-md rounded-lg mt-10">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">නව භාණ්ඩයක් ඇතුළත් කිරීම (Add Product)</h1>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core ERP Fields */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-750">භාණ්ඩයේ නම (Title)</label>
            <input 
              type="text" 
              required
              className="mt-1 w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 text-black"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-750">විකුණුම් මිල (Selling Price - LKR)</label>
            <input 
              type="number" 
              required
              className="mt-1 w-full p-2 border border-gray-300 rounded-md text-black"
              value={formData.basePrice || ''}
              onChange={(e) => setFormData({ ...formData, basePrice: parseFloat(e.target.value) })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-750">ගැණුම් මිල (Cost Price - LKR)</label>
            <input 
              type="number" 
              required
              className="mt-1 w-full p-2 border border-gray-300 rounded-md text-black"
              value={formData.costPrice || ''}
              onChange={(e) => setFormData({ ...formData, costPrice: parseFloat(e.target.value) })}
            />
          </div>
        </div>

        {/* Dynamic Variants Stock Section */}
        <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
          <h3 className="text-md font-semibold mb-3 text-gray-700">තොග විස්තර සහ ප්‍රමාණ (Variants & Shared Stock)</h3>
          {formData.variants.map((variant, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-2 items-end">
              <div>
                <label className="text-xs text-gray-600">Barcode / SKU</label>
                <input 
                  type="text" 
                  required
                  placeholder="ഉദാ: AMILA-TSH-BLK-M"
                  className="w-full p-2 border border-gray-300 rounded-md text-black text-sm"
                  value={variant.sku}
                  onChange={(e) => handleVariantChange(index, 'sku', e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-gray-600">පාට (Color)</label>
                <input 
                  type="text" 
                  required
                  className="w-full p-2 border border-gray-300 rounded-md text-black text-sm"
                  value={variant.color}
                  onChange={(e) => handleVariantChange(index, 'color', e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-gray-600">ප්‍රමාණය (Size)</label>
                <input 
                  type="text" 
                  required
                  className="w-full p-2 border border-gray-300 rounded-md text-black text-sm"
                  value={variant.size}
                  onChange={(e) => handleVariantChange(index, 'size', e.target.value)}
                />
              </div>
              <div>
                <label className="text-xs text-gray-600">පොදු තොගය (Shared Qty)</label>
                <input 
                  type="number" 
                  required
                  className="w-full p-2 border border-gray-300 rounded-md text-black text-sm"
                  value={variant.quantity || 0}
                  onChange={(e) => handleVariantChange(index, 'quantity', parseInt(e.target.value))}
                />
              </div>
            </div>
          ))}
          <button 
            type="button" 
            onClick={addVariant}
            className="mt-2 text-sm text-blue-600 hover:underline font-medium"
          >
            + තවත් Variant එකක් එකතු කරන්න
          </button>
        </div>

        {/* 🌟 Publish to Web Toggle Switch */}
        <div className="flex items-center space-x-3 bg-blue-55 p-3 rounded-md">
          <input 
            type="checkbox" 
            id="isSyncedToWeb"
            className="w-5 h-5 cursor-pointer accent-blue-600"
            checked={formData.isSyncedToWeb}
            onChange={(e) => setFormData({ ...formData, isSyncedToWeb: e.target.checked })}
          />
          <label htmlFor="isSyncedToWeb" className="text-sm font-semibold text-blue-900 cursor-pointer">
            වෙබ් අඩවියේ ප්‍රදර්ශනය කරන්නද? (Publish to E-commerce Website)
          </label>
        </div>

        {/* Conditional Web CMS Fields (Toggle එක ON නම් පමණක් පෙන්වයි) */}
        {formData.isSyncedToWeb && (
          <div className="p-4 bg-orange-50 border border-orange-200 rounded-md space-y-4 transition-all duration-300">
            <h3 className="text-md font-bold text-orange-800">E-commerce වෙබ් අඩවියට අවශ්‍ය අමතර විස්තර</h3>
            
            <div>
              <label className="block text-sm font-medium text-gray-700">වෙබ් විස්තරය (Web Description)</label>
              <textarea 
                className="mt-1 w-full p-2 border border-gray-300 rounded-md text-black"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-750">Sub Category</label>
                <select 
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md text-black"
                  value={formData.subCategory}
                  onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                >
                  <option value="t-shirt">T-Shirt</option>
                  <option value="shirt">Shirt</option>
                  <option value="trouser">Trouser</option>
                  <option value="frock">Frock/Dress</option>
                  {/* අනෙක් sub-categories ද මෙතනට දැමිය හැක */}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-750">Occasion</label>
                <select 
                  className="mt-1 w-full p-2 border border-gray-300 rounded-md text-black"
                  value={formData.occasion}
                  onChange={(e) => setFormData({ ...formData, occasion: e.target.value })}
                >
                  <option value="casual">Casual Wear</option>
                  <option value="office">Office Wear</option>
                  <option value="party">Party / Formal</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-750">භාණ්ඩයේ පින්තූර (Product Images)</label>
              <input 
                type="file" 
                multiple 
                accept="image/*"
                className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-orange-100 file:text-orange-700 hover:file:bg-orange-200"
                onChange={(e) => {
                  if (e.target.files) {
                    setFormData({ ...formData, images: Array.from(e.target.files) });
                  }
                }}
              />
            </div>
          </div>
        )}

        <button 
          type="submit"
          className="w-full bg-green-600 text-white p-3 rounded-md font-bold text-lg hover:bg-green-700 transition"
        >
          භාණ්ඩය සුරකින්න (Save Product)
        </button>
      </form>
    </div>
  );
}