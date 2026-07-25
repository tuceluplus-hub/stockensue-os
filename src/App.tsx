import React, { useState, useEffect } from 'react';
import { Product, StockLog, ViewMode, CategoryItem, AppUser } from './types';
import { INITIAL_PRODUCTS } from './data/initialProducts';
import { INITIAL_CATEGORIES } from './data/initialCategories';
import { INITIAL_USERS } from './data/initialUsers';
import { Header } from './components/Header';
import { QuickLookupView } from './components/QuickLookupView';
import { InventoryTable } from './components/InventoryTable';
import { ProductFormModal } from './components/ProductFormModal';
import { BarcodeScannerModal } from './components/BarcodeScannerModal';
import { StockHistoryLogs } from './components/StockHistoryLogs';
import { ExportImportModal } from './components/ExportImportModal';
import { CategoryManagerView } from './components/CategoryManagerView';
import { LoginModal } from './components/LoginModal';
import { UserManagerView } from './components/UserManagerView';

const STORAGE_KEY_PRODUCTS = 'stockENSUEÑOS_products_v1';
const STORAGE_KEY_LOGS = 'stockENSUEÑOS_logs_v1';
const STORAGE_KEY_CATEGORIES = 'stockENSUEÑOS_categories_v1';
const STORAGE_KEY_USERS = 'stockENSUEÑOS_users_v1';
const STORAGE_KEY_CURRENT_USER = 'stockENSUEÑOS_current_user_v1';

