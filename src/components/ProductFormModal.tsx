import React, { useState, useEffect, useRef } from 'react';
import { Product, CategoryItem } from '../types';
import {
  X,
  Camera,
  RefreshCw,
  Save,
  Image as ImageIcon,
  Tag,
  Upload,
  Trash2,
  Link as LinkIcon,
  Check,
  AlertCircle
} from 'lucide-react';
import { generateRandomBarcode, formatPriceInput, parsePriceInput } from '../utils/formatters';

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

  const [priceInputStr, setPriceInputStr] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlInputTemp, setUrlInputTemp] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialProduct) {
      setFormData(initialProduct);
      setPriceInputStr(initialProduct.price ? formatPriceInput(initialProduct.price) : '');
      setUrlInputTemp(initialProduct.imageUrl || '');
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
      setPriceInputStr('');
      setUrlInputTemp('');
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

  const handleGenerateBarcode = () => {
    setFormData((prev) => ({ ...prev, barcode: generateRandomBarcode() }));
  };

  // Process File and convert to Base64 (Compressed canvas)
  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona un archivo de imagen válido (JPG, PNG, WEBP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const rawDataUrl = e.target?.result as string;
      if (!rawDataUrl) return;

      const img = new Image();
      img.onload = () => {
        const maxDim = 800;
        let width = img.width;
        let height = img.height;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          setFormData((prev) => ({ ...prev, imageUrl: compressed }));
        } else {
          setFormData((prev) => ({ ...prev, imageUrl: rawDataUrl }));
        }
      };

      img.onerror = () => {
        setFormData((prev) => ({ ...prev, imageUrl: rawDataUrl }));
      };

      img.src = rawDataUrl;
    };

    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
    // reset input
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleRemoveImage = () => {
    setFormData((prev) => ({ ...prev, imageUrl: '' }));
    setUrlInputTemp('');
  };

  const handleApplyUrl = () => {
    if (urlInputTemp.trim()) {
      setFormData((prev) => ({ ...prev, imageUrl: urlInputTemp.trim() }));
      setShowUrlInput(false);
    }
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
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xs">$</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={priceInputStr}
                  onChange={(e) => {
                    const formatted = formatPriceInput(e.target.value);
                    setPriceInputStr(formatted);
                    setFormData({ ...formData, price: parsePriceInput(formatted) });
                  }}
                  placeholder="0"
                  className="w-full bg-slate-950 border border-slate-800 text-emerald-400 font-bold rounded-xl pl-7 pr-3.5 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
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

          {/* Hidden File Inputs for Photo Upload & Camera Capture */}
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <input
            type="file"
            ref={cameraInputRef}
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            className="hidden"
          />

          {/* SECTION: Product Photo Upload / Cargar Foto del Producto */}
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-bold text-slate-200">Foto del Producto</span>
              </div>
              {formData.imageUrl && (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 font-medium transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Eliminar Foto</span>
                </button>
              )}
            </div>

            {/* If Image Exists: Show Preview */}
            {formData.imageUrl ? (
              <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-900 border border-slate-800 rounded-xl p-3">
                <div className="w-28 h-28 shrink-0 rounded-lg bg-slate-950 border border-slate-800 overflow-hidden relative group flex items-center justify-center">
                  <img
                    src={formData.imageUrl}
                    alt="Foto del producto"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Fallback if image fails to load
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                  <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="p-1.5 bg-indigo-600 text-white rounded-lg text-xs"
                      title="Cambiar Foto"
                    >
                      <Upload className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 space-y-2 text-center sm:text-left w-full">
                  <p className="text-xs font-semibold text-emerald-400 flex items-center justify-center sm:justify-start gap-1">
                    <Check className="w-3.5 h-3.5" />
                    Imagen cargada correctamente
                  </p>
                  <p className="text-[11px] text-slate-400 line-clamp-2">
                    {formData.imageUrl.startsWith('data:')
                      ? 'Imagen subida desde archivo local'
                      : formData.imageUrl}
                  </p>

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Cambiar Imagen</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Tomar Otra Foto</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* If No Image: Show Upload Dropzone & Actions */
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-5 text-center transition-all ${
                  isDragging
                    ? 'border-indigo-500 bg-indigo-950/20'
                    : 'border-slate-800 hover:border-slate-700 bg-slate-900/50'
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-slate-800/80 text-indigo-400 flex items-center justify-center mx-auto mb-2">
                  <Upload className="w-5 h-5" />
                </div>

                <p className="text-xs font-semibold text-slate-200 mb-1">
                  Arrastra y suelta la imagen aquí
                </p>
                <p className="text-[11px] text-slate-400 mb-3">
                  Soporta formatos JPG, PNG, WEBP (se comprime automáticamente)
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-indigo-600/20 transition-all"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Subir desde Dispositivo</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Tomar Foto con Cámara</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowUrlInput(!showUrlInput)}
                    className="px-3.5 py-2 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors"
                  >
                    <LinkIcon className="w-3.5 h-3.5" />
                    <span>Usar Enlace URL</span>
                  </button>
                </div>

                {/* Collapsible URL Input */}
                {showUrlInput && (
                  <div className="mt-3.5 pt-3 border-t border-slate-800/80 flex items-center gap-2 max-w-md mx-auto">
                    <input
                      type="url"
                      value={urlInputTemp}
                      onChange={(e) => setUrlInputTemp(e.target.value)}
                      placeholder="Pegar URL de la imagen (https://...)"
                      className="flex-1 bg-slate-950 border border-slate-800 text-white rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleApplyUrl}
                      className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold"
                    >
                      Aplicar
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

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
