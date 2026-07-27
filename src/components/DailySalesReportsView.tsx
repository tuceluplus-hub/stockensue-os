import React, { useState } from 'react';
import { SaleRecord, AppUser } from '../types';
import {
  TrendingUp,
  DollarSign,
  Calendar,
  Users,
  FileText,
  Filter,
  Download,
  ShoppingBag,
  Sparkles,
  Search,
  CheckCircle,
  CreditCard,
  UserCheck,
  Copy,
  Check,
  MessageCircle
} from 'lucide-react';
import {
  formatCurrency,
  generateTicketText,
  copyTicketToClipboard,
  openWhatsAppWithTicket
} from '../utils/formatters';

interface DailySalesReportsViewProps {
  sales: SaleRecord[];
  currentUser: AppUser | null;
  usersList: AppUser[];
}

export const DailySalesReportsView: React.FC<DailySalesReportsViewProps> = ({
  sales,
  currentUser,
  usersList,
}) => {
  const isAdmin = currentUser?.role === 'admin';

  // Filters
  const [selectedSellerId, setSelectedSellerId] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Generate downloadable formatted TXT receipt ticket on demand
  const downloadTxtTicket = (sale: SaleRecord) => {
    const txtContent = generateTicketText(sale);
    const blob = new Blob([txtContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Ensueños_Ticket_${sale.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyTicket = async (sale: SaleRecord) => {
    const ok = await copyTicketToClipboard(sale);
    if (ok) {
      setCopiedId(sale.id);
      setTimeout(() => setCopiedId(null), 2500);
    }
  };


  // Filter logic:
  // If personal seller => strictly filter by sellerId == currentUser.id
  // If admin => filter by selectedSellerId (or 'all')
  const filteredSales = sales.filter((s) => {
    // 1. Seller constraint
    if (!isAdmin) {
      if (s.sellerId !== currentUser?.id && s.sellerName !== currentUser?.name) {
        return false;
      }
    } else if (selectedSellerId !== 'all') {
      if (s.sellerId !== selectedSellerId) return false;
    }

    // 2. Date constraint
    const saleDateStr = new Date(s.timestamp).toISOString().slice(0, 10);
    if (selectedDate && saleDateStr !== selectedDate) {
      return false;
    }

    // 3. Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchId = s.id.toLowerCase().includes(q);
      const matchSeller = s.sellerName.toLowerCase().includes(q);
      const matchHolder = s.accountHolder ? s.accountHolder.toLowerCase().includes(q) : false;
      const matchItems = s.items.some((i) => i.name.toLowerCase().includes(q));
      if (!matchId && !matchSeller && !matchHolder && !matchItems) return false;
    }

    return true;
  });

  // Analytics Metrics
  const totalRevenue = filteredSales.reduce((acc, s) => acc + s.total, 0);
  const totalSalesCount = filteredSales.length;
  const totalUnitsSold = filteredSales.reduce(
    (acc, s) => acc + s.items.reduce((sum, item) => sum + item.quantity, 0),
    0
  );

  // Top seller calculation (for Admin)
  const sellerRevenueMap: Record<string, number> = {};
  filteredSales.forEach((s) => {
    sellerRevenueMap[s.sellerName] = (sellerRevenueMap[s.sellerName] || 0) + s.total;
  });
  let topSeller = 'N/A';
  let topRevenue = 0;
  Object.entries(sellerRevenueMap).forEach(([name, rev]) => {
    if (rev > topRevenue) {
      topRevenue = rev;
      topSeller = name;
    }
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Banner */}
      <div className="bg-gradient-to-r from-purple-900/40 via-pink-900/40 to-cyan-900/40 border border-purple-500/30 rounded-3xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-pink-400 uppercase tracking-wider mb-1">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span>{isAdmin ? 'Panel de Administración de Ventas' : 'Mis Registro de Ventas'}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              {isAdmin ? 'Control Diario de Ventas General' : 'Mis Ventas Diarias'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              {isAdmin
                ? 'Monitorea las ventas de todos los vendedores, filtra por fecha y revisa el total acumulado.'
                : 'Consulta tus operaciones registradas durante el día y vuelve a descargar tus comprobantes.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-slate-950 border border-slate-800 text-white rounded-2xl px-3.5 py-2 text-xs font-bold focus:ring-2 focus:ring-pink-500 outline-none"
            />
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400">
              {isAdmin ? 'Recaudación General' : 'Mi Recaudación'}
            </p>
            <p className="text-xl font-black text-emerald-400">{formatCurrency(totalRevenue)}</p>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-pink-500/20 text-pink-400 border border-pink-500/30 flex items-center justify-center shrink-0">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400">Total de Ventas</p>
            <p className="text-xl font-black text-white">{totalSalesCount} operaciones</p>
          </div>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400">Artículos Vendidos</p>
            <p className="text-xl font-black text-cyan-300">{totalUnitsSold} unidades</p>
          </div>
        </div>

        {isAdmin ? (
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400">Vendedor Destacado</p>
              <p className="text-sm font-black text-amber-300 truncate max-w-[140px]">
                {topSeller}
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center shrink-0">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-400">Vendedor Activo</p>
              <p className="text-sm font-black text-purple-300 truncate max-w-[140px]">
                {currentUser?.name}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Filter Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-4 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por ID ticket, vendedor o producto..."
              className="w-full bg-slate-950 border border-slate-800 text-white rounded-2xl pl-10 pr-4 py-2 text-xs focus:ring-2 focus:ring-pink-500 outline-none"
            />
          </div>

          {isAdmin && (
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={selectedSellerId}
                onChange={(e) => setSelectedSellerId(e.target.value)}
                className="bg-slate-950 border border-slate-800 text-slate-200 text-xs font-bold rounded-2xl px-3 py-2 focus:ring-2 focus:ring-pink-500 outline-none"
              >
                <option value="all">Todos los Vendedores</option>
                {usersList.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.username})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="text-xs text-slate-400 font-semibold">
          Mostrando <span className="text-white font-bold">{filteredSales.length}</span> registros
        </div>
      </div>

      {/* Sales Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/80 text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-800">
                <th className="py-3.5 px-4 font-bold">Ticket ID</th>
                <th className="py-3.5 px-4 font-bold">Hora</th>
                <th className="py-3.5 px-4 font-bold">Vendedor</th>
                <th className="py-3.5 px-4 font-bold">Detalle de Productos</th>
                <th className="py-3.5 px-4 font-bold">Pago</th>
                <th className="py-3.5 px-4 font-bold text-right">Total ($)</th>
                <th className="py-3.5 px-4 font-bold text-center">Ticket TXT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    No hay ventas registradas para el filtro seleccionado.
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-800/50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-cyan-400">
                      {sale.id}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 font-medium">
                      {new Date(sale.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-white">
                      {sale.sellerName}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 max-w-xs">
                      <div className="space-y-0.5">
                        {sale.items.map((item, idx) => (
                          <div key={idx} className="text-[11px] text-slate-300 flex justify-between gap-2">
                            <span className="truncate">
                              {item.quantity}x {item.name}
                            </span>
                            <span className="text-slate-400 shrink-0 font-mono">
                              ${item.subtotal.toLocaleString('es-AR')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-pink-500/20 text-pink-300 border border-pink-500/30">
                        {sale.paymentMethod}
                      </span>
                      {sale.accountHolder && (
                        <div className="text-[10px] text-amber-300 font-semibold mt-1 flex items-center gap-1">
                          <UserCheck className="w-3 h-3 text-amber-400 shrink-0" />
                          <span className="truncate max-w-[120px]" title={sale.accountHolder}>
                            {sale.accountHolder}
                          </span>
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-black text-emerald-400 text-sm">
                      {formatCurrency(sale.total)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleCopyTicket(sale)}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                            copiedId === sale.id
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : 'bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/30'
                          }`}
                          title="Copiar ticket al portapapeles"
                        >
                          {copiedId === sale.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5 text-indigo-400" />
                          )}
                          <span>{copiedId === sale.id ? '¡Copiado!' : 'Copiar'}</span>
                        </button>

                        <button
                          onClick={() => openWhatsAppWithTicket(sale)}
                          className="px-2.5 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                          title="Compartir por WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                          <span>WhatsApp</span>
                        </button>

                        <button
                          onClick={() => downloadTxtTicket(sale)}
                          className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                          title="Descargar ticket en TXT"
                        >
                          <FileText className="w-3.5 h-3.5 text-slate-400" />
                          <span>TXT</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
