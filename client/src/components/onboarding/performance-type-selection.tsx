import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Users, User } from "lucide-react";

interface PerformanceTypeSelectionProps {
  performanceType?: "solo" | "group";
  stageName: string;
  onPerformanceTypeSelect: (type: "solo" | "group") => void;
  onStageNameChange: (name: string) => void;
  onNext: () => void;
  onPrevious: () => void;
}

export function PerformanceTypeSelection({
  performanceType,
  stageName,
  onPerformanceTypeSelect,
  onStageNameChange,
  onNext,
  onPrevious
}: PerformanceTypeSelectionProps) {
  const isValid = performanceType && stageName.trim();

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-semibold mb-6">Performance Details</h2>
      </div>

      <div className="space-y-4">
        <div>
          <Label className="text-base font-medium">
            Are you a solo performer or do you perform in a group?
          </Label>
          <div className="grid grid-cols-2 gap-4 mt-3">
            <Card
              className={`cursor-pointer transition-all duration-200 ${
                performanceType === "solo"
                  ? "ring-2 ring-blue-500 border-blue-500 bg-blue-50"
                  : "hover:border-gray-300"
              }`}
              onClick={() => onPerformanceTypeSelect("solo")}
            >
              <CardContent className="p-6 text-center">
                <User className="w-8 h-8 mx-auto mb-3 text-blue-600" />
                <h3 className="font-medium">Solo</h3>
                <p className="text-sm text-gray-600 mt-1">Individual performer</p>
              </CardContent>
            </Card>

            <Card
              className={`cursor-pointer transition-all duration-200 ${
                performanceType === "group"
                  ? "ring-2 ring-blue-500 border-blue-500 bg-blue-50"
                  : "hover:border-gray-300"
              }`}
              onClick={() => onPerformanceTypeSelect("group")}
            >
              <CardContent className="p-6 text-center">
                <Users className="w-8 h-8 mx-auto mb-3 text-blue-600" />
                <h3 className="font-medium">Group</h3>
                <p className="text-sm text-gray-600 mt-1">Band, ensemble, or team</p>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="stageName" className="text-base font-medium">
            What is your stage name?
          </Label>
          <Input
            id="stageName"
            type="text"
            placeholder="Enter your stage name or artist name"
            value={stageName}
            onChange={(e) => onStageNameChange(e.target.value)}
            className="text-base"
          />
          <p className="text-sm text-gray-600">
            This will be displayed on your EPK as your professional name
          </p>
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <Button variant="outline" onClick={onPrevious}>
          Previous
        </Button>
        <Button onClick={onNext} disabled={!isValid}>
          Next
        </Button>
      </div>
    </div>
  );
}