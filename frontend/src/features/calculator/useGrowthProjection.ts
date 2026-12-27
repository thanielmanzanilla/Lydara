import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useDebouncedValue } from '../../shared/useDebouncedValue.ts'
import { fetchGrowthProjection } from './growthApi.ts'
import type { GrowthYear } from './growthApi.ts'
import { areInputsAllowed } from './inputs.ts'
import type { CalculatorInputs } from './inputs.ts'

/** What useGrowthProjection returns. */
type GrowthProjection = {
  /** One row per year. It's undefined if there's nothing to show yet. */
  years: GrowthYear[] | undefined
  /** False if an input is empty or not allowed, so nothing was sent. */
  inputsAllowed: boolean
  /** True if the last request failed. */
  failed: boolean
}

/**
 * Gets the projection for the calculator's inputs. It sends a new request 300 ms
 * after the last change, and keeps the last results until the new ones arrive.
 *
 * @param inputs - The calculator's inputs, kept in the page's state.
 * @returns The results, and whether something is wrong.
 */
export function useGrowthProjection(inputs: CalculatorInputs): GrowthProjection {
  const settledInputs = useDebouncedValue(inputs, 300)
  const inputsAllowed = areInputsAllowed(settledInputs)
  const [lastRequestFailed, setLastRequestFailed] = useState(false)

  const query = useQuery({
    // A new key means a new request. TanStack Query remembers the result of each
    // key, so going back to earlier inputs shows their result right away.
    queryKey: ['growth-projection', settledInputs],
    queryFn: async () => {
      try {
        const years = await fetchGrowthProjection(settledInputs)
        setLastRequestFailed(false)
        return years
      } catch (error) {
        setLastRequestFailed(true)
        throw error
      }
    },
    enabled: inputsAllowed,
    // After a failure, don't bring back old results while trying again.
    placeholderData: lastRequestFailed ? undefined : keepPreviousData,
    // The same inputs always give the same answer, so never ask twice.
    staleTime: Infinity,
    // Show a failure right away, instead of trying again behind old results.
    retry: false,
    // Without this, requests wait silently when the computer is offline.
    networkMode: 'always',
  })

  return { years: query.data, inputsAllowed, failed: query.isError }
}
