import { useCallback, useState } from "react";

/**
 * A reusable boolean state hook.
 * The returned tuple keeps its value and function types.
 */
export function useToggle(
  initialValue: boolean = false
) {
  const [value, setValue] = useState(initialValue);

  const toggle = useCallback(() => {
    setValue((currentValue) => !currentValue);
  }, []);

  return [value, toggle, setValue] as const;
}
