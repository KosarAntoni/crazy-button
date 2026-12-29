import { useRef, useState } from 'react'
import DateForm, { type DateFormValues } from './DateForm'
import RunawayButton from './RunawayButton'
import { sendAnswer } from './sendAnswer'

type Step = 'question' | 'form' | 'done'

const TITLES: Record<Step, string> = {
  question: 'Pójdziemy na kawę?',
  form: 'Kiedy się wybieramy?',
  done: 'Super! Do zobaczenia na kawie ♥',
}

const formatDate = ({ date, time }: DateFormValues) =>
  new Date(`${date}T${time}`).toLocaleString('pl-PL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

export default function App() {
  const [step, setStep] = useState<Step>('question')
  const [plan, setPlan] = useState<DateFormValues | null>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const yesRef = useRef<HTMLButtonElement>(null)

  return (
    // touch-none: while "Nie" is on screen a dragging finger must keep sending
    // pointer events, not scroll. The form needs normal touch and selection.
    <main
      className={`flex min-h-dvh flex-col items-center justify-center gap-12 overflow-hidden bg-linear-to-br from-rose-100 via-pink-100 to-red-200 px-6 py-8 text-center ${
        step === 'question' ? 'touch-none select-none' : ''
      }`}
    >
      <h1
        id="page-title"
        ref={titleRef}
        className="font-romantic text-5xl leading-tight font-bold text-balance text-rose-500 sm:text-7xl"
      >
        {TITLES[step]}
      </h1>

      {step === 'question' && (
        <div className="flex items-center justify-center gap-6">
          <button
            ref={yesRef}
            type="button"
            onClick={() => setStep('form')}
            className="min-w-28 cursor-pointer rounded-full bg-rose-400 px-8 py-3 text-xl font-semibold text-white shadow-lg shadow-rose-300/60 transition hover:scale-105 hover:bg-rose-500 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-rose-300 active:scale-95"
          >
            Tak
          </button>
          <RunawayButton avoid={[titleRef, yesRef]}>Nie</RunawayButton>
        </div>
      )}

      {step === 'form' && (
        <DateForm
          onSubmit={async (values) => {
            await sendAnswer(formatDate(values))
            setPlan(values)
            setStep('done')
          }}
        />
      )}

      {step === 'done' && plan && (
        <p className="text-2xl font-semibold text-rose-700">{formatDate(plan)}</p>
      )}
    </main>
  )
}
