import type { CalculatorInputs } from './inputs.ts'

/**
 * One year of the projection. The amounts are in dollars. They're text, such as
 * "36776.69", because a JavaScript number can't hold every amount exactly.
 */
export type GrowthYear = {
  /** The year number. 0 is the start. */
  year: number
  /** The monthly contributions so far, without the starting amount. */
  added: string
  /** The money put in so far: the starting amount plus added. */
  contributions: string
  /** What it's all worth. */
  balance: string
  /** How much of the balance is growth. It's negative if money was lost. */
  gains: string
  /** What the balance would buy at today's prices. */
  real_balance: string
}

/** What the backend sends back. */
type GrowthResponse = {
  /** One row per year, starting at year 0. */
  years: GrowthYear[]
}

/**
 * Asks the backend to work out how the money grows.
 *
 * @param inputs - The calculator's inputs. They must all be allowed.
 * @param signal - Cancels the request when it's no longer needed.
 * @returns One row per year, starting at year 0. It throws an error if the
 *   request is cancelled, or if the backend can't be reached or doesn't give a
 *   normal answer.
 */
export async function fetchGrowthProjection(
  inputs: CalculatorInputs,
  signal: AbortSignal,
): Promise<GrowthYear[]> {
  const response = await fetch('/api/v1/tools/growth-projection', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      initial_amount: inputs.startingAmount,
      monthly_contribution: inputs.monthlyAmount,
      years: Number(inputs.years),
      annual_return: percentToDecimal(inputs.annualReturn),
      inflation: percentToDecimal(inputs.inflation),
    }),
    // Stop when the request is cancelled, or after 5 seconds, so a stuck server
    // doesn't leave old numbers up.
    signal: AbortSignal.any([signal, AbortSignal.timeout(5000)]),
  })

  // fetch doesn't fail on error codes such as 502, so check response.ok.
  if (!response.ok) {
    throw new Error(`The server answered with status ${response.status}`)
  }

  const data: GrowthResponse = await response.json()
  return data.years
}

/**
 * Turns a percent into a decimal by moving the decimal point two places left in
 * the text. Dividing by 100 could add a tiny rounding error.
 *
 * @param percent - The percent as text, such as "7" or "-2.5".
 * @returns The decimal as text, such as "0.07" or "-0.025".
 */
export function percentToDecimal(percent: string): string {
  // A number box also accepts text such as "1e2", which means 100.
  const [number, exponent] = percent.toLowerCase().split('e')

  const sign = number.startsWith('-') ? '-' : ''
  const [whole, fraction = ''] = number.replace('-', '').split('.')

  // Zeros in front make sure there are enough digits: "7" becomes "007".
  const digits = whole.padStart(3, '0')
  const decimal = `${sign}${digits.slice(0, -2)}.${digits.slice(-2)}${fraction}`

  return exponent === undefined ? decimal : `${decimal}e${exponent}`
}
