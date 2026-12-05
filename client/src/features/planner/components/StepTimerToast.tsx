import { Button } from "@/components/ui/button";

interface StepTimerToastProps {
  title: string;
  description: string;
  onClose: () => void;
  onNavigate?: () => void;
}

function StepTimerToast({
  title,
  description,
  onClose,
  onNavigate,
}: StepTimerToastProps) {
  return (
    <div
      className="w-full max-w-md space-y-3 rounded-lg border bg-background p-4 text-foreground shadow-lg"
      role="status"
      aria-live="polite"
    >
      <div>
        <p className="font-semibold">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>
          Đóng
        </Button>
        {onNavigate && (
          <Button onClick={onNavigate}>Đến bước này</Button>
        )}
      </div>
    </div>
  );
}

export { StepTimerToast };
