import { User } from "@shared/schema";

interface AppHeaderProps {
  user: User;
}

export default function AppHeader({ user }: AppHeaderProps) {
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  return (
    <header className="bg-surface shadow-sm border-b border-gray-200 sticky top-0 z-40">
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
              <span className="material-icons text-white text-sm">build</span>
            </div>
            <h1 className="text-lg font-medium text-text-primary">MakeSantaFe</h1>
          </div>
          <div className="flex items-center space-x-2">
            <button 
              className="relative p-2 rounded-full hover:bg-gray-100 transition-colors"
              data-testid="button-notifications"
            >
              <span className="material-icons text-text-secondary">notifications</span>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-accent rounded-full"></div>
            </button>
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <span className="text-xs font-medium text-text-primary" data-testid="text-user-initials">
                {getInitials(user.firstName, user.lastName)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
