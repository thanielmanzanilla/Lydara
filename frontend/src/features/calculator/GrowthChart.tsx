import { memo } from 'react'
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatMoney, formatShortMoney } from '../../shared/formatMoney.ts'
import type { GrowthYear } from './growthApi.ts'

/** How each line looks. The chart, the legend and the hover box all use these. */
const BALANCE = { name: 'Balance', color: 'var(--color-gold)', width: 3, dashes: '' }
const TODAYS_DOLLARS = {
  name: "In today's dollars",
  color: 'var(--color-fg)',
  width: 1,
  dashes: '',
}
const PUT_IN = {
  name: 'What you put in',
  color: 'var(--color-muted)',
  width: 1.5,
  dashes: '5 4',
}

/** The size and color of the labels along the sides. */
const AXIS_LABEL = { fill: 'var(--color-muted)', fontSize: 12 }

/**
 * The space for the dollar labels. It fits the longest one, such as "$1.25e+221",
 * so the chart keeps its size when the labels change.
 */
const DOLLAR_LABELS_WIDTH = 76

/** The props for GrowthChart. */
type GrowthChartProps = {
  /** One row per year from the API, starting at year 0. */
  years: GrowthYear[]
}

/**
 * Shows the balance, the balance in today's dollars and the money put in, as
 * three lines by year. Hovering shows the exact amounts for one year.
 *
 * It's wrapped in memo, so React only draws it again when the years change. The
 * page itself updates on every step of a slider.
 *
 * @param props.years - One row per year from the API, starting at year 0.
 */
export const GrowthChart = memo(function GrowthChart({ years }: GrowthChartProps) {
  // Recharts can only draw numbers. These are never shown as amounts.
  const points = years.map((row) => ({
    year: row.year,
    balance: Number(row.balance),
    todaysDollars: Number(row.real_balance),
    putIn: Number(row.contributions),
  }))

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
        {[BALANCE, TODAYS_DOLLARS, PUT_IN].map((line) => (
          <LineName key={line.name} line={line} />
        ))}
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={points} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--color-line)" />
          {/* snap125 picks round steps, such as 10, 20 and 50. */}
          <XAxis
            dataKey="year"
            type="number"
            domain={[0, 'dataMax']}
            allowDecimals={false}
            niceTicks="snap125"
            tickCount={6}
            tickFormatter={(year: number) => (year === 0 ? 'Now' : `Year ${year}`)}
            tick={AXIS_LABEL}
            tickLine={false}
            stroke="var(--color-line)"
          />
          <YAxis
            width={DOLLAR_LABELS_WIDTH}
            niceTicks="snap125"
            tickCount={6}
            tickFormatter={formatShortMoney}
            tick={AXIS_LABEL}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            isAnimationActive={false}
            cursor={{ stroke: 'var(--color-dim)' }}
            content={({ active, label }) => {
              // The label is the year under the mouse. Its row has the exact text.
              const row = years.find((item) => item.year === label)
              return active && row ? <YearAmounts row={row} /> : null
            }}
          />
          <Area
            dataKey="balance"
            stroke={BALANCE.color}
            strokeWidth={BALANCE.width}
            fill={BALANCE.color}
            fillOpacity={0.12}
            isAnimationActive={false}
          />
          <Line
            dataKey="todaysDollars"
            stroke={TODAYS_DOLLARS.color}
            strokeWidth={TODAYS_DOLLARS.width}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            dataKey="putIn"
            stroke={PUT_IN.color}
            strokeWidth={PUT_IN.width}
            strokeDasharray={PUT_IN.dashes}
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
})

/** The props for LineName. */
type LineNameProps = {
  /** The line to name, such as BALANCE. */
  line: typeof BALANCE
}

/**
 * Shows a short piece of a line with its name next to it.
 *
 * @param props.line - The line to name, such as BALANCE.
 */
function LineName({ line }: LineNameProps) {
  return (
    <span className="flex items-center gap-2">
      <svg width="20" height="5" aria-hidden="true">
        <line
          x1="0"
          y1="2.5"
          x2="20"
          y2="2.5"
          stroke={line.color}
          strokeWidth={line.width}
          strokeDasharray={line.dashes}
        />
      </svg>
      {line.name}
    </span>
  )
}

/** The props for YearAmounts. */
type YearAmountsProps = {
  /** The year to show, with its amounts as text from the API. */
  row: GrowthYear
}

/**
 * Shows the box that appears when hovering over the chart, with one year's exact
 * amounts.
 *
 * @param props.row - The year to show, with its amounts as text from the API.
 */
function YearAmounts({ row }: YearAmountsProps) {
  const amounts = [
    { line: BALANCE, amount: row.balance },
    { line: TODAYS_DOLLARS, amount: row.real_balance },
    { line: PUT_IN, amount: row.contributions },
  ]

  return (
    <div className="rounded-card border border-line bg-page p-2 text-xs">
      <p className="mb-1 font-medium">{row.year === 0 ? 'Now' : `Year ${row.year}`}</p>
      {amounts.map(({ line, amount }) => (
        <div key={line.name} className="flex justify-between gap-4">
          <span className="text-muted">
            <LineName line={line} />
          </span>
          <span className="font-medium">{formatMoney(amount)}</span>
        </div>
      ))}
    </div>
  )
}
