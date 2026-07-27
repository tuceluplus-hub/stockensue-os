import React, { useState } from 'react';
import { Product, CategoryItem } from '../types';
import {
  X,
  RefreshCw,
  Share2,
  Copy,
  Check,
  Upload,
  Download,
  Users,
  Radio,
  FileSpreadsheet,
  QrCode,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

interface SyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  categories: CategoryItem[];
  onSyncTrigger: () => void;
  onImportSyncData: (importedProducts: Product[]) => void;
  lastSyncTime: string | null;
}

export const SyncModal: React.FC<SyncModalProps> = ({
  isOpen,
  onClose,
  products,
  categories,
  onSyncTrigger,
  onImportSyncData,
  lastSyncTime,
}) => {
  const [copied, setCopied] = useState(false);
  const [syncCodeInput, setSyncCodeInput] = useState('');
  const [syncStatusMsg, setSyncStatusMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'live' | 'code' | 'export'>('live');

  if (!isOpen) return null;

  // Generate compact Base64 sync code
  const getSyncCode = () => {
    try {
      const minimalData = products.map((p) => ({
        id: p.id,
        n: p.name,
        b: p.barcode,
        p: p.price,
        s: p.stock,
        m: p.minStock,
        c: p.category,
        sub: p.subcategory,
        d: p.description,
        img: p.imageUrl,
      }));
      return btoa(unescape(encodeURIComponent(JSON.stringify(minimalData))));
    } catch (e) {
      return JSON.stringify(products);
    }
  };

  const handleCopyCode = () => {
    const code = getSyncCode();
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleManualImportCode = () => {
    if (!syncCodeInput.trim()) return;
    try {
      let parsed: any[];
      if (syncCodeInput.trim().startsWith('[')) {
        parsed = JSON.parse(syncCodeInput.trim());
      } else {
        const decoded = decodeURIComponent(escape(atob(syncCodeInput.trim())));
        parsed = JSON.parse(decoded);
      }

      if (Array.isArray(parsed) && parsed.length > 0) {
        // Normalize fields if minimal
        const normalized: Product[] = parsed.map((item: any, index: number) => ({
          id: item.id || `prod-sync-${index}`,
          name: item.n || item.name || 'Producto Sincronizado',
          barcode: item.b || item.barcode || `${Date.now() + index}`,
          price: Number(item.p ?? item.price ?? 0),
          stock: Number(item.s ?? item.stock ?? 0),
          minStock: Number(item.m ?? item.minStock ?? 5),
          category: item.c || item.category || 'JUGUETES',
          subcategory: item.sub || item.subcategory || '',
          description: item.d || item.description || '',
          imageUrl: item.img || item.imageUrl || '',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }));

        onImportSyncData(normalized);
        setSyncStatusMsg('¡Inventario cargado y sincronizado con éxito!');
        setSyncCodeInput('');
      } else {
        setSyncStatusMsg('El código de sincronización no contiene productos válidos.');
      }
    } catch (err) {
      setSyncStatusMsg('Código de sincronización inválido. Revisa el texto pegado.');
    }
  };

  const exportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(products, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `stockENSUEÑOS_inventario_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const exportCSV = () => {
    const headers = ['ID', 'Nombre', 'Categoria', 'Subcategoria', 'CodigoBarras', 'PrecioARS', 'Stock', 'MinStock'];
    const rows = products.map((p) => [
      p.id,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.category}"`,
      `"${p.subcategory || ''}"`,
      `"${p.barcode}"`,
      p.price,
      p.stock,
      p.minStock,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `stockENSUEÑOS_inventario_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleManualBroadcast = () => {
    onSyncTrigger();
    setSyncStatusMsg('¡Se envió la señal de actualización a todos los vendedores en línea!');
    setTimeout(() => setSyncStatusMsg(null), 3000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">Sincronización con Vendedores</h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  En Vivo
                </span>
              </div>
              <p className="text-xs text-slate-400">Comparte cambios de stock y productos con otros dispositivos</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 p-2 gap-1.5">
          <button
            onClick={() => setActiveTab('live')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'live'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Radio className="w-3.5 h-3.5 text-emerald-400" />
            Sincronizar en Vivo
          </button>

          <button
            onClick={() => setActiveTab('code')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'code'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Share2 className="w-3.5 h-3.5" />
            Código / Copia
          </button>

          <button
            onClick={() => setActiveTab('export')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'export'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Archivos
          </button>
        </div>

        {/* Status Toast Banner */}
        {syncStatusMsg && (
          <div className="mx-6 mt-4 p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs flex items-center gap-2 animate-in fade-in">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{syncStatusMsg}</span>
          </div>
        )}

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* TAB 1: LIVE BROADCAST SYNC */}
          {activeTab === 'live' && (
            <div className="space-y-4">
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center shrink-0">
                  <Radio className="w-6 h-6 text-indigo-400 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">Canal de Transmisión Directa</h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Cada vez que guardas o editas un producto, la información se envía automáticamente a las demás pestañas y vendedores conectados.
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-3 bg-slate-950/40 rounded-xl border border-slate-800/60">
                  <span className="text-slate-400">Total de productos listos para compartir:</span>
                  <span className="font-bold text-white">{products.length} artículos</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-950/40 rounded-xl border border-slate-800/60">
                  <span className="text-slate-400">Última emisión realizada:</span>
                  <span className="font-semibold text-emerald-400">
                    {lastSyncTime || 'Hace un momento'}
                  </span>
                </div>
              </div>

              <button
                onClick={handleManualBroadcast}
                className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all active:scale-98"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Sincronizar y Enviar Datos Ahora</span>
              </button>
            </div>
          )}

          {/* TAB 2: COPY / PASTE CODE BETWEEN PHONES */}
          {activeTab === 'code' && (
            <div className="space-y-4">
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    <span>Copiar Código de Inventario Actual</span>
                  </label>
                  <button
                    onClick={handleCopyCode}
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>¡Copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar Código</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-slate-400">
                  Copia este texto y envíaselo por WhatsApp a otro vendedor para que pueda pegarlo en su teléfono o computadora.
                </p>
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-2.5 font-mono text-[10px] text-indigo-300 break-all max-h-20 overflow-y-auto">
                  {getSyncCode()}
                </div>
              </div>

              {/* Paste Code Section */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-3">
                <label className="text-xs font-bold text-slate-200 block">
                  Pegar Código Recibido de otro Vendedor
                </label>
                <textarea
                  rows={2}
                  value={syncCodeInput}
                  onChange={(e) => setSyncCodeInput(e.target.value)}
                  placeholder="Pega aquí el código que te compartieron por mensaje..."
                  className="w-full bg-slate-900 border border-slate-800 text-white rounded-xl p-3 text-xs focus:ring-2 focus:ring-indigo-500 outline-none font-mono"
                />
                <button
                  onClick={handleManualImportCode}
                  disabled={!syncCodeInput.trim()}
                  className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all"
                >
                  <Upload className="w-4 h-4" />
                  <span>Cargar e Importar este Inventario</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: EXPORT FILE DOWNLOADS */}
          {activeTab === 'export' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-400">
                Descarga una copia completa en formato Excel o JSON para enviar por correo o guardar como respaldo de Ensueños.
              </p>

              <button
                onClick={exportCSV}
                className="w-full py-3 px-4 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Exportar Inventario a Excel (.CSV)</span>
              </button>

              <button
                onClick={exportJSON}
                className="w-full py-3 px-4 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4 text-indigo-400" />
                <span>Descargar Copia de Seguridad JSON</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span>Datos seguros localmente en Ensueños</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};
