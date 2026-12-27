import { useState } from 'react'
import { Card } from '../../shared/Card.tsx'
import { GrowthChart } from './GrowthChart.tsx'
import { GrowthResults } from './GrowthResults.tsx'
import { GrowthTable } from './GrowthTable.tsx'
import { LIMITS } from './inputs.ts'
import type { CalculatorInputs } from './inputs.ts'
import { Milestones } from './Milestones.tsx'
import { NumberField } from './NumberField.tsx'
import { useGrowthProjection } from './useGrowthProjection.ts'

/** Shown when the annual return is above 15%. */
const HIGH_RETURN_NOTE =
  'This is higher than US stocks have averaged over the long run, about 10% a year.'

/**
 * Shows the growth calculator: the inputs and milestones on the left, and the
 * results, chart and table on the right. On narrow screens, the right side goes
 * below the left side.
 */
export function CalculatorPage() {
  // Kept as text, because a box can be empty while someone is typing.
  const [inputs, setInputs] = useState<CalculatorInputs>({
    startingAmount: '10000',
    monthlyAmount: '100',
    years: '10',
    annualReturn: '7',
    inflation: '2',
  })
  const { years, inputsAllowed, failed } = useGrowthProjection(inputs)
  // The cards that need results are hidden while there's a message instead.
  const shownYears = inputsAllowed && !failed ? years : undefined

  /**
   * Saves a new value for one input and keeps the other four.
   *
   * @param name - Which input changed, such as "years".
   * @param value - The new text.
   */
  function changeInput(name: keyof CalculatorInputs, value: string) {
    setInputs({ ...inputs, [name]: value })
  }

  return (
    <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-[22rem_minmax(0,1fr)]">
      {/* Stays on screen while scrolling, but only if the screen is wide, and tall
          enough (41rem) to fit both cards. */}
      <div className="flex flex-col gap-3 md:[@media(min-height:41rem)]:sticky md:top-3">
        <Card title="Growth calculator">
          <div className="flex flex-col gap-4">
            <NumberField
              label="Starting amount"
              value={inputs.startingAmount}
              onChange={(value) => changeInput('startingAmount', value)}
              min={LIMITS.startingAmount.min}
              max={LIMITS.startingAmount.max}
              sliderMin={0}
              sliderMax={1_000_000}
              step={5000}
              prefix="$"
            />
            <NumberField
              label="Added each month"
              value={inputs.monthlyAmount}
              onChange={(value) => changeInput('monthlyAmount', value)}
              min={LIMITS.monthlyAmount.min}
              max={LIMITS.monthlyAmount.max}
              sliderMin={0}
              sliderMax={5000}
              step={50}
              prefix="$"
            />
            <NumberField
              label="Years"
              value={inputs.years}
              onChange={(value) => changeInput('years', value)}
              min={LIMITS.years.min}
              max={LIMITS.years.max}
              sliderMin={1}
              sliderMax={100}
              step={1}
              wholeNumber
            />
            <NumberField
              label="Annual return"
              value={inputs.annualReturn}
              onChange={(value) => changeInput('annualReturn', value)}
              min={LIMITS.annualReturn.min}
              max={LIMITS.annualReturn.max}
              sliderMin={-10}
              sliderMax={40}
              step={0.5}
              suffix="%"
              note={Number(inputs.annualReturn) > 15 ? HIGH_RETURN_NOTE : ''}
            />
            <NumberField
              label="Inflation"
              value={inputs.inflation}
              onChange={(value) => changeInput('inflation', value)}
              min={LIMITS.inflation.min}
              max={LIMITS.inflation.max}
              sliderMin={0}
              sliderMax={20}
              step={0.5}
              suffix="%"
            />
          </div>
        </Card>

        {shownYears && (
          <Card title="Milestones">
            <Milestones years={shownYears} />
          </Card>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <Card title="Results">
          {/* aria-live makes screen readers read out the parts that change. */}
          <div aria-live="polite">
            {!inputsAllowed ? (
              <p className="text-muted">Fix the inputs to see the results.</p>
            ) : failed ? (
              <p>Can't reach the server. Try again in a moment.</p>
            ) : years ? (
              <GrowthResults years={years} />
            ) : (
              <p className="text-muted">Working out the results...</p>
            )}
          </div>
        </Card>

        {/* The chart and table use the same rows as the results above. */}
        {shownYears && (
          <>
            <Card title="Growth over time">
              <GrowthChart years={shownYears} />
            </Card>
            <Card title="Year by year">
              <GrowthTable years={shownYears} />
            </Card>
          </>
        )}
      </div>
    </div>
  )
}
