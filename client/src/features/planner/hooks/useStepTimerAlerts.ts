import { useCallback, useEffect, useRef } from "react";
import type { Step } from "@/api/recipe.api";
import { toast } from "@/components/ui/toast";
import { playAlarm } from "../utils/alarmSound";

function useStepTimerAlerts(
  recipeId: string,
  steps: Step[],
  recipeTitle: string,
  soundOn: boolean,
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
      toast.close(toastId);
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
        ? "Hết thời gian nấu cả món"
        : `Hết thời gian nấu bước ${step?.stepNumber}`;
      const description = isTotalTimer
        ? `Hết thời gian nấu cả món ${recipeTitle}`
        : `${instructionWords.slice(0, 8).join(" ")}${instructionWords.length > 8 ? "..." : ""}`;
      activeToastIds.current.add(toastId);

      toast.add({
        id: toastId,
        title,
        description,
        type: "info",
        timeout: 0,
        priority: "high",
        onClose: () => {
          activeToastIds.current.delete(toastId);
        },
      });

      if (soundOn) playAlarm();
    },
    [getToastId, recipeTitle, soundOn, steps],
  );

  useEffect(() => {
    const toastIds = activeToastIds.current;
    return () => {
      toastIds.forEach((toastId) => toast.close(toastId));
      toastIds.clear();
    };
  }, [recipeId]);

  return { handleTimerFinish, dismissStepToast };
}

export { useStepTimerAlerts };
