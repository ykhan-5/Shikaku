import { useState, useRef, useCallback, useEffect } from 'react';

export function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const tenths = Math.floor((ms % 1000) / 100);
  if (minutes > 0) {
    return `${minutes}:${seconds.toString().padStart(2, '0')}.${tenths}`;
  }
  return `${seconds}.${tenths}`;
}

export function useTimer() {
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const rafRef = useRef<number>(0);
  // Accumulated time from previous runs (for pause/resume)
  const accumulatedRef = useRef(0);

  const start = useCallback(() => {
    const now = Date.now();
    accumulatedRef.current = 0;
    setStartTime(now);
    setElapsed(0);
    setIsRunning(true);
  }, []);

  const stop = useCallback(() => {
    setIsRunning(false);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  const pause = useCallback(() => {
    if (!isRunning || startTime === null) return;
    accumulatedRef.current += Date.now() - startTime;
    setIsRunning(false);
    setStartTime(null);
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, [isRunning, startTime]);

  const resume = useCallback(() => {
    if (isRunning) return;
    const now = Date.now();
    setStartTime(now);
    setIsRunning(true);
  }, [isRunning]);

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    setStartTime(null);
    setElapsed(0);
    accumulatedRef.current = 0;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
  }, []);

  useEffect(() => {
    if (!isRunning || startTime === null) return;

    const tick = () => {
      setElapsed(accumulatedRef.current + (Date.now() - startTime));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [isRunning, startTime]);

  return {
    elapsed,
    formatted: formatTime(elapsed),
    start,
    stop,
    pause,
    resume,
    reset: resetTimer,
    isRunning,
  };
}
