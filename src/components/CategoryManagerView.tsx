import React, { useState } from 'react';
import { CategoryItem, Product } from '../types';
import { Tags, Plus, Edit2, Trash2, ChevronRight, Check, X, AlertCircle, Sparkles, FolderPlus } from 'lucide-react';

interface CategoryManagerViewProps {
  categories: CategoryItem[];
  onAddCategory: (categoryName: string) => void;
  onEditCategory: (categoryId: string, newName: string) => void;
  onDeleteCategory: (categoryId: string) => void;
  onAddSubcategory: (categoryId: string, subcategoryName: string) => void;
  onEditSubcategory: (categoryId: string, oldSubName: string, newSubName: string) => void;
  onDeleteSubcategory: (categoryId: string, subName: string) => void;
  products: Product[];
}

export const CategoryManagerView: React.FC<CategoryManagerViewProps> = ({
  categories,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
  onAddSubcategory,
  onEditSubcategory,
  onDeleteSubcategory,
  products,
}) => {
  const [newCatName, setNewCatName] = useState('');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState('');

  const [newSubInputs, setNewSubInputs] = useState<Record<string, string>>({});
  const [editingSub, setEditingSub] = useState<{ catId: string; subName: string } | null>(null);
  const [editingSubName, setEditingSubName] = useState('');

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    onAddCategory(newCatName.trim().toUpperCase());
    setNewCatName('');
  };

  const handleSaveCategoryName = (catId: string) => {
    if (!editingCatName.trim()) return;
    onEditCategory(catId, editingCatName.trim().toUpperCase());
    setEditingCatId(null);
  };

  const handleAddSubcategorySubmit = (catId: string) => {
    const val = (newSubInputs[catId] || '').trim().toUpperCase();
    if (!val) return;
    onAddSubcategory(catId, val);
    setNewSubInputs((prev) => ({ ...prev, [catId]: '' }));
  };

  const handleSaveSubcategoryName = () => {
    if (!editingSub || !editingSubName.trim()) return;
    onEditSubcategory(editingSub.catId, editingSub.subName, editingSubName.trim().toUpperCase());
    setEditingSub(null);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-7 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Organización del Catálogo
          </div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Tags className="w-6 h-6 text-indigo-400" />
            Gestión de Categorías y Subcategorías
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Crea, edita y administra los rubros de productos para la tienda Ensueños.
          </p>
        </div>
      </div>

      {/* Add Main Category Form */}
      <form onSubmit={handleCreateCategory} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-lg">
        <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center gap-2">
          <FolderPlus className="w-4 h-4 text-indigo-400" />
          Agregar Nueva Categoría General:
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="Ej: CALZADO, LIBRERÍA, DEPORTES..."
            className="flex-1 bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold uppercase focus:ring-2 focus:ring-indigo-500 outline-none"
          />
          <button
            type="submit"
            disabled={!newCatName.trim()}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Crear Categoría</span>
          </button>
        </div>
      </form>

      {/* Categories List */}
      <div className="space-y-4">
        {categories.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-xs">
            No hay categorías registradas. Agrega una categoría arriba para comenzar.
          </div>
        ) : (
          categories.map((cat) => {
            const productCount = products.filter((p) => p.category === cat.name).length;

            return (
              <div
                key={cat.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 hover:border-slate-700/80 transition-colors"
              >
                {/* Main Category Row */}
                <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                  <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center shrink-0">
                      <Tags className="w-4 h-4" />
                    </div>

                    {editingCatId === cat.id ? (
                      <div className="flex items-center gap-2 flex-1 max-w-xs">
                        <input
                          type="text"
                          value={editingCatName}
                          onChange={(e) => setEditingCatName(e.target.value)}
                          autoFocus
                          className="w-full bg-slate-950 border border-indigo-500 text-white font-bold text-sm px-2.5 py-1 rounded-lg uppercase outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveCategoryName(cat.id)}
                          className="p-1.5 bg-emerald-500/20 text-emerald-300 rounded-lg"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingCatId(null)}
                          className="p-1.5 bg-slate-800 text-slate-400 rounded-lg"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-extrabold text-white uppercase tracking-wide">{cat.name}</h3>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-950 text-slate-400 border border-slate-800">
                          {productCount} {productCount === 1 ? 'producto' : 'productos'}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Edit/Delete Category Actions */}
                  {editingCatId !== cat.id && (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setEditingCatId(cat.id);
                          setEditingCatName(cat.name);
                        }}
                        className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                        title="Editar nombre de categoría"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (productCount > 0) {
                            alert(`No se puede eliminar la categoría "${cat.name}" porque tiene ${productCount} productos asociados.`);
                            return;
                          }
                          if (confirm(`¿Eliminar la categoría "${cat.name}" y todas sus subcategorías?`)) {
                            onDeleteCategory(cat.id);
                          }
                        }}
                        className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                        title="Eliminar categoría"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Subcategories Section */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-semibold text-slate-300 flex items-center gap-1">
                      <ChevronRight className="w-3.5 h-3.5 text-indigo-400" />
                      Subcategorías asociadas:
                    </span>
                    <span className="text-[11px] text-slate-500">{cat.subcategories.length} subcategorías</span>
                  </div>

                  {/* Subcategory Pills */}
                  <div className="flex flex-wrap gap-2">
                    {cat.subcategories.length === 0 ? (
                      <p className="text-xs text-slate-500 italic py-1">Sin subcategorías aún.</p>
                    ) : (
                      cat.subcategories.map((sub) => {
                        const isEditingThisSub = editingSub?.catId === cat.id && editingSub?.subName === sub;
                        const subProductCount = products.filter(
                          (p) => p.category === cat.name && p.subcategory === sub
                        ).length;

                        return isEditingThisSub ? (
                          <div key={sub} className="flex items-center gap-1 bg-slate-950 px-2 py-1 rounded-xl border border-indigo-500">
                            <input
                              type="text"
                              value={editingSubName}
                              onChange={(e) => setEditingSubName(e.target.value)}
                              autoFocus
                              className="bg-transparent text-xs font-bold text-white uppercase outline-none w-28"
                            />
                            <button
                              type="button"
                              onClick={handleSaveSubcategoryName}
                              className="p-1 text-emerald-400 hover:text-emerald-300"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingSub(null)}
                              className="p-1 text-slate-400 hover:text-slate-200"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div
                            key={sub}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-200 group hover:border-slate-700 transition-colors"
                          >
                            <span className="text-indigo-400 font-bold">{sub}</span>
                            {subProductCount > 0 && (
                              <span className="text-[10px] text-slate-500 font-normal">({subProductCount})</span>
                            )}
                            <button
                              onClick={() => {
                                setEditingSub({ catId: cat.id, subName: sub });
                                setEditingSubName(sub);
                              }}
                              className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-indigo-300 text-slate-400 transition-opacity ml-1"
                              title="Editar subcategoría"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`¿Eliminar subcategoría "${sub}"?`)) {
                                  onDeleteSubcategory(cat.id, sub);
                                }
                              }}
                              className="opacity-0 group-hover:opacity-100 p-0.5 hover:text-red-400 text-slate-400 transition-opacity"
                              title="Eliminar subcategoría"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Add Subcategory Input */}
                  <div className="pt-2 flex items-center gap-2">
                    <input
                      type="text"
                      value={newSubInputs[cat.id] || ''}
                      onChange={(e) =>
                        setNewSubInputs((prev) => ({ ...prev, [cat.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSubcategorySubmit(cat.id);
                        }
                      }}
                      placeholder={`Agregar subcategoría a ${cat.name}...`}
                      className="bg-slate-950 border border-slate-800/80 text-white text-xs rounded-xl px-3 py-2 flex-1 uppercase focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddSubcategorySubmit(cat.id)}
                      disabled={!(newSubInputs[cat.id] || '').trim()}
                      className="px-3 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-indigo-300 rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Subcategoría
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
