import { memo } from 'react'
import { formatShortMoney } from '../../shared/formatMoney.ts'
import type { GrowthYear } from './growthApi.ts'

/** How many round amounts to show. */
const MOST_AMOUNTS = 4

/** This amount is always shown if it's reached. */
const MILLION = 1_000_000

/** The first digits of the round amounts: $10k, $25k, $50k, $100k, $250k and so on. */
const FIRST_DIGITS = ['1', '2.5', '5']

/** A round amount, and when the balance reaches it. */
type ReachedAmount = {
  /** The round amount in dollars, such as 25000. */
  amount: number
  /** The first year the balance is at least that much. */
  year: number
}

/** The props for Milestones. */
type MilestonesProps = {
  /** One row per year from the API, starting at year 0. */
  years: GrowthYear[]
}

/**
 * Shows when the balance first reaches some round amounts, and when growth first
 * passes the money put in.
 *
 * It's wrapped in memo, so React only draws it again when the years change. The
 * page itself updates on every step of a slider.
 *
 * @param props.years - One row per year from the API, starting at year 0.
 */
export const Milestones = memo(function Milestones({ years }: MilestonesProps) {
  const reachedAmounts = pickAmounts(findReachedAmounts(years))
  const growthRow = years.find((row) => Number(row.gains) > Number(row.contributions))
  const lastYear = years[years.length - 1].year

  return (
    <div className="flex flex-col gap-2">
      {reachedAmounts.length === 0 && (
        <p className="text-muted">Try more years or a bigger monthly amount.</p>
      )}

      <dl className="flex flex-col gap-2">
        {reachedAmounts.map(({ amount, year }) => (
          <Milestone
            key={amount}
            label={`Balance reaches ${formatShortMoney(amount)}`}
            when={`Year ${year}`}
          />
        ))}
        <Milestone
          label="Growth passes what you put in"
          when={
            growthRow
              ? `Year ${growthRow.year}`
              : `Not within ${lastYear} ${lastYear === 1 ? 'year' : 'years'}`
          }
        />
      </dl>
    </div>
  )
})

/**
 * Finds every round amount above the starting amount that the balance reaches.
 * It only compares the amounts from the API with the round ones.
 *
 * @param years - One row per year from the API, starting at year 0.
 * @returns The amounts, from small to big. It's empty if none is reached.
 */
function findReachedAmounts(years: GrowthYear[]): ReachedAmount[] {
  const balances = years.map((row) => Number(row.balance))
  const startingAmount = balances[0]
  const reachedAmounts: ReachedAmount[] = []

  // Each time around has one more zero: first $10k, $25k and $50k, then $100k,
  // $250k and $500k. It stops at the first amount that isn't reached, because
  // the bigger ones can't be reached either.
  for (let zeros = 4; ; zeros++) {
    for (const digits of FIRST_DIGITS) {
      // "2.5e4" means 2.5 with the point moved 4 places right, so 25000.
      const amount = Number(`${digits}e${zeros}`)
      if (amount <= startingAmount) {
        continue
      }

      // findIndex gives -1 if no balance is big enough.
      const index = balances.findIndex((balance) => balance >= amount)
      if (index === -1) {
        return reachedAmounts
      }
      reachedAmounts.push({ amount, year: years[index].year })
    }
  }
}

/**
 * Picks which amounts to show: the last four. If a million is reached but isn't
 * one of them, it takes the place of the smallest one.
 *
 * @param reachedAmounts - Every amount reached, from small to big.
 * @returns Up to four amounts, from small to big.
 */
function pickAmounts(reachedAmounts: ReachedAmount[]): ReachedAmount[] {
  const lastAmounts = reachedAmounts.slice(-MOST_AMOUNTS)
  const million = reachedAmounts.find((item) => item.amount === MILLION)

  if (million && !lastAmounts.includes(million)) {
    // An amount that didn't make the last four is smaller than all of them, so
    // it goes first.
    return [million, ...lastAmounts.slice(1)]
  }
  return lastAmounts
}

/** The props for Milestone. */
type MilestoneProps = {
  /** What happens, such as "Balance reaches $25k". */
  label: string
  /** When it happens, such as "Year 7". */
  when: string
}

/**
 * Shows one milestone: what happens on the left, and when on the right.
 *
 * @param props.label - What happens, such as "Balance reaches $25k".
 * @param props.when - When it happens, such as "Year 7".
 */
function Milestone({ label, when }: MilestoneProps) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted">{label}</dt>
      <dd className="text-right font-medium">{when}</dd>
    </div>
  )
}
