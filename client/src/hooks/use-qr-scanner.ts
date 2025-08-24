import { useState, useCallback, useRef } from "react";

interface QRScannerOptions {
  videoElement: HTMLVideoElement | null;
  onResult: (result: string) => void;
  onError: (error: string) => void;
}

export function useQRScanner({ videoElement, onResult, onError }: QRScannerOptions) {
  const [isScanning, setIsScanning] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);

  const startScanning = useCallback(async () => {
    if (!videoElement) {
      onError("Video element not available");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: "environment",
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });
      
      streamRef.current = stream;
      videoElement.srcObject = stream;
      setIsScanning(true);

      // In a real implementation, you would use a QR code scanning library here
      // such as ZXing-js, qr-scanner, or jsQR
      // For demo purposes, we'll simulate QR code detection
      setTimeout(() => {
        // Simulate scanning a QR code after 3 seconds
        onResult("ELEC_LAB_001");
      }, 3000);

    } catch (error) {
      console.error("Error accessing camera:", error);
      onError("Unable to access camera. Please check permissions.");
    }
  }, [videoElement, onResult, onError]);

  const stopScanning = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    if (videoElement) {
      videoElement.srcObject = null;
    }
    
    setIsScanning(false);
  }, [videoElement]);

  return {
    isScanning,
    startScanning,
    stopScanning,
  };
}
