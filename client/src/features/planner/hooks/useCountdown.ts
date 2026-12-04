import { useEffect, useRef, useState } from "react";

function useCountdown(onFinish?: () => void) {
  const [remaining, setRemaining] = useState(0);
  const [started, setStarted] = useState(false);
  const onFinishRef = useRef(onFinish);
  const running = started && remaining > 0;
  const finished = started && remaining === 0;

  useEffect(() => {
    onFinishRef.current = onFinish;
  });

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setRemaining((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (finished) onFinishRef.current?.();
  }, [finished]);

  const start = (seconds?: number) => {
    if (seconds !== undefined) setRemaining(seconds);
    setStarted(true);
  };
  const pause = () => setStarted(false);
  const reset = () => {
    setStarted(false);
    setRemaining(0);
  };

  return { remaining, running, start, pause, reset };
}

export { useCountdown };