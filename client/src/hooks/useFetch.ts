import { useCallback, useEffect, useState, type DependencyList } from "react";

interface UseFetchOptions {
  enabled?: boolean;
}

interface UseFetchResult<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

interface Settled<T> {
  key: string;
  data: T | null;
  error: string | null;
}

export function useFetch<T>(
  fetcher: (signal: AbortSignal) => Promise<T>, // one of functions in SERVER_API in src/api/index.ts
  deps: DependencyList = [],
  { enabled = true }: UseFetchOptions = {},
): UseFetchResult<T> {
  const [trigger, setTrigger] = useState<number>(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  const key = JSON.stringify([...deps, trigger]);

  const refetch = useCallback(() => {
    setTrigger((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    const controller = new AbortController();

    fetcher(controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        setSettled({ key, data: res, error: null });
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setSettled((prev) => ({
          key,
          data: prev?.data ?? null,
          error: err?.message || "Không thể tải dữ liệu",
        }));
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, enabled]);

  const current = settled && settled.key === key ? settled : null;

  return {
    data: settled?.data ?? null,
    loading: enabled && current === null,
    error: current?.error ?? null,
    refetch,
  };
}
