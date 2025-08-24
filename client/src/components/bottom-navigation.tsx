import { Link, useLocation } from "wouter";

interface BottomNavigationProps {
  currentPath: string;
}

export default function BottomNavigation({ currentPath }: BottomNavigationProps) {
  const [location] = useLocation();

  const navItems = [
    { path: "/", icon: "home", label: "Home" },
    { path: "/spaces", icon: "location_on", label: "Spaces" },
    { path: "/reservations", icon: "event", label: "Bookings" },
    { path: "/profile", icon: "person", label: "Profile" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-surface border-t border-gray-200 pb-safe-bottom z-40">
      <div className="flex items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive = location === item.path;
          return (
            <Link key={item.path} href={item.path}>
              <button 
                className={`flex flex-col items-center py-2 px-4 transition-colors ${
                  isActive ? 'text-primary' : 'text-text-secondary hover:text-primary'
                }`}
                data-testid={`nav-${item.label.toLowerCase()}`}
              >
                <span className="material-icons text-lg">{item.icon}</span>
                <span className={`text-xs mt-1 ${isActive ? 'font-medium' : ''}`}>
                  {item.label}
                </span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
