import { ErrorMessage, Field, Form, Formik, type FormikErrors } from 'formik'

export type DateFormValues = {
  /** yyyy-mm-dd, local time */
  date: string
  /** hh:mm, local time */
  time: string
}

const todayIso = () => {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

function validate({ date, time }: DateFormValues) {
  const errors: FormikErrors<DateFormValues> = {}
  if (!date) errors.date = 'Wybierz datę'
  else if (date < todayIso()) errors.date = 'Ta data już minęła'

  if (!time) errors.time = 'Wybierz godzinę'
  else if (!errors.date && new Date(`${date}T${time}`) <= new Date())
    errors.time = 'Ta godzina już minęła'
  return errors
}

type FieldRowProps = {
  name: keyof DateFormValues
  label: string
  type: 'date' | 'time'
  min?: string
  invalid: boolean
}

function FieldRow({ name, label, type, min, invalid }: FieldRowProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="font-semibold text-rose-700">
        {label}
      </label>
      <Field
        id={name}
        name={name}
        type={type}
        min={min}
        aria-invalid={invalid}
        aria-describedby={`${name}-error`}
        className="h-13 w-full min-w-0 appearance-none rounded-2xl border-2 border-rose-200 bg-white px-4 text-lg text-rose-900 outline-none focus:border-rose-400 focus:ring-4 focus:ring-rose-200 aria-invalid:border-red-500"
      />
      <p id={`${name}-error`} role="alert" className="min-h-5 text-sm text-red-700">
        <ErrorMessage name={name} />
      </p>
    </div>
  )
}

type Props = {
  /** Reject to keep the form open and show an error. */
  onSubmit: (values: DateFormValues) => Promise<void>
}

export default function DateForm({ onSubmit }: Props) {
  return (
    <Formik<DateFormValues>
      initialValues={{ date: '', time: '' }}
      validate={validate}
      onSubmit={async (values, { setStatus }) => {
        setStatus(undefined)
        try {
          await onSubmit(values)
        } catch (error) {
          console.error(error)
          setStatus('Nie udało się wysłać. Spróbuj ponownie.')
        }
      }}
    >
      {({ errors, touched, isSubmitting, status }) => (
        <Form
          noValidate
          aria-labelledby="page-title"
          className="flex w-full max-w-sm flex-col gap-3 rounded-3xl bg-white/60 p-6 text-left shadow-xl shadow-rose-200/60 sm:p-8"
        >
          <FieldRow
            name="date"
            label="Data"
            type="date"
            min={todayIso()}
            invalid={Boolean(touched.date && errors.date)}
          />
          <FieldRow
            name="time"
            label="Godzina"
            type="time"
            invalid={Boolean(touched.time && errors.time)}
          />
          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 cursor-pointer rounded-full bg-rose-400 px-6 py-3 text-xl font-semibold text-white shadow-lg shadow-rose-300/60 transition hover:scale-105 hover:bg-rose-500 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-rose-300 active:scale-95 disabled:pointer-events-none disabled:opacity-60"
          >
            {isSubmitting ? 'Wysyłanie…' : 'Wysłać z miłością'}
          </button>
          <p role="alert" className="min-h-5 text-center text-sm text-red-700">
            {status}
          </p>
        </Form>
      )}
    </Formik>
  )
}
