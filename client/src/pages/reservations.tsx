import { useQuery } from "@tanstack/react-query";
import AppHeader from "@/components/app-header";
import BottomNavigation from "@/components/bottom-navigation";
import { Button } from "@/components/ui/button";
import { ReservationWithTool, User } from "@shared/schema";
import { format, isToday, isTomorrow, isThisWeek } from "date-fns";

export default function Reservations() {
  const { data: user } = useQuery<User>({
    queryKey: ["/api/user"],
  });

  const { data: reservations = [] } = useQuery<ReservationWithTool[]>({
    queryKey: ["/api/reservations"],
  });

  const getDateLabel = (date: Date) => {
    if (isToday(date)) return "Today";
    if (isTomorrow(date)) return "Tomorrow";
    if (isThisWeek(date)) return format(date, "EEEE");
    return format(date, "MMM d");
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "text-secondary";
      case "cancelled":
        return "text-red-500";
      case "completed":
        return "text-text-secondary";
      default:
        return "text-text-secondary";
    }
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
        <div className="mb-6">
          <h2 className="text-2xl font-medium text-text-primary mb-1">My Reservations</h2>
          <p className="text-text-secondary text-sm">Manage your tool bookings</p>
        </div>

        {reservations.length > 0 ? (
          <div className="space-y-4">
            {reservations.map((reservation) => (
              <div 
                key={reservation.id} 
                className="bg-surface p-4 rounded-xl shadow-sm border border-gray-100"
                data-testid={`card-reservation-${reservation.id}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start space-x-3 flex-1">
                    <div className="w-12 h-12 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <span className="material-icons text-primary text-sm">
                        {reservation.tool.icon}
                      </span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-text-primary mb-1" data-testid={`text-tool-name-${reservation.id}`}>
                        {reservation.tool.name}
                      </h3>
                      <p className="text-sm text-text-secondary mb-1" data-testid={`text-tool-location-${reservation.id}`}>
                        {reservation.tool.space.name}
                      </p>
                      <div className="flex items-center space-x-4 text-xs">
                        <span className="text-text-primary font-medium" data-testid={`text-reservation-date-${reservation.id}`}>
                          {getDateLabel(new Date(reservation.startTime))}
                        </span>
                        <span className="text-text-secondary" data-testid={`text-reservation-time-${reservation.id}`}>
                          {format(new Date(reservation.startTime), "h:mm a")} - {format(new Date(reservation.endTime), "h:mm a")}
                        </span>
                        <span className={`font-medium ${getStatusColor(reservation.status)}`} data-testid={`text-reservation-status-${reservation.id}`}>
                          {reservation.status.charAt(0).toUpperCase() + reservation.status.slice(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {reservation.notes && (
                  <div className="mb-3 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-text-secondary" data-testid={`text-reservation-notes-${reservation.id}`}>
                      <span className="font-medium">Notes:</span> {reservation.notes}
                    </p>
                  </div>
                )}

                <div className="flex space-x-2">
                  {reservation.status === "active" && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        data-testid={`button-modify-${reservation.id}`}
                      >
                        Modify
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 text-red-500 border-red-200 hover:bg-red-50"
                        data-testid={`button-cancel-${reservation.id}`}
                      >
                        Cancel
                      </Button>
                    </>
                  )}
                  {reservation.status === "cancelled" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      data-testid={`button-rebook-${reservation.id}`}
                    >
                      Book Again
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-surface p-8 rounded-xl shadow-sm border border-gray-100 text-center">
            <span className="material-icons text-6xl text-text-secondary mb-4">event</span>
            <h3 className="text-lg font-medium text-text-primary mb-2">No reservations yet</h3>
            <p className="text-sm text-text-secondary mb-4">
              Reserve tools to start working on your projects
            </p>
            <Button className="bg-primary text-white hover:bg-primary-dark" data-testid="button-browse-tools">
              Browse Tools
            </Button>
          </div>
        )}
      </main>

      <BottomNavigation currentPath="/reservations" />
    </div>
  );
}
