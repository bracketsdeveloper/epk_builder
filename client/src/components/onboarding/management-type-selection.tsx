import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { User, Users, UserCheck } from "lucide-react";

interface ManagementTypeSelectionProps {
  selectedType?: "self" | "both" | "manager";
  onTypeSelect: (type: "self" | "both" | "manager") => void;
  onComplete: () => void;
  onPrevious: () => void;
  isValid: boolean;
}

export function ManagementTypeSelection({
  selectedType,
  onTypeSelect,
  onComplete,
  onPrevious,
  isValid
}: ManagementTypeSelectionProps) {
  const managementOptions = [
    {
      value: "self" as const,
      title: "No, I'll only Manage all my profiles",
      description: "You will have full control over your EPK content and management",
      icon: User
    },
    {
      value: "both" as const,
      title: "Both me and my manager will manage it",
      description: "Shared access with your manager for collaborative EPK management", 
      icon: Users
    },
    {
      value: "manager" as const,
      title: "My manager will only manage it",
      description: "Your manager will have primary control over EPK content and updates",
      icon: UserCheck
    }
  ];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold mb-2">EPK Management</h2>
        <p className="text-gray-600 mb-6">
          How do you want this EPK to be managed?
        </p>
      </div>

      <div className="space-y-4">
        {managementOptions.map((option) => {
          const Icon = option.icon;
          return (
            <Card
              key={option.value}
              className={`cursor-pointer transition-all duration-200 ${
                selectedType === option.value
                  ? "ring-2 ring-blue-500 border-blue-500 bg-blue-50"
                  : "hover:border-gray-300"
              }`}
              onClick={() => onTypeSelect(option.value)}
            >
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <Icon className="w-6 h-6 text-blue-600 mt-1" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-base mb-2">{option.title}</h3>
                    <p className="text-sm text-gray-600">{option.description}</p>
                  </div>
                  <div className="flex-shrink-0">
                    <div className={`w-5 h-5 rounded-full border-2 ${
                      selectedType === option.value
                        ? "border-blue-500 bg-blue-500"
                        : "border-gray-300"
                    }`}>
                      {selectedType === option.value && (
                        <div className="w-full h-full rounded-full bg-white border-2 border-blue-500 scale-50"></div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="flex justify-between pt-6">
        <Button variant="outline" onClick={onPrevious}>
          Previous
        </Button>
        <Button onClick={onComplete} disabled={!isValid} className="px-8">
          Complete Setup
        </Button>
      </div>
    </div>
  );
}