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

      // For demo purposes, we'll simulate QR code detection immediately
      // In a real implementation, you would use a QR code scanning library here
      // such as ZXing-js, qr-scanner, or jsQR
      setTimeout(() => {
        // Simulate scanning a QR code after 2 seconds
        onResult("ELEC_LAB_001");
      }, 2000);

    } catch (error) {
      console.error("Error accessing camera:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      if (errorMessage.includes("Permission denied")) {
        onError("Camera permission denied. Please enable camera access in your browser settings.");
      } else if (errorMessage.includes("NotFoundError") || errorMessage.includes("DevicesNotFoundError")) {
        onError("No camera found. Please connect a camera and try again.");
      } else {
        onError(`Camera error: ${errorMessage}. Please check your camera and try again.`);
      }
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