export default function App() {
  const [users, setUsers] = useState<AppUser[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_USERS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error loading users from localStorage:', e);
    }
    return INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error loading current user:', e);
    }
    return null;
  });

  const [categories, setCategories] = useState<CategoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CATEGORIES);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error loading categories from localStorage:', e);
    }
    return INITIAL_CATEGORIES;
  });

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PRODUCTS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error loading products from localStorage:', e);
    }
    return INITIAL_PRODUCTS;
  });

  const [logs, setLogs] = useState<StockLog[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LOGS);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error loading logs from localStorage:', e);
    }
    return [];
  });

  const [currentView, setCurrentView] = useState<ViewMode>('lookup');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerContext, setScannerContext] = useState<'lookup' | 'form'>('lookup');
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [scannedBarcode, setScannedBarcode] = useState<string | null>(null);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_LOGS, JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
    }
  }, [currentUser]);

  // User Management Handlers
  const handleAddUser = (userData: Omit<AppUser, 'id' | 'createdAt'>) => {
    const newUser: AppUser = {
      id: `usr-${Date.now()}`,
      ...userData,
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [...prev, newUser]);
  };

  const handleUpdateUserPassword = (userId: string, newPass: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, password: newPass } : u))
    );
    if (currentUser && currentUser.id === userId) {
      setCurrentUser((prev) => (prev ? { ...prev, password: newPass } : null));
    }
  };

  const handleDeleteUser = (userId: string) => {
    setUsers((prev) => prev.filter((u) => u.id !== userId));
  };

  const handleLogin = (user: AppUser) => {
    setCurrentUser(user);
    // If personal user, default view to lookup
    if (user.role === 'personal') {
      setCurrentView('lookup');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };


  // Category Management Handlers
  const handleAddCategory = (categoryName: string) => {
    if (categories.some((c) => c.name.toUpperCase() === categoryName.toUpperCase())) {
      alert(`La categoría "${categoryName}" ya existe.`);
      return;
    }
    const newCat: CategoryItem = {
      id: `cat-${Date.now()}`,
      name: categoryName,
      subcategories: [],
    };
    setCategories((prev) => [...prev, newCat]);
  };

  const handleEditCategory = (categoryId: string, newName: string) => {
    const oldCatObj = categories.find((c) => c.id === categoryId);
    if (!oldCatObj) return;

    const oldName = oldCatObj.name;
    setCategories((prev) =>
      prev.map((c) => (c.id === categoryId ? { ...c, name: newName } : c))
    );

    // Also update all products that belonged to the old category name
    setProducts((prev) =>
      prev.map((p) => (p.category === oldName ? { ...p, category: newName } : p))
    );
  };

  const handleDeleteCategory = (categoryId: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
  };

  const handleAddSubcategory = (categoryId: string, subcategoryName: string) => {
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id === categoryId) {
          if (c.subcategories.includes(subcategoryName)) {
            alert(`La subcategoría "${subcategoryName}" ya existe en ${c.name}.`);
            return c;
          }
          return { ...c, subcategories: [...c.subcategories, subcategoryName] };
        }
        return c;
      })
    );
  };

  const handleEditSubcategory = (categoryId: string, oldSubName: string, newSubName: string) => {
    const catObj = categories.find((c) => c.id === categoryId);
    if (!catObj) return;

    setCategories((prev) =>
      prev.map((c) => {
        if (c.id === categoryId) {
          return {
            ...c,
            subcategories: c.subcategories.map((s) => (s === oldSubName ? newSubName : s)),
          };
        }
        return c;
      })
    );

    // Update products using this subcategory under this category
    setProducts((prev) =>
      prev.map((p) =>
        p.category === catObj.name && p.subcategory === oldSubName
          ? { ...p, subcategory: newSubName }
          : p
      )
    );
  };

  const handleDeleteSubcategory = (categoryId: string, subName: string) => {
    setCategories((prev) =>
      prev.map((c) => {
        if (c.id === categoryId) {
          return {
            ...c,
            subcategories: c.subcategories.filter((s) => s !== subName),
          };
        }
        return c;
      })
    );
  };

  // Handle barcode scanned from camera
  const handleScanSuccess = (code: string) => {
    setIsScannerOpen(false);
    if (scannerContext === 'form') {
      setScannedBarcode(code);
      setIsProductFormOpen(true);
    } else {
      setScannedBarcode(code);
      setCurrentView('lookup');
    }
  };

  // Stock update action handler
  const handleUpdateStock = (
    productId: string,
    newStock: number,
    type: 'ingreso' | 'venta' | 'ajuste',
    amount: number
  ) => {
    setProducts((prevProducts) =>
      prevProducts.map((p) => {
        if (p.id === productId) {
          const previousStock = p.stock;
          const updatedProduct = {
            ...p,
            stock: newStock,
            updatedAt: new Date().toISOString(),
          };

          // Record log entry
          const newLog: StockLog = {
            id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            productId: p.id,
            productName: p.name,
            type,
            amount,
            previousStock,
            newStock,
            timestamp: new Date().toISOString(),
          };

          setLogs((prevLogs) => [newLog, ...prevLogs]);
          return updatedProduct;
        }
        return p;
      })
    );
  };

  // Create or Update Product
  const handleSaveProduct = (formData: Partial<Product>) => {
    if (editingProduct && editingProduct.id) {
      // Edit mode
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProduct.id
            ? ({
                ...p,
                ...formData,
                updatedAt: new Date().toISOString(),
              } as Product)
            : p
        )
      );
    } else {
      // Create new mode
      const defaultCategoryName = categories[0]?.name || 'JUGUETES';
      const newProd: Product = {
        id: `prod-${Date.now()}`,
        name: formData.name || 'Nuevo Producto',
        description: formData.description || '',
        barcode: formData.barcode || `${Date.now()}`,
        price: Number(formData.price) || 0,
        stock: Number(formData.stock) || 0,
        minStock: Number(formData.minStock) || 5,
        category: formData.category || defaultCategoryName,
        subcategory: formData.subcategory || '',
        imageUrl: formData.imageUrl || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setProducts((prev) => [newProd, ...prev]);

      // Record log for new product creation
      if (newProd.stock > 0) {
        const newLog: StockLog = {
          id: `log-${Date.now()}`,
          productId: newProd.id,
          productName: newProd.name,
          type: 'ingreso',
          amount: newProd.stock,
          previousStock: 0,
          newStock: newProd.stock,
          timestamp: new Date().toISOString(),
        };
        setLogs((prevLogs) => [newLog, ...prevLogs]);
      }
    }

    setEditingProduct(null);
    setIsProductFormOpen(false);
  };

  // Delete product
  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  // Backup handlers
  const handleImportProducts = (newProducts: Product[]) => {
    setProducts(newProducts);
  };

  const handleResetToDefaults = () => {
    setProducts(INITIAL_PRODUCTS);
    setCategories(INITIAL_CATEGORIES);
    setLogs([]);
    localStorage.removeItem(STORAGE_KEY_PRODUCTS);
    localStorage.removeItem(STORAGE_KEY_CATEGORIES);
    localStorage.removeItem(STORAGE_KEY_LOGS);
  };

  // Open Add modal from header or inventory
  const handleOpenAddForm = () => {
    setEditingProduct(null);
    setIsProductFormOpen(true);
  };

  // Open Edit modal
  const handleOpenEditForm = (product: Product) => {
    setEditingProduct(product);
    setIsProductFormOpen(true);
  };

  // Quick sample barcodes list to provide effortless demo testing
  const sampleBarcodes = products.slice(0, 6).map((p) => ({
    name: p.name,
    barcode: p.barcode,
  }));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Login Overlay if no user logged in */}
      <LoginModal
        isOpen={!currentUser}
        users={users}
        onLogin={handleLogin}
      />

      {/* Header */}
      <Header
        currentView={currentView}
        onViewChange={(view) => {
          if (view === 'add') {
            handleOpenAddForm();
          } else {
            setCurrentView(view);
          }
        }}
        products={products}
        onOpenScanner={() => {
          setScannerContext('lookup');
          setIsScannerOpen(true);
        }}
        onOpenBackup={() => setIsBackupOpen(true)}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentView === 'lookup' && (
          <QuickLookupView
            products={products}
            onOpenScanner={() => {
              setScannerContext('lookup');
              setIsScannerOpen(true);
            }}
            onUpdateStock={handleUpdateStock}
            onEditProduct={handleOpenEditForm}
            onDeleteProduct={handleDeleteProduct}
            scannedBarcode={scannedBarcode}
            onClearScannedBarcode={() => setScannedBarcode(null)}
            currentUser={currentUser}
          />
        )}

        {currentUser?.role === 'admin' && currentView === 'inventory' && (
          <InventoryTable
            products={products}
            onUpdateStock={handleUpdateStock}
            onEditProduct={handleOpenEditForm}
            onDeleteProduct={handleDeleteProduct}
            onAddNewProduct={handleOpenAddForm}
            categoriesList={categories}
          />
        )}

        {currentUser?.role === 'admin' && currentView === 'categories' && (
          <CategoryManagerView
            categories={categories}
            onAddCategory={handleAddCategory}
            onEditCategory={handleEditCategory}
            onDeleteCategory={handleDeleteCategory}
            onAddSubcategory={handleAddSubcategory}
            onEditSubcategory={handleEditSubcategory}
            onDeleteSubcategory={handleDeleteSubcategory}
            products={products}
          />
        )}

        {currentUser?.role === 'admin' && currentView === 'logs' && (
          <StockHistoryLogs
            logs={logs}
            onClearLogs={() => setLogs([])}
          />
        )}

        {currentUser?.role === 'admin' && currentView === 'users' && currentUser && (
          <UserManagerView
            users={users}
            onAddUser={handleAddUser}
            onUpdateUserPassword={handleUpdateUserPassword}
            onDeleteUser={handleDeleteUser}
            currentUser={currentUser}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800/80 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4">
          <p>
            <strong className="text-slate-300">stockENSUEÑOS</strong> — Sistema de Inventario y Consulta de Precios para <span className="text-indigo-400">Ensueños</span>
          </p>
        </div>
      </footer>

      {/* MODALS */}
      {/* 1. Barcode Scanner Camera Modal */}
      <BarcodeScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
        sampleBarcodes={sampleBarcodes}
        title={scannerContext === 'form' ? 'Escanear Código para Producto' : 'Escanear Código de Barras'}
      />

      {/* 2. Product Create / Edit Modal */}
      <ProductFormModal
        isOpen={isProductFormOpen}
        onClose={() => {
          setIsProductFormOpen(false);
          setEditingProduct(null);
        }}
        onSaveProduct={handleSaveProduct}
        initialProduct={editingProduct}
        onScanBarcodeForForm={() => {
          setScannerContext('form');
          setIsScannerOpen(true);
        }}
        scannedBarcode={scannedBarcode}
        categoriesList={categories}
      />

      {/* 3. Export / Backup Modal */}
      <ExportImportModal
        isOpen={isBackupOpen}
        onClose={() => setIsBackupOpen(false)}
        products={products}
        onImportProducts={handleImportProducts}
        onResetToDefaults={handleResetToDefaults}
      />
    </div>
  );
}

