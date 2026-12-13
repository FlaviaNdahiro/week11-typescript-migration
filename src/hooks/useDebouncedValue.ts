import { useEffect, useState } from "react";

/**
 * Returns a delayed version of any value.
 * The value updates only after the user stops changing it
 * for the specified number of milliseconds.
 */
export function useDebouncedValue<T>(
  value: T,
  delayMs: number = 300
): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [value, delayMs]);

  return debouncedValue;
}
