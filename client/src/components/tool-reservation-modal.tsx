import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ToolWithSpace } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface ToolReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ToolReservationModal({ isOpen, onClose }: ToolReservationModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Tools");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: tools = [] } = useQuery<ToolWithSpace[]>({
    queryKey: ["/api/tools"],
  });

  const reservationMutation = useMutation({
    mutationFn: async (toolId: string) => {
      // For demo, create a reservation for 2 hours from now
      const startTime = new Date(Date.now() + 2 * 60 * 60 * 1000);
      const endTime = new Date(Date.now() + 4 * 60 * 60 * 1000);
      
      const response = await apiRequest("POST", "/api/reservations", {
        toolId,
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        notes: "Mobile app reservation",
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reservations"] });
      toast({
        title: "Reservation created",
        description: "Your tool has been reserved",
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Reservation failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const categories = ["All Tools", "3D Printer", "Laser Cutter", "Test Equipment", "Hand Tools"];

  const filteredTools = tools.filter(tool => {
    const matchesSearch = tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         tool.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All Tools" || tool.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleReserveTool = (toolId: string) => {
    reservationMutation.mutate(toolId);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50">
      <div className="fixed bottom-0 left-0 right-0 bg-surface rounded-t-3xl max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-medium text-text-primary">Reserve Tool</h3>
            <button 
              className="p-2 rounded-full hover:bg-gray-100" 
              onClick={onClose}
              data-testid="button-close-reservation-modal"
            >
              <span className="material-icons text-text-secondary">close</span>
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Search Bar */}
          <div className="mb-6">
            <div className="relative">
              <span className="material-icons absolute left-3 top-1/2 transform -translate-y-1/2 text-text-secondary">search</span>
              <Input
                type="text"
                placeholder="Search tools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-3 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:border-primary focus:ring-1 focus:ring-primary"
                data-testid="input-search-tools"
              />
            </div>
          </div>

          {/* Tool Categories */}
          <div className="mb-6">
            <div className="flex space-x-2 overflow-x-auto pb-2">
              {categories.map((category) => (
                <button
                  key={category}
                  className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                    selectedCategory === category
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
                  }`}
                  onClick={() => setSelectedCategory(category)}
                  data-testid={`button-category-${category.replace(/\s+/g, '-').toLowerCase()}`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Available Tools */}
          <div className="space-y-4">
            {filteredTools.length > 0 ? (
              filteredTools.map((tool) => (
                <div 
                  key={tool.id} 
                  className="bg-gray-50 p-4 rounded-xl border border-gray-200 hover:shadow-sm transition-shadow"
                  data-testid={`card-tool-${tool.id}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      <div className="w-12 h-12 bg-primary bg-opacity-10 rounded-lg flex items-center justify-center">
                        <span className="material-icons text-primary">{tool.icon}</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-text-primary" data-testid={`text-tool-name-${tool.id}`}>
                          {tool.name}
                        </h4>
                        <p className="text-sm text-text-secondary mb-2" data-testid={`text-tool-location-${tool.id}`}>
                          {tool.space.name}
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-text-secondary">
                          <div className="flex items-center space-x-1">
                            <span className={`w-2 h-2 rounded-full ${tool.isAvailable ? 'bg-secondary' : 'bg-red-500'}`}></span>
                            <span>{tool.isAvailable ? 'Available' : 'In Use'}</span>
                          </div>
                          <span data-testid={`text-tool-next-slot-${tool.id}`}>
                            Next: {tool.isAvailable ? 'Available now' : '6:30 PM'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      className={tool.isAvailable 
                        ? 'bg-primary text-white hover:bg-primary-dark' 
                        : 'bg-gray-200 text-text-secondary'
                      }
                      onClick={() => handleReserveTool(tool.id)}
                      disabled={reservationMutation.isPending}
                      data-testid={`button-reserve-tool-${tool.id}`}
                    >
                      {reservationMutation.isPending ? 'Reserving...' : 'Reserve'}
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <span className="material-icons text-4xl text-text-secondary mb-2">search_off</span>
                <p className="text-text-primary font-medium">No tools found</p>
                <p className="text-sm text-text-secondary mt-1">Try adjusting your search or category filter</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
