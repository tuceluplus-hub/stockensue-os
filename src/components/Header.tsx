import React from 'react';
import { ViewMode, Product, AppUser } from '../types';
import { Search, Package, PlusCircle, History, Sparkles, Store, AlertTriangle, Tags, ShieldCheck, UserCheck, Users, LogOut } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

interface HeaderProps {
  currentView: ViewMode;
  onViewChange: (view: ViewMode) => void;
  products: Product[];
  onOpenScanner: () => void;
  onOpenBackup: () => void;
  currentUser: AppUser | null;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onViewChange,
  products,
  onOpenScanner,
  onOpenBackup,
  currentUser,
  onLogout,
}) => {
  const lowStockCount = products.filter((p) => p.stock <= p.minStock).length;
  const totalItems = products.reduce((sum, p) => sum + p.stock, 0);
  const totalValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);

  const isAdmin = currentUser?.role === 'admin';

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40 shadow-lg">
      {/* Upper Brand Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">Ensueños</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                v1.2
              </span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
              stock<span className="text-indigo-400">ENSUEÑOS</span>
            </h1>
          </div>
        </div>

        {/* Quick Stats Banner */}
        <div className="hidden lg:flex items-center gap-6 bg-slate-950/60 px-4 py-2 rounded-xl border border-slate-800/80 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px]">Productos:</span>
            <span className="font-semibold text-slate-200">{products.length} ({totalItems} un.)</span>
          </div>
          <div className="h-6 w-px bg-slate-800" />
          <div>
            <span className="text-slate-400 block text-[11px]">Valor de Stock:</span>
            <span className="font-semibold text-emerald-400">{formatCurrency(totalValue)}</span>
          </div>
          {isAdmin && lowStockCount > 0 && (
            <>
              <div className="h-6 w-px bg-slate-800" />
              <button
                onClick={() => onViewChange('inventory')}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-300 border border-amber-500/20 hover:bg-amber-500/20 transition-colors"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-medium">{lowStockCount} Bajo Stock</span>
              </button>
            </>
          )}
        </div>

        {/* Actions & User Info */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenScanner}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-all active:scale-95"
          >
            <Sparkles className="w-4 h-4 text-indigo-200" />
            <span className="hidden sm:inline">Escanear Cámara</span>
            <span className="sm:hidden">Escanear</span>
          </button>
          
          {isAdmin && (
            <button
              onClick={onOpenBackup}
              className="hidden sm:flex px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700/60 transition-colors"
              title="Copia de seguridad y exportación"
            >
              Copia de Seguridad
            </button>
          )}

          {/* User Badge & Logout */}
          {currentUser && (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <div className="hidden md:flex flex-col items-end text-right">
                <div className="flex items-center gap-1">
                  {isAdmin ? (
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                  ) : (
                    <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  <span className="text-xs font-bold text-white leading-none">{currentUser.name}</span>
                </div>
                <span className={`text-[10px] font-semibold uppercase mt-0.5 ${isAdmin ? 'text-indigo-400' : 'text-emerald-400'}`}>
                  {isAdmin ? 'Administrador' : 'Personal Vendedor'}
                </span>
              </div>

              <button
                onClick={onLogout}
                className="p-2 rounded-xl bg-slate-800 hover:bg-red-500/20 hover:text-red-300 text-slate-400 transition-colors"
                title="Cerrar Sesión"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800/80">
        <nav className="flex space-x-2 sm:space-x-6 overflow-x-auto py-2 scrollbar-none">
          <button
            onClick={() => onViewChange('lookup')}
            className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all whitespace-nowrap ${
              currentView === 'lookup'
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <Search className="w-4 h-4" />
            Consulta Rápida y Precios
          </button>

          {isAdmin && (
            <>
              <button
                onClick={() => onViewChange('inventory')}
                className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all whitespace-nowrap relative ${
                  currentView === 'inventory'
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <Package className="w-4 h-4" />
                Inventario Completo
                {lowStockCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
                )}
              </button>

              <button
                onClick={() => onViewChange('add')}
                className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all whitespace-nowrap ${
                  currentView === 'add'
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <PlusCircle className="w-4 h-4" />
                Cargar Producto
              </button>

              <button
                onClick={() => onViewChange('categories')}
                className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all whitespace-nowrap ${
                  currentView === 'categories'
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <Tags className="w-4 h-4 text-indigo-400" />
                Editar Categorías
              </button>

              <button
                onClick={() => onViewChange('logs')}
                className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all whitespace-nowrap ${
                  currentView === 'logs'
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <History className="w-4 h-4" />
                Historial de Movimientos
              </button>

              <button
                onClick={() => onViewChange('users')}
                className={`px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all whitespace-nowrap ${
                  currentView === 'users'
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                <Users className="w-4 h-4 text-emerald-400" />
                Gestión de Usuarios
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};


