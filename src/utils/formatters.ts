import { SaleRecord } from '../types';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoString;
  }
}

export function generateRandomBarcode(): string {
  // Generates 13-digit EAN-like barcode starting with 779 (Argentina standard prefix)
  const prefix = '779';
  const middle = Math.floor(100000000 + Math.random() * 900000000).toString();
  return `${prefix}${middle}`;
}

export function generateTicketText(sale: SaleRecord): string {
  return [
    '================================================',
    '        JUGUETERÍA Y REGALERÍA ENSUEÑOS         ',
    '       Ticket de Venta / Comprobante           ',
    '================================================',
    `Fecha/Hora: ${new Date(sale.timestamp).toLocaleString('es-AR')}`,
    `Vendedor:   ${sale.sellerName}`,
    `Comprobante ID: ${sale.id}`,
    `Forma de Pago:  ${sale.paymentMethod}${sale.accountHolder ? ` (Titular: ${sale.accountHolder})` : ''}`,
    '------------------------------------------------',
    'CANT | PRODUCTO                     | P.UNIT   | SUBTOTAL',
    '------------------------------------------------',
    ...sale.items.map((item) => {
      const name = item.name.length > 25 ? item.name.slice(0, 22) + '...' : item.name.padEnd(25, ' ');
      const qty = item.quantity.toString().padStart(4, ' ');
      const unit = formatCurrency(item.price).padStart(8, ' ');
      const sub = formatCurrency(item.subtotal).padStart(10, ' ');
      return `${qty} | ${name} | ${unit} | ${sub}`;
    }),
    '------------------------------------------------',
    `TOTAL A PAGAR:                      ${formatCurrency(sale.total)}`,
    '================================================',
    '     ¡Muchas gracias por su compra en Ensueños!   ',
    '================================================',
  ].join('\n');
}

export async function copyTicketToClipboard(sale: SaleRecord): Promise<boolean> {
  const text = generateTicketText(sale);
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textarea);
      return successful;
    }
  } catch (err) {
    console.error('Error copying ticket:', err);
    return false;
  }
}

export function openWhatsAppWithTicket(sale: SaleRecord): void {
  const text = generateTicketText(sale);
  const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank');
}

/**
 * Formats a raw number string or numeric input into a price input representation
 * with thousand dot separators (e.g., "15000" -> "15.000").
 */
export function formatPriceInput(input: string | number): string {
  if (input === '' || input === null || input === undefined) return '';

  let str = String(input);

  // Strip non-digit and non-comma characters
  const rawDigits = str.replace(/[^0-9,]/g, '');
  if (!rawDigits) return '';

  const parts = rawDigits.split(',');
  const integerDigits = parts[0].replace(/^0+(?=\d)/, ''); // strip leading zeroes unless single zero

  const numVal = parseInt(integerDigits || '0', 10);
  const formattedInt = isNaN(numVal) ? '0' : numVal.toLocaleString('es-AR');

  if (parts.length > 1) {
    const decimalDigits = parts[1].slice(0, 2);
    return `${formattedInt},${decimalDigits}`;
  }

  return formattedInt;
}

/**
 * Parses a formatted price string (e.g. "15.000" or "15.000,50") into a standard number (15000 or 15000.5).
 */
export function parsePriceInput(value: string | number): number {
  if (typeof value === 'number') return isNaN(value) ? 0 : value;
  if (!value) return 0;

  const cleanStr = String(value)
    .replace(/\./g, '')
    .replace(',', '.');

  const parsed = parseFloat(cleanStr);
  return isNaN(parsed) ? 0 : parsed;
}

