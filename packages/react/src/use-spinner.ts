'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseSpinnerOptions {
  /** Initial progress value (default `undefined`). */
  initialProgress?: number;
  /** Optional delay in milliseconds before setting `isLoading = true`. */
  delayMs?: number;
}

export interface UseSpinnerTaskHelpers {
  readonly signal: AbortSignal;
  readonly setProgress: (value: number | undefined) => void;
}

export type SpinnerTask<T> =
  | Promise<T>
  | ((helpers: UseSpinnerTaskHelpers) => Promise<T>);

export interface UseSpinnerResult {
  readonly isLoading: boolean;
  readonly progress: number | undefined;
  readonly error: unknown;
  run<T>(task: SpinnerTask<T>): Promise<T>;
  setProgress(value: number | undefined): void;
  reset(): void;
}

/**
 * Lightweight React hook tracking async loading state, progress, and errors.
 * Automatically clears on resolve/reject, ignores stale superseded runs,
 * and cleans up pending timers and abort controllers on unmount.
 */
export function useSpinner(options: UseSpinnerOptions = {}): UseSpinnerResult {
  const { initialProgress, delayMs = 0 } = options;
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgressState] = useState<number | undefined>(
    initialProgress,
  );
  const [error, setError] = useState<unknown>(undefined);

  const mountedRef = useRef(true);
  const runIdRef = useRef(0);
  const delayTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const abortRef = useRef<AbortController | undefined>(undefined);

  const clearTimers = useCallback(() => {
    if (delayTimerRef.current !== undefined) {
      clearTimeout(delayTimerRef.current);
      delayTimerRef.current = undefined;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      runIdRef.current += 1;
      clearTimers();
      abortRef.current?.abort();
      abortRef.current = undefined;
    };
  }, [clearTimers]);

  const setProgress = useCallback((value: number | undefined) => {
    if (!mountedRef.current) return;
    setProgressState(value);
  }, []);

  const reset = useCallback(() => {
    runIdRef.current += 1;
    clearTimers();
    abortRef.current?.abort();
    abortRef.current = undefined;
    if (!mountedRef.current) return;
    setIsLoading(false);
    setProgressState(initialProgress);
    setError(undefined);
  }, [clearTimers, initialProgress]);

  const run = useCallback(
    async <T,>(task: SpinnerTask<T>): Promise<T> => {
      const id = ++runIdRef.current;
      clearTimers();
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (mountedRef.current) {
        setError(undefined);
        if (delayMs > 0) {
          delayTimerRef.current = setTimeout(() => {
            if (mountedRef.current && runIdRef.current === id) {
              setIsLoading(true);
            }
          }, delayMs);
        } else {
          setIsLoading(true);
        }
      }

      try {
        const promise =
          typeof task === 'function'
            ? task({
                signal: controller.signal,
                setProgress: (value) => {
                  if (mountedRef.current && runIdRef.current === id) {
                    setProgressState(value);
                  }
                },
              })
            : task;
        return await promise;
      } catch (err) {
        if (mountedRef.current && runIdRef.current === id) {
          setError(err);
        }
        throw err;
      } finally {
        if (runIdRef.current === id) {
          clearTimers();
          if (mountedRef.current) {
            setIsLoading(false);
          }
        }
      }
    },
    [clearTimers, delayMs],
  );

  return { isLoading, progress, error, run, setProgress, reset };
}
