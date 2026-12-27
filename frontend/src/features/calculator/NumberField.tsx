import { useId } from 'react'

/** The props for NumberField. */
type NumberFieldProps = {
  /** The name shown next to the number box, such as "Years". */
  label: string
  /** The current value, as text. It's empty when the box is empty. */
  value: string
  /** Called with the new text when someone types or moves the slider. */
  onChange: (value: string) => void
  /** The lowest value allowed when typing. */
  min: number
  /** The highest value allowed when typing. */
  max: number
  /** The value at the left end of the slider. */
  sliderMin: number
  /** The value at the right end of the slider. */
  sliderMax: number
  /** How much one move of the slider, or one press of an arrow key, changes the value. */
  step: number
  /** Shown before the number, such as "$". */
  prefix?: string
  /** Shown after the number, such as "%". */
  suffix?: string
  /** True if only whole numbers are allowed. */
  wholeNumber?: boolean
  /** A short tip shown under the slider. It doesn't mean the value is wrong. */
  note?: string
}

/**
 * Shows one input: a label, a number box and a slider. Under them, it shows a
 * message if the value is empty or not allowed, or else the note if there is one.
 *
 * It doesn't store the value. The page does, and passes it down.
 *
 * @param props - See NumberFieldProps above for what each one is for.
 */
export function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  sliderMin,
  sliderMax,
  step,
  prefix = '',
  suffix = '',
  wholeNumber = false,
  note = '',
}: NumberFieldProps) {
  // useId makes a unique id, so each label and message is tied to its own input.
  const id = useId()

  const message = getMessage(value, min, max, wholeNumber)

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <label id={`${id}-label`} htmlFor={`${id}-box`}>
          {label}
        </label>

        <div className="flex items-center gap-1">
          <span className="text-muted">{prefix}</span>
          <input
            id={`${id}-box`}
            type="number"
            className="w-36 rounded-card border border-line bg-page px-2 py-1 text-right"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            aria-invalid={message !== ''}
            aria-describedby={`${id}-message`}
          />
          {/* A fixed width keeps the boxes lined up, with or without a "%". */}
          <span className="w-4 text-muted">{suffix}</span>
        </div>
      </div>

      {/* The browser keeps the slider at its end if the value is out of range.
          Number('') is 0, so an empty box doesn't send the slider to the middle. */}
      <input
        type="range"
        className="mt-2 block w-full accent-gold"
        min={sliderMin}
        max={sliderMax}
        step={step}
        value={Number(value)}
        onChange={(event) => onChange(event.target.value)}
        aria-labelledby={`${id}-label`}
      />

      {/* Always on the page, so screen readers notice when the text changes. */}
      <p id={`${id}-message`} aria-live="polite" className="text-xs">
        {message || note}
      </p>
    </div>
  )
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
function getMessage(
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
