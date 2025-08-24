import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Space } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface CheckInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenQRScanner: () => void;
}

export default function CheckInModal({ isOpen, onClose, onOpenQRScanner }: CheckInModalProps) {
  const [selectedSpaceId, setSelectedSpaceId] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: spaces = [] } = useQuery<Space[]>({
    queryKey: ["/api/spaces"],
  });

  const checkInMutation = useMutation({
    mutationFn: async (spaceId: string) => {
      const response = await apiRequest("POST", "/api/checkin", { spaceId });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/checkin/current"] });
      toast({
        title: "Checked in successfully",
        description: "You're now checked into the space",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Check-in failed",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleConfirmCheckIn = () => {
    if (!selectedSpaceId) {
      toast({
        title: "No space selected",
        description: "Please select a space to check in",
        variant: "destructive",
      });
      return;
    }
    checkInMutation.mutate(selectedSpaceId);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50">
      <div className="fixed bottom-0 left-0 right-0 bg-surface rounded-t-3xl max-h-[80vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-medium text-text-primary">Check In</h3>
            <button 
              className="p-2 rounded-full hover:bg-gray-100" 
              onClick={onClose}
              data-testid="button-close-checkin-modal"
            >
              <span className="material-icons text-text-secondary">close</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* QR Scanner Option */}
          <div className="mb-6">
            <button 
              className="w-full bg-primary text-white p-4 rounded-2xl flex items-center justify-center space-x-3 hover:bg-primary-dark transition-colors"
              onClick={onOpenQRScanner}
              data-testid="button-open-qr-scanner"
            >
              <span className="material-icons">qr_code_scanner</span>
              <span className="font-medium">Scan QR Code</span>
            </button>
            <p className="text-center text-text-secondary text-sm mt-2">
              Point your camera at the space QR code
            </p>
          </div>

          {/* Divider */}
          <div className="flex items-center my-6">
            <div className="flex-1 border-t border-gray-200"></div>
            <span className="px-3 text-text-secondary text-sm">or</span>
            <div className="flex-1 border-t border-gray-200"></div>
          </div>

          {/* Manual Space Selection */}
          <div>
            <h4 className="font-medium text-text-primary mb-4">Select Your Space</h4>
            <div className="space-y-3">
              {spaces.map((space) => (
                <label 
                  key={space.id} 
                  className="flex items-center p-4 border border-gray-200 rounded-xl hover:bg-gray-50 cursor-pointer"
                  data-testid={`label-space-${space.id}`}
                >
                  <input
                    type="radio"
                    name="space"
                    value={space.id}
                    checked={selectedSpaceId === space.id}
                    onChange={(e) => setSelectedSpaceId(e.target.value)}
                    className="sr-only"
                  />
                  <div className="flex items-center space-x-3 flex-1">
                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                      <span className="material-icons text-text-secondary">{space.icon}</span>
                    </div>
                    <div>
                      <h5 className="font-medium text-text-primary" data-testid={`text-space-name-${space.id}`}>
                        {space.name}
                      </h5>
                      <p className="text-sm text-text-secondary" data-testid={`text-space-location-${space.id}`}>
                        {space.location}
                      </p>
                    </div>
                  </div>
                  <div className="w-5 h-5 border-2 border-gray-300 rounded-full flex items-center justify-center">
                    <div className={`w-2 h-2 bg-primary rounded-full ${selectedSpaceId === space.id ? '' : 'hidden'}`}></div>
                  </div>
                </label>
              ))}
            </div>

            <button 
              className="w-full bg-secondary text-white p-4 rounded-2xl mt-6 font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              onClick={handleConfirmCheckIn}
              disabled={checkInMutation.isPending || !selectedSpaceId}
              data-testid="button-confirm-checkin"
            >
              {checkInMutation.isPending ? "Checking in..." : "Check In to Selected Space"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
