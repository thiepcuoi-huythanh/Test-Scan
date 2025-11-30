import React, { useEffect, useRef, useState } from 'react';
import { Html5QrcodeScanner, Html5QrcodeScanType } from 'html5-qrcode';

interface ScannerProps {
  onScan: (decodedText: string) => void;
  isProcessing: boolean;
}

export const Scanner: React.FC<ScannerProps> = ({ onScan, isProcessing }) => {
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Initialize scanner
    const config = {
      fps: 10,
      qrbox: { width: 250, height: 250 },
      rememberLastUsedCamera: true,
      supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA]
    };

    try {
      const scanner = new Html5QrcodeScanner(
        "reader",
        config,
        /* verbose= */ false
      );
      
      scanner.render(
        (decodedText) => {
          if (!isProcessing) {
            onScan(decodedText);
            // Optional: Pause scanning briefly to prevent duplicate rapid scans
             scanner.pause(true);
             setTimeout(() => scanner.resume(), 2000); 
          }
        },
        (errorMessage) => {
          // parse error, ignore mostly
        }
      );
      
      scannerRef.current = scanner;
    } catch (err) {
      console.error("Failed to initialize scanner", err);
      setError("Camera permission denied or not available.");
    }

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(error => {
          console.error("Failed to clear html5-qrcode scanner. ", error);
        });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onScan]); // Re-initialize only if onScan handler changes identity fundamentally (which it shouldn't)

  return (
    <div className="w-full max-w-md mx-auto overflow-hidden rounded-xl shadow-lg bg-black relative">
      <div id="reader" className="w-full h-full min-h-[300px] bg-black"></div>
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80 text-white p-4 text-center">
          {error}
        </div>
      )}
      {isProcessing && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-10 backdrop-blur-sm">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
          <span className="ml-3 text-white font-medium">Identifying...</span>
        </div>
      )}
    </div>
  );
};