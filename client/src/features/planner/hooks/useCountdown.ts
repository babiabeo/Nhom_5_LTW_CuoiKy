import { useEffect, useRef } from "react";

function useCountdown(enabled: boolean, onTick: () => void) {
  const onTickRef = useRef(onTick);

  useEffect(() => {
    onTickRef.current = onTick;
  }, [onTick]);

  useEffect(() => {
    if (!enabled) return;

    const intervalId = window.setInterval(() => {
      onTickRef.current();
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [enabled]);
}

export { useCountdown };