import React, { useState } from 'react';
import { Product, CategoryItem } from '../types';
import { Search, Filter, AlertTriangle, Plus, Minus, Edit3, Trash2, Printer, ArrowUpDown, Tag, Image as ImageIcon } from 'lucide-react';
import { formatCurrency, formatDate } from '../utils/formatters';
import { BarcodeRender } from './BarcodeRender';

interface InventoryTableProps {
  products: Product[];
  onUpdateStock: (productId: string, newStock: number, type: 'ingreso' | 'venta' | 'ajuste', amount: number) => void;
  onEditProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onAddNewProduct: () => void;
  categoriesList: CategoryItem[];
}

export const InventoryTable: React.FC<InventoryTableProps> = ({
  products,
  onUpdateStock,
  onEditProduct,
  onDeleteProduct,
  onAddNewProduct,
  categoriesList,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [onlyLowStock, setOnlyLowStock] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'price-asc' | 'price-desc' | 'stock-asc' | 'stock-desc'>('name');
  const [selectedBarcodeToPrint, setSelectedBarcodeToPrint] = useState<Product | null>(null);

  // Filtering
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.barcode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.subcategory && p.subcategory.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesLowStock = !onlyLowStock || p.stock <= p.minStock;

    return matchesSearch && matchesCategory && matchesLowStock;
  });

  // Sorting
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'stock-asc') return a.stock - b.stock;
    if (sortBy === 'stock-desc') return b.stock - a.stock;
    return 0;
  });

  return (
    <div className="space-y-5">
      {/* Search and Filters Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por producto, código, categoría o subcategoría..."
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Category Dropdown */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-slate-200 text-xs font-semibold uppercase rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">Todas las Categorías</option>
              {categoriesList.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>

            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-xl px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="name">Ordenar por Nombre</option>
              <option value="price-desc">Precio (Mayor a Menor)</option>
              <option value="price-asc">Precio (Menor a Mayor)</option>
              <option value="stock-asc">Stock (Menor a Mayor)</option>
              <option value="stock-desc">Stock (Mayor a Menor)</option>
            </select>

            {/* Low Stock Toggle */}
            <button
              onClick={() => setOnlyLowStock(!onlyLowStock)}
              className={`px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
                onlyLowStock
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Solo Bajo Stock</span>
            </button>

            {/* Add New Button */}
            <button
              onClick={onAddNewProduct}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-sm transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Producto</span>
            </button>
          </div>
        </div>
      </div>

      {/* RESULTS LIST / TABLE */}
      {sortedProducts.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
          No se encontraron productos con los filtros seleccionados.
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className="hidden md:block bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3.5 px-4">Producto</th>
                    <th className="py-3.5 px-4">Código de Barras</th>
                    <th className="py-3.5 px-4">Categoría / Subcat</th>
                    <th className="py-3.5 px-4">Precio</th>
                    <th className="py-3.5 px-4 text-center">Stock</th>
                    <th className="py-3.5 px-4 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {sortedProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
                            {p.imageUrl ? (
                              <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                            ) : (
                              <ImageIcon className="w-4 h-4 text-slate-600" />
                            )}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-100">{p.name}</div>
                            <div className="text-[11px] text-slate-400 line-clamp-1">{p.description}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono text-slate-300">
                        {p.barcode}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex flex-col gap-1 items-start">
                          <span className="px-2.5 py-0.5 rounded-md bg-slate-950 text-indigo-300 text-[11px] font-bold uppercase border border-slate-800">
                            {p.category}
                          </span>
                          {p.subcategory && (
                            <span className="px-2 py-0.5 rounded text-[10px] bg-slate-800/80 text-slate-300 font-medium uppercase">
                              {p.subcategory}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 font-bold text-emerald-400">
                        {formatCurrency(p.price)}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => onUpdateStock(p.id, Math.max(0, p.stock - 1), 'venta', 1)}
                            disabled={p.stock <= 0}
                            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-30"
                            title="Restar 1"
                          >
                            <Minus className="w-3 h-3" />
                          </button>

                          <span className={`px-2 py-0.5 rounded text-xs font-bold min-w-[28px] text-center ${
                            p.stock <= 0
                              ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                              : p.stock <= p.minStock
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-slate-950 text-white border border-slate-800'
                          }`}>
                            {p.stock}
                          </span>

                          <button
                            onClick={() => onUpdateStock(p.id, p.stock + 1, 'ingreso', 1)}
                            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                            title="Sumar 1"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedBarcodeToPrint(p)}
                            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                            title="Ver / Imprimir Código"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onEditProduct(p)}
                            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                            title="Editar"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`¿Eliminar ${p.name}?`)) onDeleteProduct(p.id);
                            }}
                            className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400"
                            title="Eliminar"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card List View */}
          <div className="md:hidden space-y-3">
            {sortedProducts.map((p) => (
              <div key={p.id} className="bg-slate-900 border border-slate-800 p-4 rounded-xl space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-14 h-14 rounded-lg bg-slate-950 border border-slate-800 overflow-hidden shrink-0">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-600">Sin foto</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                      <span className="text-[10px] uppercase font-bold text-indigo-400">{p.category}</span>
                      {p.subcategory && (
                        <span className="text-[9px] uppercase font-medium bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
                          {p.subcategory}
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-semibold text-white leading-snug">{p.name}</h4>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">Cód: {p.barcode}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                  <div>
                    <span className="text-slate-400 text-[10px] block">Precio:</span>
                    <span className="text-sm font-bold text-emerald-400">{formatCurrency(p.price)}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onUpdateStock(p.id, Math.max(0, p.stock - 1), 'venta', 1)}
                      className="p-1.5 rounded bg-slate-800 text-slate-300"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="font-bold text-white px-2 py-0.5 bg-slate-950 rounded border border-slate-800">
                      {p.stock} un.
                    </span>
                    <button
                      onClick={() => onUpdateStock(p.id, p.stock + 1, 'ingreso', 1)}
                      className="p-1.5 rounded bg-slate-800 text-slate-300"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/40">
                  <button
                    onClick={() => setSelectedBarcodeToPrint(p)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs flex items-center gap-1"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Etiqueta
                  </button>
                  <button
                    onClick={() => onEditProduct(p)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs flex items-center gap-1"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Editar
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`¿Eliminar ${p.name}?`)) onDeleteProduct(p.id);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-red-500/10 text-red-400 text-xs flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* BARCODE LABEL MODAL FOR PRINTING */}
      {selectedBarcodeToPrint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-md w-full space-y-5 text-center">
            <div>
              <h3 className="text-base font-bold text-white">{selectedBarcodeToPrint.name}</h3>
              <p className="text-xs text-slate-400 mt-1">Etiqueta lista para imprimir o escanear</p>
            </div>

            <div className="bg-white p-4 rounded-xl border border-slate-200 inline-block mx-auto">
              <BarcodeRender value={selectedBarcodeToPrint.barcode} width={2} height={60} fontSize={14} />
              <div className="text-slate-900 font-bold text-sm mt-2">{formatCurrency(selectedBarcodeToPrint.price)}</div>
              <div className="text-slate-600 text-[10px]">Ensueños - Comercio</div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                Imprimir Etiqueta
              </button>
              <button
                onClick={() => setSelectedBarcodeToPrint(null)}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

