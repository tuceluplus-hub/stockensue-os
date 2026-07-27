import React from 'react';
import { ViewMode, Product, AppUser } from '../types';
import { Search, Package, PlusCircle, History, Sparkles, AlertTriangle, Tags, ShieldCheck, UserCheck, Users, LogOut, ShoppingCart, TrendingUp, Radio } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { EnsuenosLogo } from './EnsuenosLogo';

interface HeaderProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  products: Product[];
  onOpenScanner: () => void;
  onOpenBackup: () => void;
  onOpenSyncModal: () => void;
  currentUser: AppUser | null;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onViewChange,
  products,
  onOpenScanner,
  onOpenBackup,
  onOpenSyncModal,
  currentUser,
  onLogout,
}) => {
  const lowStockCount = products.filter((p) => p.stock <= p.minStock).length;
  const totalItems = products.reduce((sum, p) => sum + p.stock, 0);
  const totalValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);

  const isAdmin = currentUser?.role === 'admin';

  return (
    <header className="bg-slate-950/90 border-b border-purple-900/30 sticky top-0 z-40 backdrop-blur-xl shadow-2xl">
      {/* Upper Brand Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand Logo */}
        <div
          onClick={() => onViewChange('lookup')}
          className="cursor-pointer group flex items-center gap-3"
        >
          <EnsuenosLogo size="md" showText={true} />
        </div>

        {/* Quick Stats Banner */}
        <div className="hidden lg:flex items-center gap-6 bg-slate-900/80 px-4 py-2 rounded-2xl border border-purple-500/20 text-xs shadow-inner">
          <div>
            <span className="text-slate-400 block text-[11px]">Productos:</span>
            <span className="font-bold text-slate-200">{products.length} ({totalItems} un.)</span>
          </div>
          <div className="h-6 w-px bg-slate-800" />
          <div>
            <span className="text-slate-400 block text-[11px]">Valor de Stock:</span>
            <span className="font-extrabold text-emerald-400">{formatCurrency(totalValue)}</span>
          </div>
          {isAdmin && lowStockCount > 0 && (
            <>
              <div className="h-6 w-px bg-slate-800" />
              <button
                onClick={() => onViewChange('inventory')}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 transition-colors"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-bold">{lowStockCount} Bajo Stock</span>
              </button>
            </>
          )}
        </div>

        {/* Action Buttons & User Profile */}
        <div className="flex items-center gap-2">
          {/* Multi-Vendor Live Sync Button */}
          <button
            onClick={onOpenSyncModal}
            className="px-3.5 py-2 rounded-2xl bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-2 shadow-lg shadow-emerald-950/40 transition-all active:scale-95"
            title="Sincronizar inventario con otros vendedores"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <Users className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Sincronizar Vendedores</span>
            <span className="sm:hidden">Sincronizar</span>
          </button>

          {/* Quick Scanner */}
          <button
            onClick={onOpenScanner}
            className="px-3.5 py-2 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-pink-600/20 transition-all active:scale-95"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span className="hidden sm:inline">Escanear</span>
          </button>
          
          {isAdmin && (
            <button
              onClick={onOpenBackup}
              className="hidden sm:flex px-3 py-2 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-800 transition-colors"
              title="Copia de seguridad y exportación"
            >
              Copia Respaldo
            </button>
          )}

          {/* User Badge & Logout */}
          {currentUser && (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <div className="hidden md:flex flex-col items-end text-right">
                <div className="flex items-center gap-1">
                  {isAdmin ? (
                    <ShieldCheck className="w-3.5 h-3.5 text-pink-400" />
                  ) : (
                    <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  <span className="text-xs font-bold text-white leading-none">{currentUser.name}</span>
                </div>
                <span className={`text-[10px] font-bold uppercase mt-0.5 ${isAdmin ? 'text-pink-400' : 'text-emerald-400'}`}>
                  {isAdmin ? 'Administrador' : 'Vendedor'}
                </span>
              </div>

              <button
                onClick={onLogout}
                className="p-2 rounded-2xl bg-slate-900 hover:bg-rose-500/20 hover:text-rose-300 text-slate-400 transition-colors border border-slate-800"
                title="Cerrar Sesión"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-purple-900/30">
        <nav className="flex space-x-2 sm:space-x-4 overflow-x-auto py-2.5 scrollbar-none">
          {/* POS Terminal Tab (Main for Sellers) */}
          <button
            onClick={() => onViewChange('pos')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
              currentView === 'pos'
                ? 'bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-lg shadow-pink-600/30 border border-pink-400/40'
                : 'text-pink-300 bg-pink-950/30 border border-pink-500/20 hover:bg-pink-900/40'
            }`}
          >
            <ShoppingCart className="w-4 h-4 text-amber-300" />
            <span>Registrar Venta (POS)</span>
          </button>

          {/* Daily Sales Reports Tab */}
          <button
            onClick={() => onViewChange('sales')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all whitespace-nowrap ${
              currentView === 'sales'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-600/30 border border-emerald-400/40'
                : 'text-emerald-300 bg-emerald-950/30 border border-emerald-500/20 hover:bg-emerald-900/40'
            }`}
          >
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span>{isAdmin ? 'Ventas del Día (General)' : 'Mis Ventas del Día'}</span>
          </button>

          <button
            onClick={() => onViewChange('lookup')}
            className={`px-3.5 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
              currentView === 'lookup'
                ? 'bg-cyan-600/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Search className="w-4 h-4" />
            Consulta Precios
          </button>

          {isAdmin && (
            <>
              <button
                onClick={() => onViewChange('inventory')}
                className={`px-3.5 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-all whitespace-nowrap relative ${
                  currentView === 'inventory'
                    ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Package className="w-4 h-4" />
                Inventario
                {lowStockCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                )}
              </button>

              <button
                onClick={() => onViewChange('add')}
                className={`px-3.5 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
                  currentView === 'add'
                    ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <PlusCircle className="w-4 h-4" />
                Cargar Producto
              </button>

              <button
                onClick={() => onViewChange('categories')}
                className={`px-3.5 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
                  currentView === 'categories'
                    ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Tags className="w-4 h-4 text-pink-400" />
                Categorías
              </button>

              <button
                onClick={() => onViewChange('logs')}
                className={`px-3.5 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
                  currentView === 'logs'
                    ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <History className="w-4 h-4" />
                Historial Movimientos
              </button>

              <button
                onClick={() => onViewChange('users')}
                className={`px-3.5 py-2 rounded-2xl text-xs font-semibold flex items-center gap-2 transition-all whitespace-nowrap ${
                  currentView === 'users'
                    ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Users className="w-4 h-4 text-emerald-400" />
                Usuarios Vendedores
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};



