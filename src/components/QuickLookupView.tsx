import React, { useState } from 'react';
import { Product, AppUser } from '../types';
import { Search, Camera, Plus, Minus, AlertTriangle, CheckCircle, PackageX, Sparkles, Tag, Edit3, Trash2, ShoppingCart, Check } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatters';
import { BarcodeRender } from './BarcodeRender';

interface QuickLookupViewProps {
  products: Product[];
  onOpenScanner: () => void;
  onUpdateStock: (productId: string, newStock: number, type: 'ingreso' | 'venta' | 'ajuste', amount: number) => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  scannedBarcode: string | null;
  onClearScannedBarcode: () => void;
  currentUser?: AppUser | null;
}

export const QuickLookupView: React.FC<QuickLookupViewProps> = ({
  products,
  onOpenScanner,
  onUpdateStock,
  onEditProduct,
  onDeleteProduct,
  scannedBarcode,
  onClearScannedBarcode,
  currentUser,
}) => {
  const [searchTerm, setSearchTerm] = useState(scannedBarcode || '');
  const [saleSuccessMsg, setSaleSuccessMsg] = useState<string | null>(null);
  const [saleQuantity, setSaleQuantity] = useState<number>(1);

  const isAdmin = currentUser?.role === 'admin';

  // Sync if scannedBarcode changes externally from camera scan
  React.useEffect(() => {
    if (scannedBarcode) {
      setSearchTerm(scannedBarcode);
      setSaleSuccessMsg(null);
    }
  }, [scannedBarcode]);

  const cleanQuery = searchTerm.trim().toLowerCase();

  // Search by exact barcode first, or name/description substring
  const exactMatch = products.find(p => p.barcode === cleanQuery);
  const matchedProducts = exactMatch 
    ? [exactMatch]
    : products.filter(p => 
        p.name.toLowerCase().includes(cleanQuery) ||
        p.barcode.toLowerCase().includes(cleanQuery) ||
        p.category.toLowerCase().includes(cleanQuery) ||
        p.description.toLowerCase().includes(cleanQuery)
      );

  const selectedProduct = matchedProducts.length === 1 ? matchedProducts[0] : exactMatch;

  const handleInformSale = (product: Product, qty: number) => {
    if (product.stock <= 0) return;
    const amount = Math.min(product.stock, Math.max(1, qty));
    const newStock = Math.max(0, product.stock - amount);
    onUpdateStock(product.id, newStock, 'venta', amount);

    setSaleSuccessMsg(`¡Venta registrada! Se vendió ${amount} un. de "${product.name}". Nuevo stock: ${newStock}`);
    setTimeout(() => setSaleSuccessMsg(null), 5000);
  };

  const handleStockAction = (product: Product, delta: number, type: 'ingreso' | 'venta' | 'ajuste') => {
    const amount = Math.abs(delta);
    const newStock = Math.max(0, product.stock + delta);
    onUpdateStock(product.id, newStock, type, amount);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Banner / Search Hero */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-7 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
              <Search className="w-5 h-5 text-indigo-400" />
              Consulta de Precios y Stock
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Escanea el código de barras con la cámara de tu celular/computadora o busca por nombre
            </p>
          </div>

          <button
            onClick={onOpenScanner}
            className="px-4 py-3 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/25 transition-all active:scale-95"
          >
            <Camera className="w-4 h-4 text-white animate-pulse" />
            <span>Escáner de Cámara Activo</span>
          </button>
        </div>

        {/* Input Field */}
        <div className="relative">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setSaleSuccessMsg(null);
            }}
            placeholder="Escribe el nombre o código de barras (ej. 7791234567890)..."
            className="w-full bg-slate-950 border border-slate-800 text-white rounded-2xl pl-12 pr-28 py-3.5 text-sm sm:text-base focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none font-medium placeholder-slate-500"
          />
          {searchTerm && (
            <button
              onClick={() => {
                setSearchTerm('');
                onClearScannedBarcode();
                setSaleSuccessMsg(null);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs transition-colors"
            >
              Limpiar
            </button>
          )}
        </div>
      </div>

      {/* SALE SUCCESS BANNER */}
      {saleSuccessMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 text-emerald-300 text-xs sm:text-sm font-semibold flex items-center gap-3 shadow-lg animate-in fade-in duration-200">
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Check className="w-5 h-5" />
          </div>
          <span className="flex-1">{saleSuccessMsg}</span>
        </div>
      )}

      {/* RESULT VIEW */}
      {selectedProduct ? (
        <div className="bg-slate-900 border border-indigo-500/30 rounded-2xl p-6 shadow-2xl space-y-6 relative overflow-hidden animate-in fade-in duration-200">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none" />

          <div className="flex flex-col md:flex-row gap-6">
            {/* Product Image */}
            <div className="w-full md:w-56 shrink-0 h-56 rounded-xl bg-slate-950 border border-slate-800 overflow-hidden relative flex items-center justify-center">
              {selectedProduct.imageUrl ? (
                <img
                  src={selectedProduct.imageUrl}
                  alt={selectedProduct.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-slate-600 text-xs text-center p-4">Sin imagen disponible</div>
              )}
              <span className="absolute top-2 left-2 px-2.5 py-1 rounded-md bg-slate-900/90 backdrop-blur-md text-slate-300 text-[11px] font-medium border border-slate-700/60 uppercase font-bold">
                {selectedProduct.category}
              </span>
            </div>

            {/* Product Info */}
            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2 py-0.5 rounded text-[10px] bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-bold uppercase">
                      {selectedProduct.category}
                    </span>
                    {selectedProduct.subcategory && (
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800 text-slate-300 font-medium uppercase">
                        {selectedProduct.subcategory}
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-white leading-snug">{selectedProduct.name}</h3>
                  <p className="text-xs text-slate-400 mt-1">{selectedProduct.description}</p>
                </div>

                {isAdmin && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onEditProduct(selectedProduct)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                      title="Editar producto"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`¿Seguro que deseas eliminar ${selectedProduct.name}?`)) {
                          onDeleteProduct(selectedProduct.id);
                          setSearchTerm('');
                        }
                      }}
                      className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                      title="Eliminar producto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* PRICE AND STOCK BADGES */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-xs font-medium text-slate-400 block mb-1">Precio al Público</span>
                  <span className="text-2xl sm:text-3xl font-extrabold text-emerald-400">
                    {formatCurrency(selectedProduct.price)}
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col justify-between">
                  <span className="text-xs font-medium text-slate-400 block mb-1">Cantidad Disponible (Stock)</span>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-white">
                      {selectedProduct.stock} <span className="text-xs text-slate-400 font-normal">unidades</span>
                    </span>

                    {selectedProduct.stock <= 0 ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20">
                        <PackageX className="w-3.5 h-3.5" />
                        Agotado
                      </span>
                    ) : selectedProduct.stock <= selectedProduct.minStock ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Stock Bajo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <CheckCircle className="w-3.5 h-3.5" />
                        Disponible
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* SALE REPORTING SECTION (Accessible for Personal & Admin) */}
              <div className="pt-2 border-t border-slate-800">
                <div className="bg-slate-950/90 p-4 rounded-2xl border border-indigo-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <ShoppingCart className="w-4 h-4 text-emerald-400" />
                      Informar Venta de Producto:
                    </span>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Descuenta unidades del stock tras la venta en mostrador
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl px-2 py-1">
                      <button
                        type="button"
                        onClick={() => setSaleQuantity((q) => Math.max(1, q - 1))}
                        className="p-1 text-slate-400 hover:text-white"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 font-bold text-white text-xs">{saleQuantity}</span>
                      <button
                        type="button"
                        onClick={() => setSaleQuantity((q) => q + 1)}
                        className="p-1 text-slate-400 hover:text-white"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleInformSale(selectedProduct, saleQuantity)}
                      disabled={selectedProduct.stock <= 0}
                      className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all shadow-md active:scale-95"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>Registrar Venta</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* ADMIN QUICK ADJUSTMENT CONTROLS */}
              {isAdmin && (
                <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 text-xs text-slate-400">
                  <span className="font-semibold text-slate-300">Ajuste Manual Rápido (Admin):</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStockAction(selectedProduct, -1, 'venta')}
                      disabled={selectedProduct.stock <= 0}
                      className="px-2.5 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-300 disabled:opacity-40 rounded-lg font-semibold flex items-center gap-1"
                    >
                      <Minus className="w-3 h-3" />
                      -1 Venta
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStockAction(selectedProduct, +1, 'ingreso')}
                      className="px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 rounded-lg font-semibold flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      +1 Ingreso
                    </button>
                  </div>
                </div>
              )}

              {/* Barcode Render */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
                <div>
                  <span className="block text-[11px] text-slate-500">Código de Barras:</span>
                  <span className="font-mono text-sm font-semibold text-slate-200">{selectedProduct.barcode}</span>
                </div>
                <BarcodeRender value={selectedProduct.barcode} height={40} width={1.5} fontSize={12} />
              </div>
            </div>
          </div>
        </div>
      ) : cleanQuery && matchedProducts.length > 0 ? (
        /* Multiple matches */
        <div className="space-y-3">
          <div className="text-xs text-slate-400 px-1">
            Se encontraron <strong className="text-white">{matchedProducts.length}</strong> productos coincidentes:
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {matchedProducts.map((product) => (
              <div
                key={product.id}
                onClick={() => setSearchTerm(product.barcode)}
                className="bg-slate-900 hover:bg-slate-800/80 border border-slate-800 p-4 rounded-xl cursor-pointer transition-all flex items-center gap-4 group"
              >
                <div className="w-16 h-16 rounded-lg bg-slate-950 border border-slate-800 overflow-hidden shrink-0">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-600">Sin foto</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-white truncate group-hover:text-indigo-400 transition-colors">
                    {product.name}
                  </h4>
                  <div className="text-xs text-slate-400 mt-0.5 font-mono">Cód: {product.barcode}</div>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-sm font-bold text-emerald-400">{formatCurrency(product.price)}</span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-md ${
                      product.stock <= 0 ? 'bg-red-500/20 text-red-300' : 'bg-slate-800 text-slate-300'
                    }`}>
                      Stock: {product.stock}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : cleanQuery ? (
        /* No products found */
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
          <PackageX className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-semibold text-white">No se encontró ningún producto</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            No existe ningún artículo registrado con el código o nombre <code className="text-indigo-400 font-mono">{cleanQuery}</code>.
          </p>
          <div className="pt-2">
            <button
              onClick={() => {
                // Pre-fill barcode on Add Product
                onEditProduct({
                  id: '',
                  name: '',
                  description: '',
                  barcode: cleanQuery,
                  price: 0,
                  stock: 0,
                  minStock: 5,
                  category: 'Sábanas y Blanquería',
                  createdAt: new Date().toISOString(),
                  updatedAt: new Date().toISOString(),
                });
              }}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-colors"
            >
              Registrar Nuevo Producto con este Código
            </button>
          </div>
        </div>
      ) : (
        /* DEFAULT EMPTY STATE / QUICK PRODUCTS GRID */
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span className="font-semibold text-slate-300">Catálogo de acceso rápido:</span>
            <span>Hacé click en cualquier producto para consultar</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {products.slice(0, 6).map((product) => (
              <div
                key={product.id}
                onClick={() => setSearchTerm(product.barcode)}
                className="bg-slate-900 border border-slate-800/80 hover:border-slate-700 p-3.5 rounded-xl cursor-pointer transition-all hover:translate-y-[-2px] flex items-center gap-3"
              >
                <div className="w-14 h-14 rounded-lg bg-slate-950 overflow-hidden shrink-0 border border-slate-800">
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-600">Foto</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-semibold text-white truncate">{product.name}</h4>
                  <p className="text-[11px] text-slate-400 font-mono truncate">{product.barcode}</p>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-bold text-emerald-400">{formatCurrency(product.price)}</span>
                    <span className="text-[10px] text-slate-400">Stock: {product.stock}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
