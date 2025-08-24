import { useState, useEffect, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

export interface GeofenceArea {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radius: number; // meters
}

interface UseGeofenceOptions {
  areas: GeofenceArea[];
  onEnterArea: (area: GeofenceArea) => void;
  onExitArea: (area: GeofenceArea) => void;
  enableNotifications?: boolean;
}

export function useGeofence({
  areas,
  onEnterArea,
  onExitArea,
  enableNotifications = true
}: UseGeofenceOptions) {
  const [watchId, setWatchId] = useState<number | null>(null);
  const [currentLocation, setCurrentLocation] = useState<{latitude: number; longitude: number} | null>(null);
  const [trackedAreas, setTrackedAreas] = useState<Set<string>>(new Set());
  const [isTracking, setIsTracking] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState<'granted' | 'denied' | 'prompt' | 'unknown'>('unknown');
  const { toast } = useToast();

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c;
  };

  const checkGeofences = useCallback((position: GeolocationPosition) => {
    const { latitude, longitude } = position.coords;
    setCurrentLocation({ latitude, longitude });

    areas.forEach(area => {
      const distance = calculateDistance(latitude, longitude, area.latitude, area.longitude);
      const isInside = distance <= area.radius;
      const wasTracked = trackedAreas.has(area.id);

      if (isInside && !wasTracked) {
        // Entering geofence
        setTrackedAreas(prev => new Set(prev).add(area.id));
        onEnterArea(area);
        
        if (enableNotifications) {
          toast({
            title: `Welcome to ${area.name}!`,
            description: "Would you like to check in?",
            duration: 5000,
          });
        }
      } else if (!isInside && wasTracked) {
        // Exiting geofence
        setTrackedAreas(prev => {
          const newSet = new Set(prev);
          newSet.delete(area.id);
          return newSet;
        });
        onExitArea(area);
        
        if (enableNotifications) {
          toast({
            title: `You've left ${area.name}`,
            description: "Don't forget to check out if you haven't already!",
            duration: 5000,
          });
        }
      }
    });
  }, [areas, trackedAreas, onEnterArea, onExitArea, enableNotifications, toast]);

  const requestPermission = async (): Promise<boolean> => {
    if (!navigator.geolocation) {
      toast({
        title: "Location not supported",
        description: "Your device doesn't support location services",
        variant: "destructive",
      });
      return false;
    }

    try {
      // Check if permission is already granted
      if ('permissions' in navigator) {
        const permission = await navigator.permissions.query({name: 'geolocation'});
        setPermissionStatus(permission.state as any);
        
        if (permission.state === 'granted') {
          return true;
        }
      }

      // Request permission by attempting to get current position
      return new Promise((resolve) => {
        navigator.geolocation.getCurrentPosition(
          () => {
            setPermissionStatus('granted');
            resolve(true);
          },
          (error) => {
            console.error('Geolocation error:', error);
            setPermissionStatus('denied');
            toast({
              title: "Location permission denied",
              description: "Enable location access in your browser settings to use location-based features",
              variant: "destructive",
            });
            resolve(false);
          },
          {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000
          }
        );
      });
    } catch (error) {
      console.error('Error requesting location permission:', error);
      setPermissionStatus('denied');
      return false;
    }
  };

  const startTracking = useCallback(async () => {
    if (isTracking) return true;

    const hasPermission = await requestPermission();
    if (!hasPermission) return false;

    const id = navigator.geolocation.watchPosition(
      checkGeofences,
      (error) => {
        console.error('Geolocation error:', error);
        toast({
          title: "Location tracking error",
          description: "Unable to track your location",
          variant: "destructive",
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 30000,
        maximumAge: 60000
      }
    );

    setWatchId(id);
    setIsTracking(true);
    
    toast({
      title: "Location tracking enabled",
      description: "You'll get notifications when near MakeSantaFe spaces",
    });
    
    return true;
  }, [isTracking, checkGeofences, toast]);

  const stopTracking = useCallback(() => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
    setIsTracking(false);
    setTrackedAreas(new Set());
    
    toast({
      title: "Location tracking disabled",
      description: "You won't receive location-based notifications",
    });
  }, [watchId, toast]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [watchId]);

  return {
    isTracking,
    currentLocation,
    permissionStatus,
    trackedAreas: Array.from(trackedAreas),
    startTracking,
    stopTracking,
    requestPermission,
  };
}