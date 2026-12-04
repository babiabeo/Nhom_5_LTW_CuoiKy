import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { StepTimerStatus } from "../hooks/useStepTimers";

interface RunningTimerItem {
  timerIndex: number;
  stepIndex: number | null;
  label: string;
  remainingSeconds: number;
  status: Extract<StepTimerStatus, "running" | "paused">;
}

interface RunningTimersProps {
  timers: RunningTimerItem[];
  onNavigate: (stepIndex: number) => void;
  onPause: (stepIndex: number) => void;
  onResume: (stepIndex: number) => void;
  onStop: (stepIndex: number) => void;
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function RunningTimers({
  timers,
  onNavigate,
  onPause,
  onResume,
  onStop,
}: RunningTimersProps) {
  if (timers.length === 0) return null;

  return (
    <Card>
      <CardContent className="space-y-3 p-4">
        <h2 className="font-heading text-lg font-semibold">Đang chạy</h2>
        <ul className="space-y-2">
          {timers.map((timer) => {
            const stepIndex = timer.stepIndex;

            return (
              <li
                key={timer.timerIndex}
                className="flex flex-wrap items-center justify-between gap-2"
              >
                {stepIndex === null ? (
                  <p className="px-2">
                    {timer.label} - {formatTime(timer.remainingSeconds)}
                  </p>
                ) : (
                  <Button
                    variant="link"
                    onClick={() => onNavigate(stepIndex)}
                  >
                    {timer.label} - {formatTime(timer.remainingSeconds)}
                  </Button>
                )}
                <div className="flex gap-2">
                  {timer.status === "running" ? (
                    <Button
                      variant="outline"
                      onClick={() => onPause(timer.timerIndex)}
                    >
                      Tạm dừng
                    </Button>
                  ) : (
                    <Button onClick={() => onResume(timer.timerIndex)}>
                      Tiếp tục
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    onClick={() => onStop(timer.timerIndex)}
                  >
                    Dừng
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}

export { RunningTimers };
