import { useState } from "react";
import { Link, useParams } from "react-router";
import { RECIPES_API } from "@/api/recipe.api";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useFetch } from "@/hooks/useFetch";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { RunningTimers } from "./components/RunningTimers";
import { SoundToggle } from "./components/SoundToggle";
import { StepNavigator } from "./components/StepNavigator";
import { StepTimer } from "./components/StepTimer";
import { TimerControls } from "./components/TimerControls";
import { useStepTimerAlerts } from "./hooks/useStepTimerAlerts";
import { useStepTimers } from "./hooks/useStepTimers";
import { prepareAlarm } from "./utils/alarmSound";

function CookingPage() {
  const { recipeId } = useParams();
  const {
    data: recipe,
    loading,
    error,
  } = useFetch(
    (signal) => RECIPES_API.getById(recipeId ?? "", signal),
    [recipeId],
    { enabled: Boolean(recipeId) },
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [timerMode, setTimerMode] = useState<"total" | "steps">("steps");
  const [soundOn, setSoundOn] = useLocalStorage("cooking-timer-sound", true);
  const stepCount = recipe?.steps.length ?? 0;
  const activeStepIndex = Math.min(stepIndex, Math.max(0, stepCount - 1));
  const { handleTimerFinish, dismissStepToast } = useStepTimerAlerts(
    recipeId ?? "",
    recipe?.steps ?? [],
    recipe?.title ?? "",
    soundOn,
    setStepIndex,
  );
  const { timers, startTimer, pauseTimer, resumeTimer, resetTimer } =
    useStepTimers(stepCount + 1, recipeId ?? "", handleTimerFinish);

  if (loading) return <p className="p-8">Đang tải...</p>;

  if (error || !recipe) {
    return (
      <main className="mx-auto max-w-2xl space-y-4 px-4 py-8">
        <p className="text-destructive">{error ?? "Không tìm thấy công thức."}</p>
        <Link to="/meal-plan" className="text-primary hover:underline">
          Quay lại thực đơn
        </Link>
      </main>
    );
  }

  const handleStart = (timerIndex: number, durationSeconds: number) => {
    dismissStepToast(timerIndex);
    if (soundOn) prepareAlarm();
    startTimer(timerIndex, durationSeconds);
  };

  const handleResume = (timerIndex: number) => {
    dismissStepToast(timerIndex);
    if (soundOn) prepareAlarm();
    resumeTimer(timerIndex);
  };

  const handleReset = (timerIndex: number) => {
    dismissStepToast(timerIndex);
    resetTimer(timerIndex);
  };

  const totalTimerIndex = recipe.steps.length;
  const handleTimerModeChange = (nextMode: string) => {
    if (nextMode !== "total" && nextMode !== "steps") return;
    if (nextMode === timerMode) return;

    if (timerMode === "steps") {
      recipe.steps.forEach((_, index) => handleReset(index));
    } else {
      handleReset(totalTimerIndex);
    }

    setTimerMode(nextMode);
  };
  const runningStepTimers = timers.flatMap((timer, index) =>
    index < totalTimerIndex &&
    (timer.status === "running" || timer.status === "paused")
      ? [
          {
            timerIndex: index,
            stepIndex: index,
            label: `Bước ${recipe.steps[index].stepNumber}`,
            remainingSeconds: timer.remainingSeconds,
            status: timer.status,
          },
        ]
      : [],
  );
  const totalTimer = timers[totalTimerIndex];
  const runningTotalTimers =
    totalTimer?.status === "running" || totalTimer?.status === "paused"
      ? [
          {
            timerIndex: totalTimerIndex,
            stepIndex: null,
            label: "Cả món",
            remainingSeconds: totalTimer.remainingSeconds,
            status: totalTimer.status,
          },
        ]
      : [];

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      <Link to="/meal-plan" className="text-sm text-primary hover:underline">
        ← Thực đơn tuần
      </Link>
      <h1 className="font-heading text-3xl font-bold">{recipe.title}</h1>
      <div className="flex justify-end">
        <SoundToggle
          enabled={soundOn}
          onToggle={() => {
            if (!soundOn) prepareAlarm();
            setSoundOn(!soundOn);
          }}
        />
      </div>
      <Tabs
        value={timerMode}
        onValueChange={(value) => {
          if (typeof value === "string") handleTimerModeChange(value);
        }}
        className="space-y-4"
      >
        <TabsList>
          <TabsTrigger value="total">Hẹn tổng</TabsTrigger>
          <TabsTrigger value="steps">Hẹn các bước</TabsTrigger>
        </TabsList>
        <TabsContent
          value="total"
          hidden={timerMode !== "total"}
          className="space-y-6"
        >
          <TimerControls
            title="Hẹn giờ tổng thời gian nấu cả món"
            inputLabel="tổng thời gian nấu cả món"
            suggestedMinutes={recipe.cookingTime}
            timer={totalTimer ?? {
              status: "idle",
              remainingSeconds: 0,
              endsAt: null,
            }}
            onStart={(durationSeconds) =>
              handleStart(totalTimerIndex, durationSeconds)
            }
            onPause={() => pauseTimer(totalTimerIndex)}
            onResume={() => handleResume(totalTimerIndex)}
            onReset={() => handleReset(totalTimerIndex)}
          />
          <RunningTimers
            timers={runningTotalTimers}
            onNavigate={setStepIndex}
            onPause={pauseTimer}
            onResume={handleResume}
            onStop={handleReset}
          />
          <StepNavigator
            steps={recipe.steps}
            stepIndex={activeStepIndex}
            onStepChange={setStepIndex}
          />
        </TabsContent>
        <TabsContent
          value="steps"
          hidden={timerMode !== "steps"}
          className="space-y-6"
        >
          <RunningTimers
            timers={runningStepTimers}
            onNavigate={setStepIndex}
            onPause={pauseTimer}
            onResume={handleResume}
            onStop={handleReset}
          />
          <StepNavigator
            steps={recipe.steps}
            stepIndex={activeStepIndex}
            onStepChange={setStepIndex}
          />
          {recipe.steps.map((step, index) => (
            <div
              key={`${step.stepNumber}-${index}`}
              hidden={activeStepIndex !== index}
            >
              <StepTimer
                stepNumber={step.stepNumber}
                instruction={step.instruction}
                timer={timers[index] ?? {
                  status: "idle",
                  remainingSeconds: 0,
                  endsAt: null,
                }}
                onStart={(durationSeconds) => handleStart(index, durationSeconds)}
                onPause={() => pauseTimer(index)}
                onResume={() => handleResume(index)}
                onReset={() => handleReset(index)}
              />
            </div>
          ))}
        </TabsContent>
      </Tabs>
    </main>
  );
}

export { CookingPage };