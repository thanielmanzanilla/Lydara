import { formatMoney } from '../../shared/formatMoney.ts'
import type { GrowthYear } from './growthApi.ts'

/** The props for GrowthResults. */
type GrowthResultsProps = {
  /** One row per year from the API, starting at year 0. */
  years: GrowthYear[]
}

/**
 * Shows the final balance in big text, the amounts behind it, and what the
 * calculator assumes.
 *
 * @param props.years - One row per year from the API, starting at year 0.
 */
export function GrowthResults({ years }: GrowthResultsProps) {
  const first = years[0]
  const last = years[years.length - 1]
  const lostMoney = Number(last.gains) < 0

  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="text-muted">
          Balance after {last.year} {last.year === 1 ? 'year' : 'years'}
        </p>
        <p className="text-4xl font-semibold break-words text-gold">
          {formatMoney(last.balance)}
        </p>
      </div>

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {/* At year 0, the money put in is just the starting amount. */}
        <Amount label="Starting amount" value={first.contributions} />
        <Amount label="Total added" value={last.added} />
        <Amount label="Growth" value={last.gains} isLoss={lostMoney} />
        <Amount label="In today's dollars" value={last.real_balance} />
      </dl>

      <p className="text-xs text-muted">
        Assumes the same return every year, with money added at the end of each month.
        Taxes and fees aren't included. Real returns aren't guaranteed.
      </p>
    </div>
  )
}

/** The props for Amount. */
type AmountProps = {
  /** What the amount is, such as "Growth". */
  label: string
  /** The amount in dollars, as text from the API. */
  value: string
  /** True to show it in the loss color. */
  isLoss?: boolean
}

/**
 * Shows one amount with its label above it.
 *
 * @param props - See AmountProps above for what each one is for.
 */
function Amount({ label, value, isLoss = false }: AmountProps) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className={`text-base font-medium break-words ${isLoss ? 'text-loss' : ''}`}>
        {formatMoney(value)}
      </dd>
    </div>
  )
}
