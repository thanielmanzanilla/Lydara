import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useThrottledValue } from '../../shared/useThrottledValue.ts'
import { fetchGrowthProjection } from './growthApi.ts'
import type { GrowthYear } from './growthApi.ts'
import { areInputsAllowed } from './inputs.ts'
import type { CalculatorInputs } from './inputs.ts'

/** The shortest time between two requests, in milliseconds. */
const REQUEST_INTERVAL = 50

/**
 * How long to wait before trying the same inputs again, in milliseconds. It's
 * longer than REQUEST_INTERVAL, so if there are newer inputs, they go first.
 */
const RETRY_DELAY = 100

/** How long to remember results that aren't on the page anymore, in milliseconds. */
const REMEMBER_TIME = 30_000

/** What useGrowthProjection returns. */
type GrowthProjection = {
  /** One row per year. It's undefined if there's nothing to show yet. */
  years: GrowthYear[] | undefined
  /** False if an input is empty or not allowed, so nothing was sent. */
  inputsAllowed: boolean
  /** True if at least two requests in a row failed. */
  failed: boolean
}

/**
 * Gets the projection for the calculator's inputs. It sends one request at a time,
 * at most every 50 ms. If the inputs change during a request, it sends the newest
 * ones next and skips the rest, so the final ones are always sent. It keeps the
 * last results until the new ones arrive.
 *
 * @param inputs - The calculator's inputs, kept in the page's state.
 * @returns The results, and whether something is wrong.
 */
export function useGrowthProjection(inputs: CalculatorInputs): GrowthProjection {
  const [isSending, setIsSending] = useState(false)
  // How many requests in a row have failed.
  const [failures, setFailures] = useState(0)
  const sentInputs = useThrottledValue(inputs, REQUEST_INTERVAL, isSending)

  const query = useQuery({
    // A new key means a new request. TanStack Query remembers the result of each
    // key, so going back to earlier inputs shows their result right away.
    queryKey: ['growth-projection', sentInputs],
    // TanStack Query uses the signal to cancel the request if someone leaves the
    // page. A cancelled request must not change anything here.
    queryFn: async ({ signal }) => {
      setIsSending(true)
      try {
        const years = await fetchGrowthProjection(sentInputs, signal)
        setFailures(0)
        return years
      } catch (error) {
        if (!signal.aborted) {
          setFailures((count) => count + 1)
        }
        throw error
      } finally {
        if (!signal.aborted) {
          setIsSending(false)
        }
      }
    },
    enabled: areInputsAllowed(sentInputs),
    // Keep the last results up, unless the error message is showing.
    placeholderData: failures < 2 ? keepPreviousData : undefined,
    // The same inputs always give the same answer, so never ask twice.
    staleTime: Infinity,
    // Forget unused results soon, because one drag can bring in hundreds.
    gcTime: REMEMBER_TIME,
    // After a first failure, try once more. If the inputs change before that, the
    // newest ones are sent instead, and they are the second try.
    retry: failures === 0 ? 1 : false,
    retryDelay: RETRY_DELAY,
    // Without this, requests wait silently when the computer is offline.
    networkMode: 'always',
  })

  return {
    years: query.data,
    // Check the newest inputs, so a mistake shows without waiting for a request.
    inputsAllowed: areInputsAllowed(inputs),
    // Keep saying so until new results arrive.
    failed: failures >= 2 && !query.data,
  }
}
