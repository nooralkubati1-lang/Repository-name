import { useEffect, useRef } from 'react'
import DatePicker from 'react-datepicker'
import { ar } from 'date-fns/locale/ar'
import 'react-datepicker/dist/react-datepicker.css'

const toISO = (date) => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const fromISO = (iso) => {
  if (!iso) return null
  const [y, m, d] = String(iso).split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

const isArabic = () =>
  typeof document !== 'undefined' &&
  (document.documentElement.lang || '').toLowerCase().startsWith('ar')

const styles = `
.jj-date, .jj-date .react-datepicker__input-container, .jj-date input { width: 100%; }
.jj-date input { box-sizing: border-box; }
html[data-jewelry-theme="dark"] .jj-calendar,
body[data-jewelry-theme="dark"] .jj-calendar { background:#1f2a24; border:1px solid #3a4a3f; color:#e9efe9; }
html[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__header,
body[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__header { background:#26332b; border-bottom:1px solid #3a4a3f; }
html[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__current-month,
html[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__day-name,
html[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__day,
body[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__current-month,
body[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__day-name,
body[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__day { color:#e9efe9; }
html[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__day:hover,
body[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__day:hover { background:#3a4a3f; border-radius:50%; }
html[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__day--selected,
html[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__day--keyboard-selected,
body[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__day--selected,
body[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__day--keyboard-selected { background:#415945; color:#fff; border-radius:50%; }
html[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__day--outside-month,
body[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__day--outside-month { color:#7d8c82; }
html[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__day--disabled,
body[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__day--disabled { color:#5a6a60; }
html[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__navigation-icon::before,
body[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__navigation-icon::before { border-color:#e9efe9; }
html[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__triangle,
body[data-jewelry-theme="dark"] .jj-calendar .react-datepicker__triangle { display:none; }
`

export default function DateField({
  value,
  onChange,
  min,
  max,
  required,
  disabled,
  className,
  placeholderText,
  ...rest
}) {
  const wrapRef = useRef(null)

  useEffect(() => {
    const input = wrapRef.current && wrapRef.current.querySelector('input')
    if (input) input.required = !!required
  }, [required])

  return (
    <>
      <style>{styles}</style>
      <span ref={wrapRef} style={{ display: 'contents' }}>
      <DatePicker
        selected={fromISO(value)}
        onChange={(date) => onChange({ target: { value: date ? toISO(date) : '' } })}
        dateFormat="yyyy-MM-dd"
        placeholderText={placeholderText || 'YYYY-MM-DD'}
        minDate={fromISO(min)}
        maxDate={fromISO(max)}
        disabled={disabled}
        required={required}
        className={className}
        autoComplete="off"
        wrapperClassName="jj-date"
        calendarClassName="jj-calendar"
        calendarContainer={({ className, children }) => (
          <div className={className} onClick={(event) => event.preventDefault()}>{children}</div>
        )}
        locale={isArabic() ? ar : undefined}
        {...rest}
      />
      </span>
    </>
  )
}

