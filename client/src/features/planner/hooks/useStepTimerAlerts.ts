import { createElement, useCallback, useEffect, useRef } from "react";
import type { Step } from "@/api/recipe.api";
import { StepTimerToast } from "../components/StepTimerToast";
import { playAlarm } from "../utils/alarmSound";
import { toast } from "sonner";

function useStepTimerAlerts(
  recipeId: string,
  steps: Step[],
  recipeTitle: string,
  soundOn: boolean,
  onNavigate: (stepIndex: number) => void,
) {
  const activeToastIds = useRef(new Set<string>());

  const getToastId = useCallback(
    (timerIndex: number) => {
      if (timerIndex === steps.length) return `cooking-total-${recipeId}`;
      const step = steps[timerIndex];
      return step ? `cooking-step-${recipeId}-${step.stepNumber}` : null;
    },
    [recipeId, steps],
  );

  const dismissStepToast = useCallback(
    (timerIndex: number) => {
      const toastId = getToastId(timerIndex);
      if (!toastId) return;
      toast.dismiss(toastId);
      activeToastIds.current.delete(toastId);
    },
    [getToastId],
  );

  const handleTimerFinish = useCallback(
    (finishedStepIndex: number) => {
      const step = steps[finishedStepIndex];
      const isTotalTimer = finishedStepIndex === steps.length;
      if (!isTotalTimer && !step) return;

      const toastId = getToastId(finishedStepIndex);
      if (!toastId) return;
      const instructionWords = step?.instruction.trim().split(/\s+/) ?? [];
      const title = isTotalTimer
        ? "Hết giờ tổng thời gian nấu cả món"
        : `Hết giờ bước ${step?.stepNumber}`;
      const description = isTotalTimer
        ? `${recipeTitle} đã hết thời gian hẹn giờ tổng.`
        : `${instructionWords.slice(0, 8).join(" ")}${instructionWords.length > 8 ? "..." : ""}`;
      activeToastIds.current.add(toastId);

      toast.custom(
        (id) =>
          createElement(StepTimerToast, {
            title,
            description,
            onClose: () => {
              activeToastIds.current.delete(toastId);
              toast.dismiss(id);
            },
            ...(!isTotalTimer
              ? {
                  onNavigate: () => {
                    onNavigate(finishedStepIndex);
                    activeToastIds.current.delete(toastId);
                    toast.dismiss(id);
                  },
                }
              : {}),
          }),
        { id: toastId, duration: Infinity },
      );

      if (soundOn) playAlarm();
    },
    [getToastId, onNavigate, recipeTitle, soundOn, steps],
  );

  useEffect(() => {
    const toastIds = activeToastIds.current;
    return () => {
      toastIds.forEach((toastId) => toast.dismiss(toastId));
      toastIds.clear();
    };
  }, [recipeId]);

  return { handleTimerFinish, dismissStepToast };
}

export { useStepTimerAlerts };
