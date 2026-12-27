import { useEffect, useRef, useState } from 'react'

/**
 * Slows down a value that changes very often. While it keeps changing, this
 * passes on the newest value at most once per interval. When it stops, this
 * always passes on the final value.
 *
 * @param value - The value to slow down. If it's an object, it must stay the
 *   same object between renders, such as one kept in state.
 * @param interval - The shortest time between two updates, in milliseconds.
 * @param onHold - True to pass on nothing for now. When it turns false, only the
 *   newest value is passed on, and everything in between is skipped.
 * @returns The last value that was passed on.
 */
export function useThrottledValue<T>(value: T, interval: number, onHold: boolean): T {
  const [throttledValue, setThrottledValue] = useState(value)
  // When a value was last passed on. A ref keeps it without drawing again.
  const lastTime = useRef(0)

  useEffect(() => {
    if (onHold) {
      return
    }

    // Wait only for what's left of the interval. It's 0 if enough time has passed.
    const timeLeft = Math.max(0, lastTime.current + interval - performance.now())
    const timer = setTimeout(() => {
      lastTime.current = performance.now()
      setThrottledValue(value)
    }, timeLeft)
    // React runs this before the next change, so a newer value replaces this one.
    return () => clearTimeout(timer)
  }, [value, interval, onHold])

  return throttledValue
}
