import React, { useState } from 'react';
import { Product, SaleItem, SaleRecord, AppUser } from '../types';
import {
  ShoppingCart,
  Scan,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  FileText,
  Printer,
  Search,
  Sparkles,
  DollarSign,
  CreditCard,
  Building,
  QrCode,
  UserCheck,
  X,
  AlertCircle,
  Copy,
  Check,
  MessageCircle,
  Send,
  PackagePlus
} from 'lucide-react';
import {
  formatCurrency,
  generateTicketText,
  copyTicketToClipboard,
  openWhatsAppWithTicket,
  formatPriceInput,
  parsePriceInput
} from '../utils/formatters';

interface PosSalesViewProps {
  products: Product[];
  currentUser: AppUser | null;
  onConfirmSale: (sale: SaleRecord) => void;
  onOpenBarcodeScanner: () => void;
  scannedBarcode?: string | null;
}

export const PosSalesView: React.FC<PosSalesViewProps> = ({
  products,
  currentUser,
  onConfirmSale,
  onOpenBarcodeScanner,
  scannedBarcode,
}) => {
  const [cart, setCart] = useState<SaleItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Efectivo' | 'Débito' | 'Crédito' | 'Transferencia' | 'MercadoPago' | 'En Cuenta'>('Efectivo');
  const [accountHolder, setAccountHolder] = useState('');
  const [autoCopyClipboard, setAutoCopyClipboard] = useState(true);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [lastCompletedSale, setLastCompletedSale] = useState<SaleRecord | null>(null);
  const [copiedStatus, setCopiedStatus] = useState(false);

  // Manual item state
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [manualItemName, setManualItemName] = useState('');
  const [manualItemPrice, setManualItemPrice] = useState('');
  const [manualItemQty, setManualItemQty] = useState(1);

  const handleAddManualItem = (e: React.FormEvent) => {
    e.preventDefault();
    const nameTrimmed = manualItemName.trim();
    const priceNum = parsePriceInput(manualItemPrice);
    const qtyNum = parseInt(String(manualItemQty), 10);

    if (!nameTrimmed) {
      alert('Por favor ingresa el nombre del artículo.');
      return;
    }
    if (isNaN(priceNum) || priceNum <= 0) {
      alert('Por favor ingresa un precio válido mayor a 0.');
      return;
    }
    if (isNaN(qtyNum) || qtyNum < 1) {
      alert('La cantidad debe ser al menos 1.');
      return;
    }

    const newManualItem: SaleItem = {
      productId: `manual-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      name: nameTrimmed,
      barcode: 'MANUAL',
      price: priceNum,
      quantity: qtyNum,
      subtotal: priceNum * qtyNum,
    };

    setCart((prev) => [...prev, newManualItem]);

    // Reset form & close modal
    setManualItemName('');
    setManualItemPrice('');
    setManualItemQty(1);
    setIsManualModalOpen(false);
  };


  // Auto-add scanned product to cart if scannedBarcode changes
  React.useEffect(() => {
    if (scannedBarcode) {
      const match = products.find((p) => p.barcode === scannedBarcode);
      if (match) {
        addToCart(match);
      } else {
        alert(`No se encontró ningún producto registrado con el código: ${scannedBarcode}`);
      }
    }
  }, [scannedBarcode]);

  // Filter products for quick search picker
  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.barcode.includes(searchQuery) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      alert(`El producto "${product.name}" no tiene stock disponible.`);
      return;
    }

    setCart((prevCart) => {
      const existingIndex = prevCart.findIndex((item) => item.productId === product.id);
      if (existingIndex > -1) {
        const existingItem = prevCart[existingIndex];
        if (existingItem.quantity >= product.stock) {
          alert(`Límite alcanzado: solo hay ${product.stock} unidades en stock.`);
          return prevCart;
        }
        const updated = [...prevCart];
        const newQty = existingItem.quantity + 1;
        updated[existingIndex] = {
          ...existingItem,
          quantity: newQty,
          subtotal: newQty * existingItem.price,
        };
        return updated;
      } else {
        return [
          ...prevCart,
          {
            productId: product.id,
            name: product.name,
            barcode: product.barcode,
            price: product.price,
            quantity: 1,
            subtotal: product.price,
          },
        ];
      }
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    const prod = products.find((p) => p.id === productId);
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.productId === productId) {
            const newQty = item.quantity + delta;
            if (newQty <= 0) return null; // remove
            if (prod && newQty > prod.stock) {
              alert(`Solo hay ${prod.stock} unidades en stock.`);
              return item;
            }
            return {
              ...item,
              quantity: newQty,
              subtotal: newQty * item.price,
            };
          }
          return item;
        })
        .filter(Boolean) as SaleItem[]
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.subtotal, 0);

  // Generate downloadable formatted TXT receipt ticket
  const generateTxtTicket = (sale: SaleRecord) => {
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

  const handleManualCopy = async (sale: SaleRecord) => {
    const success = await copyTicketToClipboard(sale);
    if (success) {
      setCopiedStatus(true);
      setTimeout(() => setCopiedStatus(false), 3000);
    } else {
      alert('No se pudo copiar el ticket al portapapeles.');
    }
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;

    if (paymentMethod === 'En Cuenta' && !accountHolder.trim()) {
      alert('Por favor especifica el nombre de la persona titular de la cuenta antes de confirmar la venta.');
      return;
    }

    const newSale: SaleRecord = {
      id: `VENTA-${Date.now().toString().slice(-6)}`,
      sellerId: currentUser?.id || 'vendedor-general',
      sellerName: currentUser?.name || 'Vendedor Ensueños',
      items: cart,
      total: cartTotal,
      paymentMethod: paymentMethod,
      accountHolder: paymentMethod === 'En Cuenta' ? accountHolder.trim() : undefined,
      timestamp: new Date().toISOString(),
    };

    // Trigger parent state update (stock deduction & sales history log)
    onConfirmSale(newSale);

    // Auto-copy to clipboard if option selected
    if (autoCopyClipboard) {
      const isCopied = await copyTicketToClipboard(newSale);
      if (isCopied) {
        setCopiedStatus(true);
        setTimeout(() => setCopiedStatus(false), 3000);
      }
    }

    // Generate ticket file download
    generateTxtTicket(newSale);

    setLastCompletedSale(newSale);
    setIsSuccessModalOpen(true);
    setCart([]);
    setAccountHolder('');
  };


  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Banner / Title */}
      <div className="bg-gradient-to-r from-pink-900/40 via-purple-900/40 to-cyan-900/40 border border-pink-500/30 rounded-3xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-pink-500/10 rounded-full blur-3xl -z-10" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-pink-400 uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
              <span>Terminal de Ventas / POS</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Registrar Nueva Venta</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Escanea productos, arma la lista del cliente y genera el comprobante en archivo de texto (.TXT)
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => setIsManualModalOpen(true)}
              className="px-4 py-3 bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/30 text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-indigo-600/30 transition-all active:scale-95 cursor-pointer"
            >
              <PackagePlus className="w-5 h-5 text-amber-300" />
              <span>+ Artículo Manual</span>
            </button>

            <button
              onClick={onOpenBarcodeScanner}
              className="px-4 py-3 bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white rounded-2xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-pink-600/30 transition-all active:scale-95 cursor-pointer"
            >
              <Scan className="w-5 h-5 text-amber-300" />
              <span>Escanear con Cámara</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Products Search (Left) & Shopping Cart (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Product Selection Catalog */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-4 shadow-xl space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por nombre, código de barras o categoría..."
                className="w-full bg-slate-950/90 border border-slate-800 text-white rounded-2xl pl-10 pr-4 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-pink-500 outline-none"
              />
            </div>

            {/* Product Cards List */}
            <div className="max-h-[500px] overflow-y-auto space-y-2.5 pr-1">
              {filteredProducts.length === 0 ? (
                <div className="p-8 text-center text-slate-500 space-y-2">
                  <AlertCircle className="w-8 h-8 mx-auto text-slate-600" />
                  <p className="text-xs font-semibold">No se encontraron productos que coincidan.</p>
                </div>
              ) : (
                filteredProducts.map((p) => {
                  const inCartQty = cart.find((item) => item.productId === p.id)?.quantity || 0;
                  const isOutOfStock = p.stock <= 0;

                  return (
                    <div
                      key={p.id}
                      onClick={() => !isOutOfStock && addToCart(p)}
                      className={`group p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                        isOutOfStock
                          ? 'bg-slate-950/40 border-slate-800/50 opacity-50 cursor-not-allowed'
                          : 'bg-slate-900/90 hover:bg-slate-800/90 border-slate-800 hover:border-pink-500/40 shadow-sm'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 shrink-0 overflow-hidden flex items-center justify-center">
                          {p.imageUrl ? (
                            <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                          ) : (
                            <Sparkles className="w-5 h-5 text-pink-400/50" />
                          )}
                        </div>
                        <div>
                          <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-pink-300 transition-colors">
                            {p.name}
                          </h4>
                          <div className="flex items-center gap-2 mt-0.5 text-[11px]">
                            <span className="font-mono text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded-md border border-cyan-800/50">
                              {p.barcode}
                            </span>
                            <span className="text-slate-400">{p.category}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-sm font-extrabold text-emerald-400">
                          {formatCurrency(p.price)}
                        </p>
                        <div className="flex items-center justify-end gap-1.5 mt-0.5">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              p.stock > p.minStock
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : p.stock > 0
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-rose-500/20 text-rose-300'
                            }`}
                          >
                            {p.stock > 0 ? `Stock: ${p.stock}` : 'Sin Stock'}
                          </span>
                          {inCartQty > 0 && (
                            <span className="text-[10px] font-bold bg-pink-500 text-white px-2 py-0.5 rounded-full">
                              +{inCartQty} en carrito
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Active Shopping Cart Ticket */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-2xl flex flex-col h-full space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-pink-500/20 text-pink-400 border border-pink-500/30 flex items-center justify-center">
                  <ShoppingCart className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-white">Carrito de Venta</h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsManualModalOpen(true)}
                  className="px-2.5 py-1 bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/30 text-indigo-300 rounded-xl text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                  title="Agregar artículo manual o no registrado"
                >
                  <PackagePlus className="w-3.5 h-3.5 text-amber-400" />
                  <span>+ Manual</span>
                </button>
                <span className="text-xs text-slate-400 font-medium">
                  {cart.length} {cart.length === 1 ? 'artículo' : 'artículos'}
                </span>
              </div>
            </div>

            {/* Cart Items List */}
            <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1 flex-1">
              {cart.length === 0 ? (
                <div className="p-8 text-center text-slate-500 space-y-3">
                  <ShoppingCart className="w-10 h-10 mx-auto text-slate-700" />
                  <p className="text-xs font-semibold">El carrito está vacío.</p>
                  <p className="text-[11px] text-slate-600">
                    Escanea un código de barras, selecciona de la lista o presiona <strong className="text-indigo-400">+ Manual</strong> para ingresar un item personalizado.
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.productId}
                    className="p-3 bg-slate-950/80 border border-slate-800 rounded-2xl flex items-center justify-between gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-slate-200 truncate">{item.name}</h4>
                      <p className="text-[11px] text-emerald-400 font-semibold">
                        {formatCurrency(item.price)} c/u
                      </p>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1">
                        <button
                          onClick={() => updateQuantity(item.productId, -1)}
                          className="w-6 h-6 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-7 text-center font-bold text-xs text-white">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.productId, 1)}
                          className="w-6 h-6 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <p className="text-xs font-black text-white w-20 text-right">
                        {formatCurrency(item.subtotal)}
                      </p>

                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="text-slate-500 hover:text-rose-400 p-1 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Payment Method Selector */}
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <label className="text-xs font-bold text-slate-300 block">Forma de Pago</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {[
                  { id: 'Efectivo', icon: DollarSign },
                  { id: 'Débito', icon: CreditCard },
                  { id: 'Crédito', icon: CreditCard },
                  { id: 'Transferencia', icon: Building },
                  { id: 'MercadoPago', icon: QrCode },
                  { id: 'En Cuenta', icon: UserCheck },
                ].map((pm) => {
                  const Icon = pm.icon;
                  const isSelected = paymentMethod === pm.id;
                  return (
                    <button
                      key={pm.id}
                      onClick={() => setPaymentMethod(pm.id as any)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                        isSelected
                          ? 'bg-pink-600 text-white border border-pink-400/50 shadow-md shadow-pink-600/20'
                          : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="truncate">{pm.id}</span>
                    </button>
                  );
                })}
              </div>

              {/* Conditional Input for 'En Cuenta' */}
              {paymentMethod === 'En Cuenta' && (
                <div className="pt-2 animate-in fade-in space-y-1">
                  <label className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-amber-400" />
                    <span>Titular de la Cuenta *</span>
                  </label>
                  <input
                    type="text"
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    placeholder="Escribe el nombre y apellido del titular..."
                    className="w-full bg-slate-950 border border-amber-500/50 text-white rounded-xl px-3 py-2 text-xs focus:ring-2 focus:ring-amber-500 outline-none placeholder:text-slate-600"
                    required
                  />
                  {!accountHolder.trim() && (
                    <p className="text-[10px] text-amber-400/80 italic">
                      * Requerido para registrar la venta a nombre de la persona
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Total Summary & Confirm Button */}
            <div className="pt-3 border-t border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-slate-300">
                <span className="text-xs font-semibold">Total a Cobrar:</span>
                <span className="text-2xl font-black text-emerald-400">{formatCurrency(cartTotal)}</span>
              </div>

              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-400 hover:text-slate-200 transition-colors select-none">
                <input
                  type="checkbox"
                  checked={autoCopyClipboard}
                  onChange={(e) => setAutoCopyClipboard(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-700 bg-slate-900 text-indigo-500 focus:ring-indigo-500/40"
                />
                <span>Copiar ticket al portapapeles automáticamente</span>
              </label>

              <button
                onClick={handleCheckout}
                disabled={cart.length === 0}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 disabled:opacity-50 text-white rounded-2xl text-sm font-black flex items-center justify-center gap-2 shadow-xl shadow-emerald-600/20 transition-all active:scale-98 cursor-pointer"
              >
                <Printer className="w-5 h-5" />
                <span>Confirmar Venta y Descargar Ticket TXT</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* SUCCESS MODAL AFTER SALE */}
      {isSuccessModalOpen && lastCompletedSale && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 max-w-md w-full shadow-2xl text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10 animate-bounce" />
            </div>

            <div>
              <h3 className="text-xl font-extrabold text-white">¡Venta Registrada con Éxito!</h3>
              <p className="text-xs text-slate-400 mt-1">
                Se ha descontado el stock correspondiente y generado el comprobante.
              </p>
            </div>

            {copiedStatus && (
              <div className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 rounded-xl p-2.5 text-xs font-semibold flex items-center justify-center gap-2 animate-in fade-in">
                <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>¡Ticket copiado al portapapeles! Listo para pegar en WhatsApp o SMS.</span>
              </div>
            )}

            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-left space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Comprobante:</span>
                <span className="font-mono text-cyan-300 font-bold">{lastCompletedSale.id}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Vendedor:</span>
                <span className="text-white font-semibold">{lastCompletedSale.sellerName}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Forma de Pago:</span>
                <span className="text-pink-300 font-semibold">{lastCompletedSale.paymentMethod}</span>
              </div>
              {lastCompletedSale.accountHolder && (
                <div className="flex justify-between text-slate-400">
                  <span>Titular de Cuenta:</span>
                  <span className="text-amber-300 font-bold">{lastCompletedSale.accountHolder}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-200 pt-2 border-t border-slate-800 font-bold text-sm">
                <span>Total:</span>
                <span className="text-emerald-400">{formatCurrency(lastCompletedSale.total)}</span>
              </div>
            </div>

            {/* Direct Copy & WhatsApp Share Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleManualCopy(lastCompletedSale)}
                className="py-2.5 bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {copiedStatus ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-indigo-400" />}
                <span>{copiedStatus ? '¡Copiado!' : 'Copiar Ticket'}</span>
              </button>

              <button
                onClick={() => openWhatsAppWithTicket(lastCompletedSale)}
                className="py-2.5 bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-500/40 text-emerald-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                <span>Enviar por WhatsApp</span>
              </button>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => generateTxtTicket(lastCompletedSale)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <FileText className="w-4 h-4 text-indigo-400" />
                <span>Descargar TXT</span>
              </button>
              <button
                onClick={() => setIsSuccessModalOpen(false)}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Nueva Venta
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Agregar Artículo Manual */}
      {isManualModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[110] flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-indigo-500/30 rounded-3xl p-6 max-w-md w-full shadow-2xl relative animate-in zoom-in-95 space-y-4">
            <button
              onClick={() => setIsManualModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center shrink-0">
                <PackagePlus className="w-5 h-5 text-amber-300" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Agregar Artículo Manual</h3>
                <p className="text-xs text-slate-400">
                  Ingresa un producto no registrado o servicio para la venta actual.
                </p>
              </div>
            </div>

            <form onSubmit={handleAddManualItem} className="space-y-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Nombre del Artículo *
                </label>
                <input
                  type="text"
                  value={manualItemName}
                  onChange={(e) => setManualItemName(e.target.value)}
                  placeholder="ej. Juguete varios, Moño especial, Peluche..."
                  className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  required
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Cantidad *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={manualItemQty}
                    onChange={(e) => setManualItemQty(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Precio Unitario ($ ARS) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xs">$</span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={manualItemPrice}
                      onChange={(e) => setManualItemPrice(formatPriceInput(e.target.value))}
                      placeholder="0"
                      className="w-full bg-slate-950 border border-slate-800 text-emerald-400 font-bold rounded-xl pl-7 pr-3.5 py-2.5 text-xs sm:text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Quick Price Presets */}
              <div className="space-y-1">
                <span className="text-[10px] font-semibold text-slate-400">Atajos rápidos de precio:</span>
                <div className="flex flex-wrap gap-1.5">
                  {[500, 1000, 2000, 5000, 10000, 20000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setManualItemPrice(formatPriceInput(preset))}
                      className="px-2 py-1 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-lg text-[10px] font-bold border border-slate-700/50 transition-colors cursor-pointer"
                    >
                      +${preset.toLocaleString('es-AR')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Total Preview */}
              {manualItemName.trim() && parsePriceInput(manualItemPrice) > 0 && (
                <div className="bg-slate-950/80 border border-indigo-500/20 rounded-xl p-3 flex justify-between items-center text-xs">
                  <span className="text-slate-400">Subtotal a sumar:</span>
                  <span className="text-emerald-400 font-extrabold text-sm">
                    {formatCurrency(parsePriceInput(manualItemPrice) * manualItemQty)}
                  </span>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsManualModalOpen(false)}
                  className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Agregar al Carrito</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
