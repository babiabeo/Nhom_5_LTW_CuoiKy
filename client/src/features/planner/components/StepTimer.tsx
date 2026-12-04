import { TimerControls } from "./TimerControls";
import type { StepTimerState } from "../hooks/useStepTimers";
import { parseStepMinutes } from "../utils/parseStepMinutes";

interface StepTimerProps {
  stepNumber: number;
  instruction: string;
  timer: StepTimerState;
  onStart: (durationSeconds: number) => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
}

function StepTimer({
  stepNumber,
  instruction,
  timer,
  onStart,
  onPause,
  onResume,
  onReset,
}: StepTimerProps) {
  return (
    <TimerControls
      title={`Hẹn giờ bước ${stepNumber}`}
      inputLabel={`bước ${stepNumber}`}
      suggestedMinutes={parseStepMinutes(instruction) ?? 1}
      timer={timer}
      onStart={onStart}
      onPause={onPause}
      onResume={onResume}
      onReset={onReset}
    />
  );
}

export { StepTimer };
