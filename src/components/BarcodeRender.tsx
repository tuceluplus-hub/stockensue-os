import React, { useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';

interface BarcodeRenderProps {
  value: string;
  format?: string;
  width?: number;
  height?: number;
  fontSize?: number;
  displayValue?: boolean;
}

export const BarcodeRender: React.FC<BarcodeRenderProps> = ({
  value,
  format = 'CODE128',
  width = 1.8,
  height = 50,
  fontSize = 14,
  displayValue = true,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (svgRef.current && value) {
      try {
        JsBarcode(svgRef.current, value, {
          format: value.length === 13 ? 'EAN13' : format,
          width,
          height,
          displayValue,
          fontSize,
          margin: 6,
          background: '#ffffff',
          lineColor: '#0f172a',
        });
      } catch (err) {
        // Fallback to standard CODE128 if EAN13 checksum fails
        try {
          JsBarcode(svgRef.current, value, {
            format: 'CODE128',
            width,
            height,
            displayValue,
            fontSize,
            margin: 6,
            background: '#ffffff',
            lineColor: '#0f172a',
          });
        } catch (e) {
          console.error('Failed barcode rendering', e);
        }
      }
    }
  }, [value, format, width, height, fontSize, displayValue]);

  if (!value) return null;

  return (
    <div className="inline-flex flex-col items-center bg-white p-2 rounded-lg border border-slate-200 shadow-xs">
      <svg ref={svgRef} className="max-w-full h-auto" />
    </div>
  );
};
