import { useState } from "react";
import {
  RiPauseLine,
  RiPlayLine,
  RiRefreshLine,
} from "@remixicon/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { StepTimerState } from "../hooks/useStepTimers";

interface TimerControlsProps {
  id: string;
  title: string;
  inputLabel: string;
  suggestedMinutes: number | null;
  timer: StepTimerState;
  hidden?: boolean;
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
  id,
  title,
  inputLabel,
  suggestedMinutes,
  timer,
  hidden,
  onStart,
  onPause,
  onResume,
  onReset,
}: TimerControlsProps) {
  const minutesInputId = `${id}-minutes`;
  const secondsInputId = `${id}-seconds`;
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
    <Card
      className="min-w-2xs md:shrink-0 overflow-hidden py-6"
      hidden={hidden}
    >
      <CardHeader className="pb-0">
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3">
          <div className="space-y-2 text-center text-xs font-medium text-muted-foreground">
            <Label
              htmlFor={minutesInputId}
              className="block uppercase tracking-wider"
            >
              Phút
            </Label>
            <Input
              id={minutesInputId}
              type="number"
              min="0"
              max="999"
              step="1"
              value={minutes}
              aria-invalid={Boolean(showValidation && durationError)}
              aria-label={`Số phút cho ${inputLabel}`}
              disabled={timer.status !== "idle"}
              onChange={(event) => {
                setMinutes(event.target.value);
                setShowValidation(true);
              }}
              className="h-14 text-center font-mono text-2xl font-semibold tabular-nums md:text-2xl [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
          <span className="pb-3 text-3xl font-semibold text-muted-foreground">
            :
          </span>
          <div className="space-y-2 text-center text-xs font-medium text-muted-foreground">
            <Label
              htmlFor={secondsInputId}
              className="block uppercase tracking-wider"
            >
              Giây
            </Label>
            <Input
              id={secondsInputId}
              type="number"
              min="0"
              max="59"
              step="1"
              value={seconds}
              aria-invalid={Boolean(showValidation && durationError)}
              aria-label={`Số giây cho ${inputLabel}`}
              disabled={timer.status !== "idle"}
              onChange={(event) => {
                setSeconds(event.target.value);
                setShowValidation(true);
              }}
              className="h-14 text-center font-mono text-2xl font-semibold tabular-nums md:text-2xl [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
        </div>
        {timer.status !== "idle" && (
          <div className="space-y-1 rounded-xl text-center">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Thời gian còn lại
            </p>
            <p className="font-mono text-5xl font-semibold tracking-wider tabular-nums text-foreground">
              {formatTime(timer.remainingSeconds)}
            </p>
          </div>
        )}
        {showValidation && durationError && (
          <p className="text-sm text-destructive" role="alert">
            {durationError}
          </p>
        )}
        <div className="flex gap-2">
          {timer.status === "running" ? (
            <Button className="flex-1" variant="secondary" onClick={onPause}>
              <RiPauseLine aria-hidden="true" />
              Tạm dừng
            </Button>
          ) : timer.status === "paused" ? (
            <Button className="flex-1" onClick={onResume}>
              <RiPlayLine aria-hidden="true" />
              Tiếp tục
            </Button>
          ) : (
            <Button className="flex-1" onClick={handleStart}>
              <RiPlayLine aria-hidden="true" />
              {timer.status === "finished" ? "Bắt đầu lại" : "Bắt đầu"}
            </Button>
          )}
          <Button variant="secondary" onClick={handleReset}>
            <RiRefreshLine aria-hidden="true" />
            Đặt lại
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export { TimerControls };
