import { useState } from 'react'
import { Card } from '../../shared/Card.tsx'
import { NumberField } from './NumberField.tsx'

/** Shown when the annual return is above 15%. */
const HIGH_RETURN_NOTE =
  'This is higher than US stocks have averaged over the long run, about 10% a year.'

/**
 * Shows the growth calculator: the inputs on the left and the results on the
 * right. On narrow screens, the results go below the inputs.
 */
export function CalculatorPage() {
  // Kept as text, because a box can be empty while someone is typing.
  // Returns and inflation are in percent, so 7% is '7'.
  const [startingAmount, setStartingAmount] = useState('10000')
  const [monthlyAmount, setMonthlyAmount] = useState('100')
  const [years, setYears] = useState('10')
  const [annualReturn, setAnnualReturn] = useState('7')
  const [inflation, setInflation] = useState('2')

  return (
    <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-[22rem_minmax(0,1fr)]">
      <Card title="Growth calculator">
        <div className="flex flex-col gap-4">
          <NumberField
            label="Starting amount"
            value={startingAmount}
            onChange={setStartingAmount}
            min={0}
            max={1_000_000_000_000}
            sliderMin={0}
            sliderMax={100_000}
            step={1000}
            prefix="$"
          />
          <NumberField
            label="Added each month"
            value={monthlyAmount}
            onChange={setMonthlyAmount}
            min={0}
            max={1_000_000_000_000}
            sliderMin={0}
            sliderMax={2000}
            step={50}
            prefix="$"
          />
          <NumberField
            label="Years"
            value={years}
            onChange={setYears}
            min={1}
            max={200}
            sliderMin={1}
            sliderMax={60}
            step={1}
            wholeNumber
          />
          <NumberField
            label="Annual return"
            value={annualReturn}
            onChange={setAnnualReturn}
            min={-99}
            max={1000}
            sliderMin={-5}
            sliderMax={15}
            step={0.5}
            suffix="%"
            note={Number(annualReturn) > 15 ? HIGH_RETURN_NOTE : ''}
          />
          <NumberField
            label="Inflation"
            value={inflation}
            onChange={setInflation}
            min={0}
            max={1000}
            sliderMin={0}
            sliderMax={10}
            step={0.5}
            suffix="%"
          />
        </div>
      </Card>

      <Card title="Results">
        <p className="text-muted">Results will appear here</p>
      </Card>
    </div>
  )
}
