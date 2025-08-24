import { useLocationCheckIn } from "@/hooks/use-location-checkin";

export default function LocationStatusIndicator() {
  const locationCheckIn = useLocationCheckIn();

  if (!locationCheckIn.isTracking) return null;

  return (
    <div className="fixed top-20 right-4 bg-surface shadow-lg border border-gray-200 rounded-lg p-3 z-30">
      <div className="flex items-center space-x-2">
        <div className="w-2 h-2 bg-secondary rounded-full animate-pulse"></div>
        <div className="text-xs">
          <p className="font-medium text-text-primary">Location Active</p>
          {locationCheckIn.currentLocation && (
            <p className="text-text-secondary">
              Tracking {locationCheckIn.trackedAreas.length} areas
            </p>
          )}
        </div>
      </div>
    </div>
  );
}