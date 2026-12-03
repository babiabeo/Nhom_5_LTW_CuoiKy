import { useCallback, useEffect, useState } from "react";

export function useCountdown() {
  const [remaining, setRemaining] = useState(0);
  const [started, setStarted] = useState(false);
  const running = started && remaining > 0;
  const finished = started && remaining === 0;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setRemaining((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const start = useCallback((seconds?: number) => {
    if (seconds !== undefined) setRemaining(seconds);
    setStarted(true);
  }, []);
  const pause = useCallback(() => setStarted(false), []);
  const reset = useCallback(() => {
    setStarted(false);
    setRemaining(0);
  }, []);

  return { remaining, running, finished, start, pause, reset };
}