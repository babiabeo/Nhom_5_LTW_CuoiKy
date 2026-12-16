import type { Step } from "@/api/recipe.api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface StepNavigatorProps {
  steps: Step[];
  stepIndex: number;
  onStepChange: (stepIndex: number) => void;
}

function StepNavigator({
  steps,
  stepIndex,
  onStepChange,
}: StepNavigatorProps) {
  if (steps.length === 0) {
    return <p>Công thức chưa có bước nấu.</p>;
  }

  const currentStep = steps[stepIndex];

  return (
    <Card className="flex-1">
      <CardContent className="space-y-4 p-6">
        <p className="text-sm text-muted-foreground">
          Bước {currentStep.stepNumber} / {steps.length}
        </p>
        <p className="min-h-24 text-lg">{currentStep.instruction}</p>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            disabled={stepIndex === 0}
            onClick={() => onStepChange(stepIndex - 1)}
          >
            Trước
          </Button>
          <Button
            disabled={stepIndex >= steps.length - 1}
            onClick={() => onStepChange(stepIndex + 1)}
          >
            Tiếp theo
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export { StepNavigator };
