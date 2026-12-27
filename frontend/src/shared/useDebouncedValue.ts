import { useEffect, useState } from 'react'

/**
 * Waits until a value stops changing, then returns it. While it's still
 * changing, this returns the last value that settled.
 *
 * @param value - The value to watch. If it's an object, it must stay the same
 *   object between renders, such as one kept in state.
 * @param delay - How long to wait after the last change, in milliseconds.
 * @returns The latest value that stayed the same for the whole delay.
 */
export function useDebouncedValue<T>(value: T, delay: number): T {
  const [settledValue, setSettledValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setSettledValue(value), delay)
    // React runs this before the next change, so only the last timer finishes.
    return () => clearTimeout(timer)
  }, [value, delay])

  return settledValue
}
