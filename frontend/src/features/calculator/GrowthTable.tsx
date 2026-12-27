import { memo, useState } from 'react'
import { formatMoney } from '../../shared/formatMoney.ts'
import type { GrowthYear } from './growthApi.ts'

/** How many years the table shows before someone asks for all of them. */
const FIRST_YEARS = 10

/** The props for GrowthTable. */
type GrowthTableProps = {
  /** One row per year from the API, starting at year 0. */
  years: GrowthYear[]
}

/**
 * Shows the exact amounts for each year. It starts with the first 10 years, and
 * a button shows the rest.
 *
 * It's wrapped in memo, so React only draws it again when the years change. The
 * page itself updates on every step of a slider.
 *
 * @param props.years - One row per year from the API, starting at year 0.
 */
export const GrowthTable = memo(function GrowthTable({ years }: GrowthTableProps) {
  const [showAll, setShowAll] = useState(false)

  // Year 0 is the start, before anything is added or grows, so leave it out.
  const allRows = years.slice(1)
  const rows = showAll ? allRows : allRows.slice(0, FIRST_YEARS)

  return (
    <div className="flex flex-col items-start gap-3">
      {/* The rows scroll inside this box, so the header can stay at its top.
          tabIndex lets people scroll it with the keyboard. */}
      <div
        className="max-h-96 w-full overflow-auto"
        role="region"
        aria-label="Year by year"
        tabIndex={0}
      >
        <table className="w-full border-separate border-spacing-0 text-right whitespace-nowrap">
          <thead className="sticky top-0 bg-card text-xs text-muted">
            <tr>
              <HeaderCell name="Year" />
              <HeaderCell name="Total added" />
              <HeaderCell name="Growth" />
              <HeaderCell name="Balance" />
              <HeaderCell name="In today's dollars" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.year}>
                <AmountCell text={String(row.year)} />
                <AmountCell text={formatMoney(row.added)} />
                <AmountCell text={formatMoney(row.gains)} isLoss={Number(row.gains) < 0} />
                <AmountCell text={formatMoney(row.balance)} />
                <AmountCell text={formatMoney(row.real_balance)} />
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {allRows.length > FIRST_YEARS && (
        <button
          type="button"
          className="cursor-pointer text-xs font-medium text-gold hover:text-gold-hover"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? `Show first ${FIRST_YEARS} years` : 'Show all years'}
        </button>
      )}
    </div>
  )
})

/** The props for HeaderCell. */
type HeaderCellProps = {
  /** The column's name, such as "Growth". */
  name: string
}

/**
 * Shows the name at the top of one column.
 *
 * @param props.name - The column's name, such as "Growth".
 */
function HeaderCell({ name }: HeaderCellProps) {
  return (
    <th scope="col" className="border-b border-line px-3 py-1.5 font-medium">
      {name}
    </th>
  )
}

/** The props for AmountCell. */
type AmountCellProps = {
  /** The text to show, such as "$36,776.69". */
  text: string
  /** True to show it in the loss color. */
  isLoss?: boolean
}

/**
 * Shows one number in the table.
 *
 * @param props.text - The text to show, such as "$36,776.69".
 * @param props.isLoss - True to show it in the loss color.
 */
function AmountCell({ text, isLoss = false }: AmountCellProps) {
  return (
    <td className={`border-b border-line px-3 py-1.5 ${isLoss ? 'text-loss' : ''}`}>
      {text}
    </td>
  )
}
