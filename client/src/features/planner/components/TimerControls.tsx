import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { StepTimerState } from "../hooks/useStepTimers";

interface TimerControlsProps {
  title: string;
  inputLabel: string;
  suggestedMinutes: number | null;
  timer: StepTimerState;
  onStart: (durationSeconds: number) => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
}

function getDurationError(minutes: string, seconds: string) {
  const minuteValue = minutes === "" ? 0 : Number(minutes);
  const secondValue = seconds === "" ? 0 : Number(seconds);

  if (
    !Number.isInteger(minuteValue) ||
    !Number.isInteger(secondValue) ||
    !Number.isFinite(minuteValue) ||
    !Number.isFinite(secondValue)
  ) {
    return "Vui lòng nhập số nguyên cho phút và giây.";
  }
  if (minuteValue < 0 || secondValue < 0) {
    return "Thời gian không được âm.";
  }
  if (minuteValue > 999 || secondValue > 59) {
    return "Thời gian tối đa là 999 phút và 59 giây.";
  }

  const durationSeconds = minuteValue * 60 + secondValue;
  if (durationSeconds < 1) {
    return "Thời gian phải tối thiểu 1 giây.";
  }
  if (durationSeconds > 999 * 60) {
    return "Thời gian tối đa là 999 phút.";
  }

  return null;
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function TimerControls({
  title,
  inputLabel,
  suggestedMinutes,
  timer,
  onStart,
  onPause,
  onResume,
  onReset,
}: TimerControlsProps) {
  const [minutes, setMinutes] = useState(() =>
    suggestedMinutes === null ? "" : String(suggestedMinutes),
  );
  const [seconds, setSeconds] = useState("0");
  const [showValidation, setShowValidation] = useState(false);
  const durationError = getDurationError(minutes, seconds);

  const handleStart = () => {
    setShowValidation(true);
    if (durationError) return;

    const durationSeconds =
      (minutes === "" ? 0 : Number(minutes)) * 60 +
      (seconds === "" ? 0 : Number(seconds));
    onStart(durationSeconds);
  };

  const handleReset = () => {
    setShowValidation(false);
    onReset();
  };

  return (
    <Card>
      <CardContent className="space-y-4 p-6">
        <h2 className="font-heading text-lg font-semibold">{title}</h2>
        <div className="flex flex-wrap items-end gap-3">
          <label className="space-y-1 text-sm">
            <span className="block">Phút</span>
            <Input
              type="number"
              min="0"
              max="999"
              step="1"
              value={minutes}
              onChange={(event) => {
                setMinutes(event.target.value);
                setShowValidation(true);
              }}
              aria-label={`Số phút cho ${inputLabel}`}
              className="w-24"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="block">Giây</span>
            <Input
              type="number"
              min="0"
              max="59"
              step="1"
              value={seconds}
              onChange={(event) => {
                setSeconds(event.target.value);
                setShowValidation(true);
              }}
              aria-label={`Số giây cho ${inputLabel}`}
              className="w-24"
            />
          </label>
          {timer.status === "running" ? (
            <Button variant="outline" onClick={onPause}>
              Tạm dừng
            </Button>
          ) : timer.status === "paused" ? (
            <Button onClick={onResume}>Tiếp tục</Button>
          ) : (
            <Button onClick={handleStart}>
              {timer.status === "finished" ? "Bắt đầu lại" : "Bắt đầu"}
            </Button>
          )}
          <Button variant="ghost" onClick={handleReset}>
            Đặt lại
          </Button>
        </div>
        {showValidation && durationError && (
          <p className="text-sm text-destructive" role="alert">
            {durationError}
          </p>
        )}
        {timer.status !== "idle" && (
          <p className="font-mono text-3xl font-semibold" aria-live="off">
            {formatTime(timer.remainingSeconds)}
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export { TimerControls };
