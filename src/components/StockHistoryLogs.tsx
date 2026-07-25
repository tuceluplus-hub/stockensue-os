import React from 'react';
import { StockLog } from '../types';
import { History, TrendingUp, TrendingDown, RefreshCw, Calendar, Package } from 'lucide-react';
import { formatDate } from '../utils/formatters';

interface StockHistoryLogsProps {
  logs: StockLog[];
  onClearLogs: () => void;
}

export const StockHistoryLogs: React.FC<StockHistoryLogsProps> = ({ logs, onClearLogs }) => {
  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-400" />
            Historial de Movimientos de Stock
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Registro cronológico de entradas, ventas y ajustes de mercadería
          </p>
        </div>

        {logs.length > 0 && (
          <button
            onClick={() => {
              if (confirm('¿Vaciar el historial de movimientos de stock?')) onClearLogs();
            }}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 rounded-lg text-xs transition-colors"
          >
            Vaciar Registro
          </button>
        )}
      </div>

      {logs.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-400 space-y-2">
          <Package className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-sm">No hay movimientos registrados aún.</p>
          <p className="text-xs text-slate-500">Los cambios de stock realizados se registrarán aquí automáticamente.</p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="divide-y divide-slate-800/80">
            {logs.map((log) => (
              <div key={log.id} className="p-4 flex items-center justify-between gap-4 hover:bg-slate-800/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      log.type === 'ingreso'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : log.type === 'venta'
                        ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                        : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                    }`}
                  >
                    {log.type === 'ingreso' ? (
                      <TrendingUp className="w-4 h-4" />
                    ) : log.type === 'venta' ? (
                      <TrendingDown className="w-4 h-4" />
                    ) : (
                      <RefreshCw className="w-4 h-4" />
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs sm:text-sm font-semibold text-white">{log.productName}</h4>
                    <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                      <span className="capitalize font-medium text-slate-300">
                        {log.type === 'ingreso' ? 'Entrada de Mercadería' : log.type === 'venta' ? 'Venta de Producto' : 'Ajuste Manual'}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1 text-slate-500">
                        <Calendar className="w-3 h-3" />
                        {formatDate(log.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <div className={`text-sm font-bold ${
                    log.type === 'ingreso' ? 'text-emerald-400' : log.type === 'venta' ? 'text-red-400' : 'text-indigo-400'
                  }`}>
                    {log.type === 'ingreso' ? `+${log.amount}` : log.type === 'venta' ? `-${log.amount}` : log.amount} un.
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    Stock: {log.previousStock} → {log.newStock}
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
