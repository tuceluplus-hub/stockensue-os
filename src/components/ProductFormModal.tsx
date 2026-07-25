import React, { useState, useEffect } from 'react';
import { Product, CategoryItem } from '../types';
import { X, Camera, RefreshCw, Save, Sparkles, Image as ImageIcon, Tag } from 'lucide-react';
import { generateRandomBarcode } from '../utils/formatters';

interface ProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveProduct: (product: Partial<Product>) => void;
  initialProduct?: Product | null;
  onScanBarcodeForForm: () => void;
  scannedBarcode?: string | null;
  categoriesList: CategoryItem[];
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  isOpen,
  onClose,
  onSaveProduct,
  initialProduct,
  onScanBarcodeForForm,
  scannedBarcode,
  categoriesList,
}) => {
  const defaultCategory = categoriesList[0]?.name || 'JUGUETES';

  const [formData, setFormData] = useState<Partial<Product>>({
    name: '',
    description: '',
    barcode: '',
    price: 0,
    stock: 0,
    minStock: 5,
    category: defaultCategory,
    subcategory: '',
    imageUrl: '',
  });

  useEffect(() => {
    if (initialProduct) {
      setFormData(initialProduct);
    } else {
      const firstCat = categoriesList[0]?.name || 'JUGUETES';
      const firstSub = categoriesList[0]?.subcategories[0] || '';
      setFormData({
        name: '',
        description: '',
        barcode: generateRandomBarcode(),
        price: 0,
        stock: 0,
        minStock: 5,
        category: firstCat,
        subcategory: firstSub,
        imageUrl: '',
      });
    }
  }, [initialProduct, isOpen, categoriesList]);

  useEffect(() => {
    if (scannedBarcode && isOpen) {
      setFormData((prev) => ({ ...prev, barcode: scannedBarcode }));
    }
  }, [scannedBarcode, isOpen]);

  const selectedCatObj = categoriesList.find((c) => c.name === formData.category);
  const availableSubcategories = selectedCatObj?.subcategories || [];

  const handleCategoryChange = (catName: string) => {
    const catObj = categoriesList.find((c) => c.name === catName);
    const firstSub = catObj?.subcategories[0] || '';
    setFormData((prev) => ({
      ...prev,
      category: catName,
      subcategory: firstSub,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim() || !formData.barcode?.trim()) {
      alert('Por favor completa el nombre y código de barras del producto.');
      return;
    }
    onSaveProduct(formData);
    onClose();
  };

  const handleGenerateBarcode = () => {
    setFormData((prev) => ({ ...prev, barcode: generateRandomBarcode() }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
              <Tag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {initialProduct?.id ? 'Editar Producto' : 'Cargar Nuevo Producto'}
              </h3>
              <p className="text-xs text-slate-400">Completa los datos del producto para la tienda Ensueños</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* Name */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Nombre del Producto *
            </label>
            <input
              type="text"
              required
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Ej. Auto R/C a Control Remoto Todo Terreno"
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          {/* Category & Subcategory */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Categoría Principal *</label>
              <select
                value={formData.category || defaultCategory}
                onChange={(e) => handleCategoryChange(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 text-slate-200 font-bold rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-indigo-500 outline-none uppercase"
              >
                {categoriesList.map((cat) => (
                  <option key={cat.id} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Subcategoría</label>
              <select
                value={formData.subcategory || ''}
                onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                className="w-full bg-slate-950 border border-slate-800 text-indigo-300 font-semibold rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-indigo-500 outline-none uppercase"
              >
                <option value="">-- Sin subcategoría --</option>
                {availableSubcategories.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Barcode Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Código de Barras *
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={formData.barcode || ''}
                onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                placeholder="7791234567890"
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono focus:ring-2 focus:ring-indigo-500 outline-none"
              />
              <button
                type="button"
                onClick={onScanBarcodeForForm}
                className="p-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs flex items-center justify-center shrink-0"
                title="Escanear código con cámara"
              >
                <Camera className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleGenerateBarcode}
                className="p-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs flex items-center justify-center shrink-0"
                title="Generar código automático"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Price & Stock & Min Stock */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Precio ($ ARS)</label>
              <input
                type="number"
                min="0"
                step="100"
                value={formData.price ?? 0}
                onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold text-emerald-400 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Cantidad Inicial (Stock)</label>
              <input
                type="number"
                min="0"
                value={formData.stock ?? 0}
                onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Mínimo para Alerta</label>
              <input
                type="number"
                min="1"
                value={formData.minStock ?? 5}
                onChange={(e) => setFormData({ ...formData, minStock: Number(e.target.value) })}
                className="w-full bg-slate-950 border border-slate-800 text-amber-300 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Descripción</label>
            <textarea
              rows={2}
              value={formData.description || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detalles del producto, dimensiones, especificaciones..."
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl p-3 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">URL de la Imagen (Opcional)</label>
            <input
              type="url"
              value={formData.imageUrl || ''}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              placeholder="https://..."
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          {/* Image Preview */}
          {formData.imageUrl && (
            <div className="w-24 h-24 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden relative">
              <img src={formData.imageUrl} alt="Vista previa" className="w-full h-full object-cover" />
            </div>
          )}

          {/* Submit Buttons */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>Guardar Producto</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

