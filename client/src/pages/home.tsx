import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AppHeader from "@/components/app-header";
import BottomNavigation from "@/components/bottom-navigation";
import FloatingActionButton from "@/components/floating-action-button";
import CheckInModal from "@/components/check-in-modal";
import QRScannerModal from "@/components/qr-scanner-modal";
import ToolReservationModal from "@/components/tool-reservation-modal";
import { Button } from "@/components/ui/button";
import { CheckInWithSpace, ReservationWithTool, User } from "@shared/schema";
import { format } from "date-fns";
import { useLocationCheckIn } from "@/hooks/use-location-checkin";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import LocationStatusIndicator from "@/components/location-status-indicator";

export default function Home() {
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const [showReservationModal, setShowReservationModal] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const locationCheckIn = useLocationCheckIn();

  const { data: user } = useQuery<User>({
    queryKey: ["/api/user"],
  });

  const { data: currentCheckIn } = useQuery<CheckInWithSpace | null>({
    queryKey: ["/api/checkin/current"],
  });

  const { data: reservations = [] } = useQuery<ReservationWithTool[]>({
    queryKey: ["/api/reservations"],
  });

  const handleCheckIn = () => {
    setShowCheckInModal(true);
  };

  const handleReserveTool = () => {
    setShowReservationModal(true);
  };

  const handleQuickCheckIn = () => {
    setShowQRScanner(true);
  };

  const checkOutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/checkout");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/checkin/current"] });
      toast({
        title: "Checked out successfully",
        description: "You've been checked out of the space",
      });
    },
    onError: () => {
      toast({
        title: "Checkout failed",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  // Auto-start location tracking when component mounts
  useEffect(() => {
    if (!locationCheckIn.isTracking && locationCheckIn.permissionStatus === 'unknown') {
      // Ask user if they want to enable location-based features
      const enableLocation = window.confirm(
        "Enable location-based features? This will automatically remind you to check in when you arrive and check out when you leave."
      );
      if (enableLocation) {
        locationCheckIn.startTracking();
      }
    }
  }, []);

  const handleManualCheckOut = () => {
    checkOutMutation.mutate();
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-text-secondary">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 pt-safe-top bg-background">
      <AppHeader user={user} />
      
      <main className="px-4 py-6">
        {/* Welcome Section */}
        <div className="mb-6">
          <h2 className="text-2xl font-light text-text-primary mb-1">
            Welcome back, <span className="font-medium">{user.firstName}</span>
          </h2>
          <p className="text-text-secondary text-sm">Ready to create something awesome today?</p>
        </div>

        {/* Quick Actions */}
        <section className="mb-8">
          <h3 className="text-lg font-medium text-text-primary mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            {/* Check In Card */}
            <div 
              className="bg-surface p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer"
              onClick={handleCheckIn}
              data-testid="card-checkin"
            >
              <div className="flex flex-col items-center text-center space-y-3">
                <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                  <span className="material-icons text-white">login</span>
                </div>
                <div>
                  <h4 className="font-medium text-text-primary">Check In</h4>
                  <p className="text-xs text-text-secondary mt-1">Scan QR or select space</p>
                </div>
              </div>
            </div>

            {/* Reserve Tool Card */}
            <div 
              className="bg-surface p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer"
              onClick={handleReserveTool}
              data-testid="card-reserve-tool"
            >
              <div className="flex flex-col items-center text-center space-y-3">
                <div className="w-12 h-12 bg-secondary rounded-xl flex items-center justify-center">
                  <span className="material-icons text-white">build_circle</span>
                </div>
                <div>
                  <h4 className="font-medium text-text-primary">Reserve Tool</h4>
                  <p className="text-xs text-text-secondary mt-1">Book equipment</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Current Status */}
        <section className="mb-8">
          <h3 className="text-lg font-medium text-text-primary mb-4">Current Status</h3>
          <div className="bg-surface rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {currentCheckIn ? (
              <div className="p-4 bg-green-50 border-l-4 border-secondary">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-secondary rounded-full"></div>
                    <div>
                      <p className="font-medium text-text-primary" data-testid="text-checkin-location">
                        Checked into {currentCheckIn.space.name}
                      </p>
                      <p className="text-sm text-text-secondary" data-testid="text-checkin-time">
                        Since {format(new Date(currentCheckIn.checkInTime!), "h:mm a")}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="border-secondary text-secondary hover:bg-secondary hover:text-white"
                    onClick={handleManualCheckOut}
                    disabled={checkOutMutation.isPending}
                    data-testid="button-checkout"
                  >
                    {checkOutMutation.isPending ? "Checking out..." : "Check Out"}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="p-4 border-l-4 border-gray-300">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                  <div>
                    <p className="font-medium text-text-primary">Not checked in</p>
                    <p className="text-sm text-text-secondary">Check in to start using the space</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Upcoming Reservations */}
        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-text-primary">Upcoming Reservations</h3>
            <button 
              className="text-primary text-sm font-medium"
              data-testid="button-view-all-reservations"
            >
              View All
            </button>
          </div>
          
          {reservations.length > 0 ? (
            <div className="space-y-3">
              {reservations.slice(0, 2).map((reservation) => (
                <div 
                  key={reservation.id} 
                  className="bg-surface p-4 rounded-xl shadow-sm border border-gray-100"
                  data-testid={`card-reservation-${reservation.id}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-accent bg-opacity-10 rounded-lg flex items-center justify-center">
                        <span className="material-icons text-accent text-sm">
                          {reservation.tool.icon}
                        </span>
                      </div>
                      <div>
                        <h4 className="font-medium text-text-primary" data-testid={`text-tool-name-${reservation.id}`}>
                          {reservation.tool.name}
                        </h4>
                        <p className="text-sm text-text-secondary" data-testid={`text-reservation-time-${reservation.id}`}>
                          {format(new Date(reservation.startTime), "EEE, h:mm a")} - {format(new Date(reservation.endTime), "h:mm a")}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="bg-accent bg-opacity-10 text-accent hover:bg-accent hover:text-white border-accent"
                      data-testid={`button-modify-reservation-${reservation.id}`}
                    >
                      Modify
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-surface p-6 rounded-xl shadow-sm border border-gray-100 text-center">
              <span className="material-icons text-4xl text-text-secondary mb-2">event</span>
              <p className="text-text-primary font-medium">No upcoming reservations</p>
              <p className="text-sm text-text-secondary mt-1">Reserve a tool to get started</p>
            </div>
          )}
        </section>
      </main>

      <BottomNavigation currentPath="/" />
      <FloatingActionButton onClick={handleQuickCheckIn} />
      <LocationStatusIndicator />
      
      {/* Modals */}
      <CheckInModal 
        isOpen={showCheckInModal} 
        onClose={() => setShowCheckInModal(false)}
        onOpenQRScanner={() => {
          setShowCheckInModal(false);
          setShowQRScanner(true);
        }}
      />
      
      <QRScannerModal 
        isOpen={showQRScanner} 
        onClose={() => setShowQRScanner(false)} 
      />
      
      <ToolReservationModal 
        isOpen={showReservationModal} 
        onClose={() => setShowReservationModal(false)} 
      />
    </div>
  );
}
