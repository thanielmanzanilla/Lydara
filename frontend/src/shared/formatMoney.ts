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
