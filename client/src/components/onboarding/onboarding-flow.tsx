import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArtFormSelection } from "./art-form-selection";
import { PerformanceTypeSelection } from "./performance-type-selection";
import { ManagementTypeSelection } from "./management-type-selection";

export interface OnboardingData {
  artistType: string;
  performanceType: "solo" | "group";
  stageName: string;
  epkManagementType: "self" | "both" | "manager";
}

interface OnboardingFlowProps {
  onComplete: (data: OnboardingData) => void;
  userName?: string;
}

export function OnboardingFlow({ onComplete, userName }: OnboardingFlowProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [data, setData] = useState<Partial<OnboardingData>>({});

  const updateData = (newData: Partial<OnboardingData>) => {
    setData(prev => ({ ...prev, ...newData }));
  };

  const nextStep = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = () => {
    if (data.artistType && data.performanceType && data.stageName && data.epkManagementType) {
      onComplete(data as OnboardingData);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto pt-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome{userName ? `, ${userName}` : ""}!
          </h1>
          <p className="text-gray-600">Let's set up your EPK profile in just a few steps</p>
          
          {/* Progress indicators */}
          <div className="flex justify-center mt-6">
            <div className="flex space-x-4">
              {[1, 2, 3].map((step) => (
                <div
                  key={step}
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${
                    step === currentStep
                      ? "bg-blue-600 text-white"
                      : step < currentStep
                      ? "bg-green-600 text-white"
                      : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {step < currentStep ? "✓" : step}
                </div>
              ))}
            </div>
          </div>
        </div>

        <Card className="w-full">
          <CardHeader>
            <CardTitle className="text-center">
              {currentStep === 1 && "Step 1: What is your Art Form?"}
              {currentStep === 2 && "Step 2: Performance Details"}
              {currentStep === 3 && "Step 3: EPK Management"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {currentStep === 1 && (
              <ArtFormSelection
                selectedType={data.artistType}
                onTypeSelect={(type) => updateData({ artistType: type })}
                onNext={nextStep}
              />
            )}
            
            {currentStep === 2 && (
              <PerformanceTypeSelection
                performanceType={data.performanceType}
                stageName={data.stageName || ""}
                onPerformanceTypeSelect={(type) => updateData({ performanceType: type })}
                onStageNameChange={(name) => updateData({ stageName: name })}
                onNext={nextStep}
                onPrevious={prevStep}
              />
            )}
            
            {currentStep === 3 && (
              <ManagementTypeSelection
                selectedType={data.epkManagementType}
                onTypeSelect={(type) => updateData({ epkManagementType: type })}
                onComplete={handleComplete}
                onPrevious={prevStep}
                isValid={!!(data.epkManagementType)}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}