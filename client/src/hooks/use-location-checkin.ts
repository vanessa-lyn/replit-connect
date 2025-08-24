import React, { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useGeofence, type GeofenceArea } from "./use-geofence";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Space, CheckInWithSpace } from "@shared/schema";

export function useLocationCheckIn() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: spaces = [] } = useQuery<Space[]>({
    queryKey: ["/api/spaces"],
  });

  const { data: currentCheckIn } = useQuery<CheckInWithSpace | null>({
    queryKey: ["/api/checkin/current"],
  });

  const checkInMutation = useMutation({
    mutationFn: async (spaceId: string) => {
      const response = await apiRequest("POST", "/api/checkin", { spaceId });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/checkin/current"] });
    }
  });

  const checkOutMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/checkout");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/checkin/current"] });
    }
  });

  // Convert spaces to geofence areas
  const geofenceAreas: GeofenceArea[] = spaces
    .filter(space => space.latitude && space.longitude)
    .map(space => ({
      id: space.id,
      name: space.name,
      latitude: parseFloat(space.latitude!),
      longitude: parseFloat(space.longitude!),
      radius: space.geofenceRadius || 50,
    }));

  const handleEnterArea = (area: GeofenceArea) => {
    // Only suggest check-in if not already checked in
    if (!currentCheckIn) {
      toast({
        title: `Welcome to ${area.name}!`,
        description: "Tap to check in automatically",
        duration: 10000,
      });
    }
  };

  const handleExitArea = (area: GeofenceArea) => {
    // Only suggest checkout if currently checked into this space
    if (currentCheckIn && currentCheckIn.spaceId === area.id) {
      toast({
        title: `You've left ${area.name}`,
        description: "Don't forget to check out!",
        duration: 10000,
      });
    }
  };

  const geofence = useGeofence({
    areas: geofenceAreas,
    onEnterArea: handleEnterArea,
    onExitArea: handleExitArea,
    enableNotifications: true,
  });

  return {
    ...geofence,
    checkInMutation,
    checkOutMutation,
    currentCheckIn,
  };
}