import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { Camera, X, Volume2, Flashlight, Upload, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';
import { playScanBeep } from '../utils/audio';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (barcode: string) => void;
  title?: string;
  sampleBarcodes?: { name: string; barcode: string }[];
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  isOpen,
  onClose,
  onScanSuccess,
  title = 'Escanear Código de Barras',
  sampleBarcodes = [],
}) => {
  const [activeTab, setActiveTab] = useState<'camera' | 'upload' | 'manual'>('camera');
  const [manualInput, setManualInput] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const html5QrcodeRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerId = 'interactive-barcode-scanner';

  useEffect(() => {
    if (!isOpen) {
      stopScanner();
      return;
    }

    if (activeTab === 'camera') {
      startCameraScanner();
    } else {
      stopScanner();
    }

    return () => {
      stopScanner();
    };
  }, [isOpen, activeTab, selectedCameraId]);

  const startCameraScanner = async () => {
    setErrorMessage(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setErrorMessage('Tu navegador no soporta acceso a la cámara. Puedes ingresar el código manualmente o subir una foto.');
        setIsScanning(false);
        return;
      }

      // 1. Explicitly request camera permission first to trigger browser prompt on mobile & iOS
      let tempStream: MediaStream | null = null;
      try {
        tempStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } }
        });
        // Immediately release stream so Html5Qrcode can bind the camera track
        tempStream.getTracks().forEach(track => track.stop());
      } catch (permErr) {
        console.warn('Initial camera permission request warning:', permErr);
      }

      // 2. Retrieve available camera devices if possible
      let devices: { id: string; label: string }[] = [];
      try {
        devices = await Html5Qrcode.getCameras();
        if (devices && devices.length > 0) {
          setCameras(devices);
        }
      } catch (camErr) {
        console.warn('getCameras error:', camErr);
      }

      if (html5QrcodeRef.current) {
        await stopScanner();
      }

      const html5Qrcode = new Html5Qrcode(scannerContainerId, {
        formatsToSupport: [
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.QR_CODE,
        ],
        verbose: false,
      });

      html5QrcodeRef.current = html5Qrcode;

      // 3. Select camera target: specific ID, rear camera, or default facingMode
      let cameraConfig: string | { facingMode: string } = { facingMode: 'environment' };

      if (selectedCameraId) {
        cameraConfig = selectedCameraId;
      } else if (devices && devices.length > 0) {
        const rearCam = devices.find(d =>
          d.label.toLowerCase().includes('back') ||
          d.label.toLowerCase().includes('rear') ||
          d.label.toLowerCase().includes('trasera') ||
          d.label.toLowerCase().includes('posterior')
        );
        const chosenId = rearCam ? rearCam.id : devices[0].id;
        setSelectedCameraId(chosenId);
        cameraConfig = chosenId;
      }

      await html5Qrcode.start(
        cameraConfig,
        {
          fps: 15,
          qrbox: { width: 260, height: 160 },
          aspectRatio: 1.5,
        },
        (decodedText) => {
          if (soundEnabled) playScanBeep();
          stopScanner();
          onScanSuccess(decodedText.trim());
        },
        () => {
          // ignore frame parse errors
        }
      );
      setIsScanning(true);
    } catch (err: unknown) {
      console.warn('Camera start error:', err);
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('NotAllowedError') || msg.includes('Permission') || msg.includes('denied')) {
        setErrorMessage('Permiso de cámara denegado. Revisa que el navegador tenga permiso para acceder a la cámara.');
      } else if (msg.includes('NotFoundError') || msg.includes('DevicesNotFoundError')) {
        setErrorMessage('No se encontró ninguna cámara disponible.');
      } else if (msg.includes('NotReadableError') || msg.includes('TrackStartError')) {
        setErrorMessage('La cámara está en uso por otra app. Ciérrala y vuelve a intentar.');
      } else {
        setErrorMessage('No se pudo acceder a la cámara. Intenta el botón reintentar o usa la entrada manual / subir foto.');
      }
      setIsScanning(false);
    }
  };

  const stopScanner = async () => {
    if (html5QrcodeRef.current) {
      try {
        if (html5QrcodeRef.current.isScanning) {
          await html5QrcodeRef.current.stop();
        }
        html5QrcodeRef.current.clear();
      } catch (e) {
        console.warn('Error stopping html5Qrcode:', e);
      }
      html5QrcodeRef.current = null;
    }
    setIsScanning(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    try {
      const html5Qrcode = new Html5Qrcode('file-scanner-temp', { verbose: false });
      const decodedText = await html5Qrcode.scanFile(file, true);
      if (soundEnabled) playScanBeep();
      onScanSuccess(decodedText.trim());
    } catch {
      setErrorMessage('No se detectó ningún código de barras legible en la imagen.');
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    if (soundEnabled) playScanBeep();
    onScanSuccess(manualInput.trim());
    setManualInput('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">{title}</h3>
              <p className="text-xs text-slate-400">Escanea con celular, compu o selecciona archivo</p>
            </div>
          </div>
          <button
            onClick={() => {
              stopScanner();
              onClose();
            }}
            className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 bg-slate-950/50 p-1.5 gap-1">
          <button
            onClick={() => setActiveTab('camera')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-2 transition-all ${
              activeTab === 'camera'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            Cámara
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-2 transition-all ${
              activeTab === 'upload'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            Subir Foto
          </button>
          <button
            onClick={() => setActiveTab('manual')}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-2 transition-all ${
              activeTab === 'manual'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Manual
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1">
          {/* Sound feedback toggle */}
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span className="flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
              Sonido al detectar:
            </span>
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                soundEnabled ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' : 'bg-slate-800 text-slate-500'
              }`}
            >
              {soundEnabled ? 'Activado 🔔' : 'Silencio 🔇'}
            </button>
          </div>

          {/* TAB 1: CAMERA SCANNER */}
          {activeTab === 'camera' && (
            <div className="space-y-3">
              {cameras.length > 1 && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400 whitespace-nowrap">Cámara:</span>
                  <select
                    value={selectedCameraId}
                    onChange={(e) => setSelectedCameraId(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    {cameras.map((cam) => (
                      <option key={cam.id} value={cam.id}>
                        {cam.label || `Cámara ${cam.id}`}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800 min-h-[260px] flex items-center justify-center">
                <div id={scannerContainerId} className="w-full h-full min-h-[260px]"></div>

                {!isScanning && !errorMessage && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 text-slate-400 space-y-2 p-4 text-center">
                    <RefreshCw className="w-8 h-8 animate-spin text-indigo-500" />
                    <p className="text-xs">Iniciando cámara...</p>
                  </div>
                )}

                {errorMessage && (
                  <div className="absolute inset-0 bg-slate-950/95 p-6 flex flex-col items-center justify-center text-center space-y-3">
                    <AlertCircle className="w-10 h-10 text-amber-400" />
                    <p className="text-xs text-amber-200 max-w-xs">{errorMessage}</p>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={startCameraScanner}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Reintentar Cámara
                      </button>
                      <button
                        onClick={() => setActiveTab('manual')}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-medium transition-colors"
                      >
                        Ingresar Manual
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-center text-slate-400">
                Apunta el código de barras (EAN-13, EAN-8, CODE128) al centro de la recuadro.
              </p>
            </div>
          )}

          {/* TAB 2: UPLOAD IMAGE */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <div id="file-scanner-temp" className="hidden"></div>
              <div className="border-2 border-dashed border-slate-800 hover:border-indigo-500/50 bg-slate-950/50 rounded-2xl p-8 text-center space-y-3 transition-colors cursor-pointer relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <div className="w-12 h-12 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-200">Sube una foto del producto o código</p>
                  <p className="text-xs text-slate-500 mt-1">Soporta imágenes JPG, PNG, WEBP tomadas con tu celular</p>
                </div>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MANUAL INPUT */}
          {activeTab === 'manual' && (
            <form onSubmit={handleManualSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Ingresa o pega el código de barras
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={manualInput}
                    onChange={(e) => setManualInput(e.target.value)}
                    placeholder="Ej: 7791234567890"
                    autoFocus
                    className="flex-1 bg-slate-950 border border-slate-800 text-white rounded-xl px-3.5 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none font-mono"
                  />
                  <button
                    type="submit"
                    disabled={!manualInput.trim()}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-all"
                  >
                    Buscar
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* SAMPLE QUICK BARCODES FOR DEMO & TESTING */}
          {sampleBarcodes.length > 0 && (
            <div className="pt-3 border-t border-slate-800/80">
              <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Códigos de prueba (click para probar búsqueda):</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {sampleBarcodes.map((item) => (
                  <button
                    key={item.barcode}
                    onClick={() => {
                      if (soundEnabled) playScanBeep();
                      onScanSuccess(item.barcode);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700/60 text-[11px] text-slate-300 flex items-center gap-1.5 transition-colors font-mono"
                  >
                    <span className="text-indigo-400 font-semibold">{item.barcode}</span>
                    <span className="text-slate-400 text-[10px] truncate max-w-[110px]">({item.name})</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
