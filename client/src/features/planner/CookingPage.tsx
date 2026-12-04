import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { toast } from "sonner";
import { RECIPES_API } from "@/api/recipe.api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useFetch } from "@/hooks/useFetch";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { TimerDisplay } from "./components/TimerDisplay";
import { useCountdown } from "./hooks/useCountdown";
import { playAlarm, prepareAlarm } from "./utils/alarmSound";

const FINISHED_TOAST_ID = "cooking-timer-finished";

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
  const [minutes, setMinutes] = useState("1");
  const [soundOn, setSoundOn] = useLocalStorage("cooking-timer-sound", true);
  const { remaining, running, start, pause, reset } = useCountdown(() => {
    toast.success("Đã hết giờ!", {
      id: FINISHED_TOAST_ID,
      description: `Món ${recipe?.title ?? ""} đã đủ thời gian hẹn giờ.`,
      duration: Infinity,
      closeButton: true,
    });
    if (soundOn) playAlarm();
  });

  useEffect(() => {
    return () => {
      toast.dismiss(FINISHED_TOAST_ID);
    };
  }, []);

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

  const handleStart = () => {
    toast.dismiss(FINISHED_TOAST_ID);
    if (soundOn) prepareAlarm();
    if (remaining > 0) start();
    else if (Number(minutes) > 0) start(Number(minutes) * 60);
  };

  const handleReset = () => {
    toast.dismiss(FINISHED_TOAST_ID);
    reset();
  };

  const handleToggleSound = () => {
    if (!soundOn) prepareAlarm();
    setSoundOn(!soundOn);
  };

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      <Link to="/meal-plan" className="text-sm text-primary hover:underline">
        ← Thực đơn tuần
      </Link>
      <h1 className="font-heading text-3xl font-bold">{recipe.title}</h1>

      <Card>
        <CardContent className="space-y-4 p-6">
          {recipe.steps.length === 0 ? (
            <p>Công thức chưa có bước nấu.</p>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                Bước {stepIndex + 1} / {recipe.steps.length}
              </p>
              <p className="min-h-24 text-lg">
                {recipe.steps[stepIndex].instruction}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  disabled={stepIndex === 0}
                  onClick={() => setStepIndex(stepIndex - 1)}
                >
                  Trước
                </Button>
                <Button
                  disabled={stepIndex >= recipe.steps.length - 1}
                  onClick={() => setStepIndex(stepIndex + 1)}
                >
                  Tiếp theo
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <TimerDisplay
        minutes={minutes}
        remaining={remaining}
        running={running}
        soundOn={soundOn}
        onMinutesChange={setMinutes}
        onStart={handleStart}
        onPause={pause}
        onReset={handleReset}
        onToggleSound={handleToggleSound}
      />
    </main>
  );
}

export { CookingPage };