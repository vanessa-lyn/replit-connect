import { useQuery } from "@tanstack/react-query";
import AppHeader from "@/components/app-header";
import BottomNavigation from "@/components/bottom-navigation";
import { Space, User, ToolWithSpace } from "@shared/schema";

export default function Spaces() {
  const { data: user } = useQuery<User>({
    queryKey: ["/api/user"],
  });

  const { data: spaces = [] } = useQuery<Space[]>({
    queryKey: ["/api/spaces"],
  });

  const { data: tools = [] } = useQuery<ToolWithSpace[]>({
    queryKey: ["/api/tools"],
  });

  const getToolsBySpace = (spaceId: string) => {
    return tools.filter(tool => tool.spaceId === spaceId);
  };

  const getAvailableToolsCount = (spaceId: string) => {
    return getToolsBySpace(spaceId).filter(tool => tool.isAvailable).length;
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
          <h2 className="text-2xl font-medium text-text-primary mb-1">Spaces & Tools</h2>
          <p className="text-text-secondary text-sm">Browse available workspaces and equipment</p>
        </div>

        <div className="space-y-6">
          {spaces.map((space) => {
            const spaceTools = getToolsBySpace(space.id);
            const availableCount = getAvailableToolsCount(space.id);
            
            return (
              <div 
                key={space.id} 
                className="bg-surface rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
                data-testid={`card-space-${space.id}`}
              >
                <div className="p-6">
                  <div className="flex items-start space-x-4 mb-4">
                    <div className="w-12 h-12 bg-primary bg-opacity-10 rounded-xl flex items-center justify-center flex-shrink-0">
                      <span className="material-icons text-primary">{space.icon}</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-text-primary" data-testid={`text-space-name-${space.id}`}>
                        {space.name}
                      </h3>
                      <p className="text-sm text-text-secondary mb-1" data-testid={`text-space-location-${space.id}`}>
                        {space.location}
                      </p>
                      <p className="text-xs text-text-secondary" data-testid={`text-space-description-${space.id}`}>
                        {space.description}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-text-primary" data-testid={`text-available-tools-${space.id}`}>
                        {availableCount} available
                      </p>
                      <p className="text-xs text-text-secondary">
                        of {spaceTools.length} tools
                      </p>
                    </div>
                  </div>

                  {spaceTools.length > 0 && (
                    <div className="border-t border-gray-100 pt-4">
                      <h4 className="text-sm font-medium text-text-primary mb-3">Available Tools</h4>
                      <div className="grid grid-cols-1 gap-2">
                        {spaceTools.map((tool) => (
                          <div 
                            key={tool.id} 
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                            data-testid={`card-tool-${tool.id}`}
                          >
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                                <span className="material-icons text-text-secondary text-sm">
                                  {tool.icon}
                                </span>
                              </div>
                              <div>
                                <p className="text-sm font-medium text-text-primary" data-testid={`text-tool-name-${tool.id}`}>
                                  {tool.name}
                                </p>
                                <p className="text-xs text-text-secondary">
                                  {tool.category}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <div className={`w-2 h-2 rounded-full ${tool.isAvailable ? 'bg-secondary' : 'bg-red-500'}`}></div>
                              <span className={`text-xs font-medium ${tool.isAvailable ? 'text-secondary' : 'text-red-500'}`}>
                                {tool.isAvailable ? 'Available' : 'In Use'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <BottomNavigation currentPath="/spaces" />
    </div>
  );
}
