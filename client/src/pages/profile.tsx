import { useQuery } from "@tanstack/react-query";
import { useLocationCheckIn } from "@/hooks/use-location-checkin";
import AppHeader from "@/components/app-header";
import BottomNavigation from "@/components/bottom-navigation";
import { Button } from "@/components/ui/button";
import { CheckInWithSpace, User } from "@shared/schema";
import { format } from "date-fns";

export default function Profile() {
  const { data: user } = useQuery<User>({
    queryKey: ["/api/user"],
  });

  const { data: checkInHistory = [] } = useQuery<CheckInWithSpace[]>({
    queryKey: ["/api/checkin/history"],
    enabled: !!user,
  });

  const locationCheckIn = useLocationCheckIn();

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

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  return (
    <div className="min-h-screen pb-20 pt-safe-top bg-background">
      <AppHeader user={user} />
      
      <main className="px-4 py-6">
        {/* Profile Header */}
        <div className="bg-surface rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <span className="text-white text-xl font-medium" data-testid="text-user-initials">
                {getInitials(user.firstName, user.lastName)}
              </span>
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-medium text-text-primary" data-testid="text-user-name">
                {user.firstName} {user.lastName}
              </h2>
              <p className="text-text-secondary" data-testid="text-user-email">{user.email}</p>
              <p className="text-sm text-text-secondary mt-1" data-testid="text-user-username">
                @{user.username}
              </p>
            </div>
            <Button variant="outline" size="sm" data-testid="button-edit-profile">
              Edit
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-surface p-4 rounded-xl shadow-sm border border-gray-100 text-center">
            <p className="text-2xl font-bold text-primary" data-testid="text-total-visits">12</p>
            <p className="text-xs text-text-secondary">Total Visits</p>
          </div>
          <div className="bg-surface p-4 rounded-xl shadow-sm border border-gray-100 text-center">
            <p className="text-2xl font-bold text-secondary" data-testid="text-active-reservations">2</p>
            <p className="text-xs text-text-secondary">Active Bookings</p>
          </div>
          <div className="bg-surface p-4 rounded-xl shadow-sm border border-gray-100 text-center">
            <p className="text-2xl font-bold text-accent" data-testid="text-hours-logged">28</p>
            <p className="text-xs text-text-secondary">Hours Logged</p>
          </div>
        </div>

        {/* Settings */}
        <section className="mb-6">
          <h3 className="text-lg font-medium text-text-primary mb-4">Settings</h3>
          <div className="bg-surface rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <button className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors" data-testid="button-notifications">
              <div className="flex items-center space-x-3">
                <span className="material-icons text-text-secondary">notifications</span>
                <span className="text-text-primary">Notifications</span>
              </div>
              <span className="material-icons text-text-secondary">chevron_right</span>
            </button>
            
            <div className="border-t border-gray-100"></div>
            
            <button 
              className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors" 
              onClick={() => locationCheckIn.isTracking ? locationCheckIn.stopTracking() : locationCheckIn.startTracking()}
              data-testid="button-location-tracking"
            >
              <div className="flex items-center space-x-3">
                <span className="material-icons text-text-secondary">location_on</span>
                <div className="text-left">
                  <div className="text-text-primary">Location Services</div>
                  <div className="text-xs text-text-secondary">
                    {locationCheckIn.isTracking ? "Enabled - Auto check-in/out" : "Disabled"}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`w-2 h-2 rounded-full ${locationCheckIn.isTracking ? 'bg-secondary' : 'bg-gray-300'}`}></span>
                <span className="material-icons text-text-secondary">chevron_right</span>
              </div>
            </button>
            
            <div className="border-t border-gray-100"></div>
            
            <button className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors" data-testid="button-privacy">
              <div className="flex items-center space-x-3">
                <span className="material-icons text-text-secondary">security</span>
                <span className="text-text-primary">Privacy & Security</span>
              </div>
              <span className="material-icons text-text-secondary">chevron_right</span>
            </button>
            
            <div className="border-t border-gray-100"></div>
            
            <button className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors" data-testid="button-help">
              <div className="flex items-center space-x-3">
                <span className="material-icons text-text-secondary">help</span>
                <span className="text-text-primary">Help & Support</span>
              </div>
              <span className="material-icons text-text-secondary">chevron_right</span>
            </button>
          </div>
        </section>

        {/* Recent Activity */}
        <section className="mb-6">
          <h3 className="text-lg font-medium text-text-primary mb-4">Recent Activity</h3>
          {checkInHistory.length > 0 ? (
            <div className="space-y-3">
              {checkInHistory.slice(0, 5).map((checkIn) => (
                <div 
                  key={checkIn.id} 
                  className="bg-surface p-4 rounded-xl shadow-sm border border-gray-100"
                  data-testid={`card-checkin-${checkIn.id}`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center">
                      <span className="material-icons text-primary text-sm">
                        {checkIn.space.icon}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-text-primary" data-testid={`text-checkin-space-${checkIn.id}`}>
                        {checkIn.space.name}
                      </p>
                      <p className="text-sm text-text-secondary" data-testid={`text-checkin-date-${checkIn.id}`}>
                        {format(new Date(checkIn.checkInTime!), "MMM d, h:mm a")}
                        {checkIn.checkOutTime && (
                          <span> - {format(new Date(checkIn.checkOutTime), "h:mm a")}</span>
                        )}
                      </p>
                    </div>
                    <div className={`w-2 h-2 rounded-full ${checkIn.checkOutTime ? 'bg-gray-300' : 'bg-secondary'}`}></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-surface p-6 rounded-xl shadow-sm border border-gray-100 text-center">
              <span className="material-icons text-4xl text-text-secondary mb-2">history</span>
              <p className="text-text-primary font-medium">No recent activity</p>
              <p className="text-sm text-text-secondary mt-1">Check in to spaces to see your activity here</p>
            </div>
          )}
        </section>

        {/* Sign Out */}
        <div className="pt-4">
          <Button 
            variant="outline" 
            className="w-full text-red-500 border-red-200 hover:bg-red-50"
            data-testid="button-signout"
          >
            Sign Out
          </Button>
        </div>
      </main>

      <BottomNavigation currentPath="/profile" />
    </div>
  );
}
