/** The calculator's five inputs, as the text in their number boxes. */
export type CalculatorInputs = {
  /** The starting amount, in dollars. */
  startingAmount: string
  /** The amount added each month, in dollars. */
  monthlyAmount: string
  /** How many years the money grows. */
  years: string
  /** The yearly return in percent, so 7% is "7". */
  annualReturn: string
  /** The yearly rise in prices in percent, so 2% is "2". */
  inflation: string
}

/**
 * The lowest and highest value allowed for each input. These must match the limits
 * in backend/app/modules/tools/schemas.py. There, 1000% is written as 10.
 */
export const LIMITS = {
  startingAmount: { min: 0, max: 1_000_000_000_000 },
  monthlyAmount: { min: 0, max: 1_000_000_000_000 },
  years: { min: 1, max: 200 },
  annualReturn: { min: -99, max: 1000 },
  inflation: { min: 0, max: 1000 },
}

/**
 * Works out what to tell someone about the value they typed.
 *
 * @param value - The text in the number box.
 * @param min - The lowest value allowed.
 * @param max - The highest value allowed.
 * @param wholeNumber - True if only whole numbers are allowed.
 * @returns A short message, or empty text if the value is fine.
 */
export function getMessage(
  value: string,
  min: number,
  max: number,
  wholeNumber: boolean,
): string {
  if (value === '') {
    return 'Enter a number.'
  }

  const number = Number(value)
  if (number < min) {
    return 'This number is too low.'
  }
  if (number > max) {
    return 'This number is too high.'
  }
  if (wholeNumber && !Number.isInteger(number)) {
    return 'Enter a whole number.'
  }
  return ''
}

/**
 * Checks whether all five inputs can be sent to the backend.
 *
 * @param inputs - The calculator's inputs.
 * @returns True if none of them is empty or outside its limits.
 */
export function areInputsAllowed(inputs: CalculatorInputs): boolean {
  const messages = [
    getMessage(inputs.startingAmount, LIMITS.startingAmount.min, LIMITS.startingAmount.max, false),
    getMessage(inputs.monthlyAmount, LIMITS.monthlyAmount.min, LIMITS.monthlyAmount.max, false),
    getMessage(inputs.years, LIMITS.years.min, LIMITS.years.max, true),
    getMessage(inputs.annualReturn, LIMITS.annualReturn.min, LIMITS.annualReturn.max, false),
    getMessage(inputs.inflation, LIMITS.inflation.min, LIMITS.inflation.max, false),
  ]
  return messages.every((message) => message === '')
}
