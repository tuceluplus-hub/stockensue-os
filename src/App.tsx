import React, { useState, useEffect } from 'react';
import { Product, StockLog, ViewMode, CategoryItem, AppUser, SaleRecord } from './types';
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
import { SyncModal } from './components/SyncModal';
import { PosSalesView } from './components/PosSalesView';
import { DailySalesReportsView } from './components/DailySalesReportsView';

const STORAGE_KEY_PRODUCTS = 'stockENSUEÑOS_products_v1';
const STORAGE_KEY_LOGS = 'stockENSUEÑOS_logs_v1';
const STORAGE_KEY_CATEGORIES = 'stockENSUEÑOS_categories_v1';
const STORAGE_KEY_USERS = 'stockENSUEÑOS_users_v1';
const STORAGE_KEY_CURRENT_USER = 'stockENSUEÑOS_current_user_v1';
const STORAGE_KEY_SALES = 'stockENSUEÑOS_sales_v1';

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

  const [sales, setSales] = useState<SaleRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SALES);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn('Error loading sales from localStorage:', e);
    }
    return [];
  });

  const [currentView, setCurrentView] = useState<ViewMode>('pos');

  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [scannerContext, setScannerContext] = useState<'lookup' | 'form'>('lookup');
  const [isProductFormOpen, setIsProductFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [scannedBarcode, setScannedBarcode] = useState<string | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );
  const [syncNotification, setSyncNotification] = useState<string | null>(null);

  // Helper to broadcast changes across open vendor tabs & devices
  const broadcastSyncData = (pList?: Product[], cList?: CategoryItem[], lList?: StockLog[]) => {
    const currentProds = pList || products;
    const currentCats = cList || categories;
    const currentLogs = lList || logs;

    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        const channel = new BroadcastChannel('stockENSUEÑOS_channel');
        channel.postMessage({
          type: 'SYNC_ALL',
          products: currentProds,
          categories: currentCats,
          logs: currentLogs,
          timestamp: Date.now(),
        });
        channel.close();
      } catch (err) {
        console.warn('BroadcastChannel sync error:', err);
      }
    }
    setLastSyncTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  };

  // Broadcast & Multi-tab listener setup
  useEffect(() => {
    if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return;

    const channel = new BroadcastChannel('stockENSUEÑOS_channel');

    channel.onmessage = (event) => {
      if (event.data && event.data.type === 'SYNC_ALL') {
        if (event.data.products) setProducts(event.data.products);
        if (event.data.categories) setCategories(event.data.categories);
        if (event.data.logs) setLogs(event.data.logs);
        setLastSyncTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        setSyncNotification('🟢 ¡Inventario actualizado en tiempo real!');
        setTimeout(() => setSyncNotification(null), 3500);
      }
    };

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY_PRODUCTS && e.newValue) {
        try {
          setProducts(JSON.parse(e.newValue));
          setLastSyncTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
          setSyncNotification('🟢 Sincronizado desde otro navegador');
          setTimeout(() => setSyncNotification(null), 3500);
        } catch (err) {}
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      channel.close();
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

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
    localStorage.setItem(STORAGE_KEY_SALES, JSON.stringify(sales));
  }, [sales]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
    }
  }, [currentUser]);

  // Confirm Sale Handler (deducts stock, records stock logs, records sale)
  const handleConfirmSale = (newSale: SaleRecord) => {
    // 1. Deduct stock for each item in product list
    const updatedProducts = products.map((p) => {
      const soldItem = newSale.items.find((item) => item.productId === p.id);
      if (soldItem) {
        const newStockVal = Math.max(0, p.stock - soldItem.quantity);
        return {
          ...p,
          stock: newStockVal,
          updatedAt: new Date().toISOString(),
        };
      }
      return p;
    });

    // 2. Generate stock logs
    const newLogs: StockLog[] = newSale.items.map((item) => {
      const origProd = products.find((p) => p.id === item.productId);
      const prev = origProd ? origProd.stock : item.quantity;
      return {
        id: `log-${Date.now()}-${item.productId}`,
        productId: item.productId,
        productName: item.name,
        type: 'venta',
        amount: -item.quantity,
        previousStock: prev,
        newStock: Math.max(0, prev - item.quantity),
        note: `Venta POS registrada por ${newSale.sellerName} (${newSale.id})`,
        timestamp: newSale.timestamp,
      };
    });

    setProducts(updatedProducts);
    setLogs((prev) => [...newLogs, ...prev]);
    setSales((prev) => [newSale, ...prev]);

    // Broadcast sync across tabs
    broadcastSyncData(updatedProducts, undefined, [...newLogs, ...logs]);
  };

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
    if (user.role === 'personal') {
      setCurrentView('pos');
    } else {
      setCurrentView('pos');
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
    setProducts((prevProducts) => {
      const updatedList = prevProducts.map((p) => {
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
      });

      broadcastSyncData(updatedList);
      return updatedList;
    });
  };

  // Create or Update Product
  const handleSaveProduct = (formData: Partial<Product>) => {
    let nextProducts: Product[] = [];

    if (editingProduct && editingProduct.id) {
      // Edit mode
      nextProducts = products.map((p) =>
        p.id === editingProduct.id
          ? ({
              ...p,
              ...formData,
              updatedAt: new Date().toISOString(),
            } as Product)
          : p
      );
      setProducts(nextProducts);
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

      nextProducts = [newProd, ...products];
      setProducts(nextProducts);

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

    // Broadcast updated inventory to all other sellers
    broadcastSyncData(nextProducts);

    setSyncNotification(
      editingProduct ? '🟢 Producto actualizado y sincronizado' : '🟢 Producto registrado y disponible para vendedores'
    );
    setTimeout(() => setSyncNotification(null), 3500);

    setEditingProduct(null);
    setIsProductFormOpen(false);
  };

  // Delete product
  const handleDeleteProduct = (productId: string) => {
    const updated = products.filter((p) => p.id !== productId);
    setProducts(updated);
    broadcastSyncData(updated);
  };

  // Backup handlers
  const handleImportProducts = (newProducts: Product[]) => {
    setProducts(newProducts);
    broadcastSyncData(newProducts);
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

      {/* Sync Notification Floating Toast */}
      {syncNotification && (
        <div className="fixed bottom-5 right-5 z-[120] bg-emerald-900/90 border border-emerald-500/50 text-emerald-100 px-4 py-3 rounded-2xl shadow-2xl backdrop-blur-md text-xs font-semibold flex items-center gap-2.5 animate-in slide-in-from-bottom-3 duration-200">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>{syncNotification}</span>
        </div>
      )}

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
        onOpenSyncModal={() => setIsSyncModalOpen(true)}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {currentView === 'pos' && (
          <PosSalesView
            products={products}
            currentUser={currentUser}
            onConfirmSale={handleConfirmSale}
            onOpenBarcodeScanner={() => {
              setScannerContext('lookup');
              setIsScannerOpen(true);
            }}
            scannedBarcode={scannedBarcode}
          />
        )}

        {currentView === 'sales' && (
          <DailySalesReportsView
            sales={sales}
            currentUser={currentUser}
            usersList={users}
          />
        )}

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
      <footer className="bg-slate-950 border-t border-purple-900/30 py-5 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            <strong className="text-slate-300">Juguetería & Regalería ENSUEÑOS</strong> — Sistema de Ventas, Stock e Impresión de Tickets TXT
          </p>
          <span className="text-[11px] text-pink-400/80 font-semibold">
            Modo Oscuro Mágico Ensueños v1.5
          </span>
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

      {/* 4. Multi-Vendor Live Synchronization Modal */}
      <SyncModal
        isOpen={isSyncModalOpen}
        onClose={() => setIsSyncModalOpen(false)}
        products={products}
        categories={categories}
        onSyncTrigger={() => broadcastSyncData()}
        onImportSyncData={handleImportProducts}
        lastSyncTime={lastSyncTime}
      />
    </div>
  );
}

