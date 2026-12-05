import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCountdown } from "./useCountdown";

export type StepTimerStatus = "idle" | "running" | "paused" | "finished";

export interface StepTimerState {
  status: StepTimerStatus;
  remainingSeconds: number;
  endsAt: number | null;
}

function createIdleTimers(count: number): StepTimerState[] {
  return Array.from({ length: count }, () => ({
    status: "idle",
    remainingSeconds: 0,
    endsAt: null,
  }));
}

function useStepTimers(
  stepCount: number,
  resetKey: string,
  onFinish: (stepIndex: number) => void,
) {
  const [timerSnapshot, setTimerSnapshot] = useState(() => ({
    resetKey,
    stepCount,
    timers: createIdleTimers(stepCount),
  }));
  const timers = useMemo(
    () =>
      timerSnapshot.resetKey === resetKey &&
      timerSnapshot.stepCount === stepCount
        ? timerSnapshot.timers
        : createIdleTimers(stepCount),
    [resetKey, stepCount, timerSnapshot],
  );
  const timersRef = useRef(timers);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    timersRef.current = timers;
  }, [timers]);

  const commitTimers = useCallback((nextTimers: StepTimerState[]) => {
    timersRef.current = nextTimers;
    setTimerSnapshot({
      resetKey,
      stepCount,
      timers: nextTimers,
    });
  }, [resetKey, stepCount]);

  const updateRunningTimers = useCallback(() => {
    const now = Date.now();
    const expiredSteps: number[] = [];
    let changed = false;

    const nextTimers = timersRef.current.map((timer, stepIndex) => {
      if (timer.status !== "running" || timer.endsAt === null) return timer;

      const remainingSeconds = Math.max(
        0,
        Math.ceil((timer.endsAt - now) / 1000),
      );

      if (remainingSeconds === 0) {
        changed = true;
        expiredSteps.push(stepIndex);
        return {
          status: "finished" as const,
          remainingSeconds: 0,
          endsAt: null,
        };
      }

      if (remainingSeconds !== timer.remainingSeconds) {
        changed = true;
        return { ...timer, remainingSeconds };
      }

      return timer;
    });

    if (!changed) return;

    commitTimers(nextTimers);
    expiredSteps.forEach((stepIndex) => onFinishRef.current(stepIndex));
  }, [commitTimers]);

  const updateTimer = useCallback(
    (stepIndex: number, timer: StepTimerState) => {
      if (stepIndex < 0 || stepIndex >= timersRef.current.length) return;
      const nextTimers = [...timersRef.current];
      nextTimers[stepIndex] = timer;
      commitTimers(nextTimers);
    },
    [commitTimers],
  );

  const finishTimer = useCallback(
    (stepIndex: number) => {
      updateTimer(stepIndex, {
        status: "finished",
        remainingSeconds: 0,
        endsAt: null,
      });
      onFinishRef.current(stepIndex);
    },
    [updateTimer],
  );

  const startTimer = useCallback(
    (stepIndex: number, durationSeconds: number) => {
      updateTimer(stepIndex, {
        status: "running",
        remainingSeconds: durationSeconds,
        endsAt: Date.now() + durationSeconds * 1000,
      });
    },
    [updateTimer],
  );

  const pauseTimer = useCallback(
    (stepIndex: number) => {
      const timer = timersRef.current[stepIndex];
      if (timer?.status !== "running" || timer.endsAt === null) return;

      const remainingSeconds = Math.max(
        0,
        Math.ceil((timer.endsAt - Date.now()) / 1000),
      );

      if (remainingSeconds === 0) {
        finishTimer(stepIndex);
        return;
      }

      updateTimer(stepIndex, {
        status: "paused",
        remainingSeconds,
        endsAt: null,
      });
    },
    [finishTimer, updateTimer],
  );

  const resumeTimer = useCallback(
    (stepIndex: number) => {
      const timer = timersRef.current[stepIndex];
      if (timer?.status !== "paused" || timer.remainingSeconds <= 0) return;

      updateTimer(stepIndex, {
        status: "running",
        remainingSeconds: timer.remainingSeconds,
        endsAt: Date.now() + timer.remainingSeconds * 1000,
      });
    },
    [updateTimer],
  );

  const resetTimer = useCallback(
    (stepIndex: number) => {
      updateTimer(stepIndex, {
        status: "idle",
        remainingSeconds: 0,
        endsAt: null,
      });
    },
    [updateTimer],
  );

  useCountdown(
    timers.some((timer) => timer.status === "running"),
    updateRunningTimers,
  );

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") updateRunningTimers();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [updateRunningTimers]);

  return {
    timers,
    startTimer,
    pauseTimer,
    resumeTimer,
    resetTimer,
  };
}

export { useStepTimers };
