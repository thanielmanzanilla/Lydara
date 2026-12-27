/** Amounts from here up use the short form. This is one quadrillion. */
const SHORT_FORM_START = 1e15

/** Adds the dollar sign and commas. A tiny loss that rounds to 0 gets no minus sign. */
const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  signDisplay: 'negative',
})

/**
 * Turns an amount from the API into text for the page.
 *
 * @param amount - The amount in dollars, as text, such as "36776.69".
 * @returns Text such as "$36,776.69", or "$1.05e+221" for a quadrillion or more.
 */
export function formatMoney(amount: string): string {
  // Number is fine for picking the form and showing 3 digits, but it can't hold
  // every cent of a big amount. The full form below uses the text itself.
  const size = Math.abs(Number(amount))
  if (size >= SHORT_FORM_START) {
    const sign = amount.startsWith('-') ? '-' : ''
    return `${sign}$${size.toExponential(2)}`
  }

  return dollars.format(amount as Intl.StringNumericLiteral)
}

/** Shortens an amount, such as "$10K" or "$1.5M". */
const shortDollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  notation: 'compact',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

/**
 * Turns a number into a short label for the side of a chart. It's rounded, so
 * use formatMoney to show an exact amount.
 *
 * @param amount - The amount in dollars. It must be 0 or more.
 * @returns Text such as "$10k" or "$1.5M", or "$2.5e+20" for a quadrillion or more.
 */
export function formatShortMoney(amount: number): string {
  if (amount >= SHORT_FORM_START) {
    // Keep 3 digits, but drop zeros at the end: 2.5e+20, not 2.50e+20.
    return `$${Number(amount.toPrecision(3)).toExponential()}`
  }

  return shortDollars.format(amount).replace('K', 'k')
}
