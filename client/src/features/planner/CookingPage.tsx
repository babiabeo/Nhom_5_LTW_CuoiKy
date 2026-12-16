import { useState } from "react";
import { Link, useParams } from "react-router";
import { RECIPES_API } from "@/api/recipe.api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useFetch } from "@/hooks/useFetch";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { SoundToggle } from "./components/SoundToggle";
import { StepNavigator } from "./components/StepNavigator";
import { TimerControls } from "./components/TimerControls";
import { useStepTimerAlerts } from "./hooks/useStepTimerAlerts";
import { useStepTimers } from "./hooks/useStepTimers";
import { prepareAlarm } from "./utils/alarmSound";
import { parseStepMinutes } from "./utils/parseStepMinutes";
import { Button } from "@/components/ui/button";
import { RiArrowLeftLine } from "@remixicon/react";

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
  );
  const { timers, startTimer, pauseTimer, resumeTimer, resetTimer } =
    useStepTimers(stepCount + 1, recipeId ?? "", handleTimerFinish);

  if (loading) return <p className="p-8">Đang tải...</p>;

  if (error || !recipe) {
    return (
      <section className="space-y-6">
        <p className="text-destructive">
          {error ?? "Không tìm thấy công thức."}
        </p>
        <Link to="/meal-plan" className="text-primary hover:underline">
          Quay lại thực đơn
        </Link>
      </section>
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
  const totalTimer = timers[totalTimerIndex];

  return (
    <section className="space-y-6">
      <Button
        variant="ghost"
        nativeButton={false}
        render={<Link to={`/recipes/${recipeId}`} />}
      >
        <RiArrowLeftLine data-icon="inline-start" />
        Quay lại món
      </Button>
      {/* <Link to="/meal-plan" className="text-sm text-primary hover:underline">
        ← Thực đơn tuần
      </Link> */}
      <h1 className="font-heading text-3xl font-bold">{recipe.title}</h1>
      <Tabs
        value={timerMode}
        onValueChange={(value) => {
          if (typeof value === "string") handleTimerModeChange(value);
        }}
        className="space-y-4"
      >
        <div className="flex justify-between">
          <TabsList>
            <TabsTrigger value="total">Hẹn tổng</TabsTrigger>
            <TabsTrigger value="steps">Hẹn từng bước</TabsTrigger>
          </TabsList>
          <SoundToggle
            enabled={soundOn}
            onToggle={() => {
              if (!soundOn) prepareAlarm();
              setSoundOn(!soundOn);
            }}
          />
        </div>
        <TabsContent
          value="total"
          hidden={timerMode !== "total"}
          className="flex flex-col lg:flex-row-reverse gap-6"
        >
          <TimerControls
            id="total-cooking-time"
            title="Hẹn giờ nấu cả món"
            inputLabel="tổng thời gian nấu cả món"
            suggestedMinutes={recipe.cookingTime}
            timer={
              totalTimer ?? {
                status: "idle",
                remainingSeconds: 0,
                endsAt: null,
              }
            }
            onStart={(durationSeconds) =>
              handleStart(totalTimerIndex, durationSeconds)
            }
            onPause={() => pauseTimer(totalTimerIndex)}
            onResume={() => handleResume(totalTimerIndex)}
            onReset={() => handleReset(totalTimerIndex)}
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
          className="flex flex-col lg:flex-row-reverse gap-6"
        >
          {recipe.steps.map((step, index) => (
            <TimerControls
              id={`step-${step.stepNumber}-${index}`}
              key={`${step.stepNumber}-${index}`}
              hidden={activeStepIndex !== index}
              title={`Hẹn giờ nấu bước ${step.stepNumber}`}
              inputLabel={`bước ${step.stepNumber}`}
              suggestedMinutes={parseStepMinutes(step.instruction) ?? 1}
              timer={
                timers[index] ?? {
                  status: "idle",
                  remainingSeconds: 0,
                  endsAt: null,
                }
              }
              onStart={(durationSeconds) => handleStart(index, durationSeconds)}
              onPause={() => pauseTimer(index)}
              onResume={() => handleResume(index)}
              onReset={() => handleReset(index)}
            />
          ))}
          <StepNavigator
            steps={recipe.steps}
            stepIndex={activeStepIndex}
            onStepChange={setStepIndex}
          />
        </TabsContent>
      </Tabs>
    </section>
  );
}

export { CookingPage };
