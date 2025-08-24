import { useEffect, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useQRScanner } from "@/hooks/use-qr-scanner";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function QRScannerModal({ isOpen, onClose }: QRScannerModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { startScanning, stopScanning, isScanning } = useQRScanner({
    videoElement: videoRef.current,
    onResult: (qrCode) => {
      handleQRCodeResult(qrCode);
    },
    onError: (error) => {
      toast({
        title: "Scanner error",
        description: error,
        variant: "destructive",
      });
    },
  });

  const checkInMutation = useMutation({
    mutationFn: async (qrCode: string) => {
      // First get the space by QR code
      const spaceResponse = await apiRequest("GET", `/api/spaces/qr/${qrCode}`);
      const space = await spaceResponse.json();
      
      // Then check in to that space
      const checkInResponse = await apiRequest("POST", "/api/checkin", { spaceId: space.id });
      return checkInResponse.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/checkin/current"] });
      toast({
        title: "Checked in successfully",
        description: "You're now checked into the space",
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Check-in failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleQRCodeResult = (qrCode: string) => {
    stopScanning();
    checkInMutation.mutate(qrCode);
  };

  useEffect(() => {
    if (isOpen && videoRef.current) {
      startScanning();
    }
    return () => {
      if (isScanning) {
        stopScanning();
      }
    };
  }, [isOpen, startScanning, stopScanning, isScanning]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black">
      <div className="relative w-full h-full">
        {/* Camera Video */}
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          autoPlay
          playsInline
          muted
          data-testid="video-qr-scanner"
        />
        
        {/* Fallback for when camera is not available */}
        {!isScanning && (
          <div className="absolute inset-0 bg-gray-900 flex items-center justify-center">
            <div className="text-white text-center p-6">
              <span className="material-icons text-6xl mb-4">qr_code_scanner</span>
              <p className="text-lg mb-2">Starting camera...</p>
              <p className="text-sm opacity-75">QR code will be detected automatically</p>
              <div className="mt-4">
                <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
              </div>
            </div>
          </div>
        )}
        
        {/* Scanning overlay */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-2 border-white rounded-2xl opacity-50"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-56 h-56 border-t-2 border-primary animate-pulse"></div>
        </div>

        {/* Controls */}
        <div className="absolute top-safe-top left-0 right-0 p-4 flex justify-between items-center z-10">
          <button 
            className="p-3 bg-black bg-opacity-50 text-white rounded-full" 
            onClick={onClose}
            data-testid="button-close-qr-scanner"
          >
            <span className="material-icons">close</span>
          </button>
          <h3 className="text-white font-medium">Scan QR Code</h3>
          <div className="w-12"></div>
        </div>

        {/* Bottom instructions */}
        <div className="absolute bottom-safe-bottom left-0 right-0 p-6 text-center">
          <p className="text-white text-sm bg-black bg-opacity-50 px-4 py-2 rounded-full inline-block">
            {checkInMutation.isPending 
              ? "Checking you in..." 
              : "Point your camera at the QR code on the space"
            }
          </p>
        </div>
      </div>
    </div>
  );
}
