import { type FormEvent, useState } from 'react'
import { Link } from 'react-router-dom'
import { cabinById, cabins, missionById, missions } from './catalog'
import {
  cabinStepSchema,
  fieldErrors,
  guestStepSchema,
  missionStepSchema,
  reservationSchema,
} from './schema'
import { submitReservation } from './submit'

type Draft = {
  missionId: string
  cabin: string
  fullName: string
  email: string
  phone: string
  partySize: number
  notes: string
}

type Status = 'idle' | 'submitting' | 'error' | 'success'

const stepSchemas = [missionStepSchema, cabinStepSchema, guestStepSchema] as const

const titles = ['Choose a window', 'Choose a cabin', 'Who is coming', 'Confirm the request']

const emptyDraft: Draft = {
  missionId: '',
  cabin: '',
  fullName: '',
  email: '',
  phone: '',
  partySize: 1,
  notes: '',
}

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null
  }
  return (
    <p className="field-error" role="alert">
      {message}
    </p>
  )
}

export function ReserveFlow() {
  const [step, setStep] = useState(0)
  const [draft, setDraft] = useState<Draft>(emptyDraft)
  const [issues, setIssues] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  const [reference, setReference] = useState('')

  function patch(next: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...next }))
    setIssues((current) => {
      const cleared = { ...current }
      for (const key of Object.keys(next)) {
        delete cleared[key]
      }
      return cleared
    })
    if (status === 'error') {
      setStatus('idle')
      setMessage('')
    }
  }

  function onContinue() {
    const schema = stepSchemas[step]
    if (!schema) {
      return
    }
    const parsed = schema.safeParse(draft)
    if (!parsed.success) {
      setIssues(fieldErrors(parsed.error))
      return
    }
    setIssues({})
    setStep((current) => current + 1)
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const parsed = reservationSchema.safeParse({
      ...draft,
      email: draft.email.trim(),
      phone: draft.phone.trim(),
    })
    if (!parsed.success) {
      setIssues(fieldErrors(parsed.error))
      setStatus('error')
      setMessage('Check the request and try again.')
      return
    }
    setStatus('submitting')
    setMessage('')
    try {
      const result = await submitReservation(parsed.data)
      setReference(result.reference)
      setStatus('success')
    } catch (error) {
      setStatus('error')
      setMessage(
        error instanceof Error
          ? error.message
          : 'The request did not go through. Nothing was held.',
      )
    }
  }

  if (status === 'success') {
    return (
      <div className="flow-body">
        <p className="step-count">Held</p>
        <h1>The request is held.</h1>
        <p className="flow-copy">Nothing was charged. Keep this reference for the request.</p>
        <p className="reference">{reference}</p>
        <Link className="seat seat-fill" to="/">
          Return home
        </Link>
      </div>
    )
  }

  const mission = missionById(draft.missionId)
  const cabin = cabinById(draft.cabin)
  const busy = status === 'submitting'

  return (
    <form className="flow-body" onSubmit={onSubmit} noValidate>
      <p className="step-count">
        0{step + 1} / 04
      </p>
      <h1>{titles[step]}</h1>
      {message ? (
        <p className="notice" role="alert">
          {message}
        </p>
      ) : null}

      {step === 0 ? (
        <fieldset className="choices">
          <legend className="sr-only">Flight windows in 2031</legend>
          {missions.map((item) => (
            <label className="choice" key={item.id}>
              <input
                type="radio"
                name="missionId"
                value={item.id}
                checked={draft.missionId === item.id}
                onChange={() => patch({ missionId: item.id })}
              />
              <span className="choice-title">{item.label}</span>
              <span className="choice-detail">{item.detail}</span>
            </label>
          ))}
          <FieldError message={issues.missionId} />
        </fieldset>
      ) : null}

      {step === 1 ? (
        <fieldset className="choices">
          <legend className="sr-only">Cabins</legend>
          {cabins.map((item) => (
            <label className="choice" key={item.id}>
              <input
                type="radio"
                name="cabin"
                value={item.id}
                checked={draft.cabin === item.id}
                onChange={() => patch({ cabin: item.id })}
              />
              <span className="choice-title">{item.label}</span>
              <span className="choice-detail">{item.detail}</span>
            </label>
          ))}
          <FieldError message={issues.cabin} />
        </fieldset>
      ) : null}

      {step === 2 ? <GuestFields draft={draft} issues={issues} onChange={patch} /> : null}

      {step === 3 ? (
        <dl className="summary">
          <div>
            <dt>Window</dt>
            <dd>{mission ? mission.label : 'Not chosen'}</dd>
          </div>
          <div>
            <dt>Cabin</dt>
            <dd>{cabin ? cabin.label : 'Not chosen'}</dd>
          </div>
          <div>
            <dt>Guest</dt>
            <dd>{draft.fullName || 'Not given'}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{draft.email || 'Not given'}</dd>
          </div>
          <div>
            <dt>Party</dt>
            <dd>
              {draft.partySize} {draft.partySize === 1 ? 'guest' : 'guests'}
            </dd>
          </div>
          {draft.phone ? (
            <div>
              <dt>Phone</dt>
              <dd>{draft.phone}</dd>
            </div>
          ) : null}
          {draft.notes ? (
            <div>
              <dt>Note</dt>
              <dd>{draft.notes}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      <div className="actions flow-actions">
        {step > 0 ? (
          <button className="seat seat-line" type="button" onClick={() => setStep((current) => current - 1)} disabled={busy}>
            Back
          </button>
        ) : null}
        {step < 3 ? (
          <button className="seat seat-fill" type="button" onClick={onContinue}>
            Continue
          </button>
        ) : (
          <button className="seat seat-fill" type="submit" disabled={busy}>
            {busy ? 'Sending the request' : 'Hold this seat'}
          </button>
        )}
      </div>
    </form>
  )
}

function GuestFields({
  draft,
  issues,
  onChange,
}: {
  draft: Draft
  issues: Record<string, string>
  onChange: (next: Partial<Draft>) => void
}) {
  return (
    <div className="guest">
      <label className="field">
        <span>Full name</span>
        <input
          name="fullName"
          autoComplete="name"
          value={draft.fullName}
          aria-invalid={Boolean(issues.fullName)}
          onChange={(event) => onChange({ fullName: event.target.value })}
        />
        <FieldError message={issues.fullName} />
      </label>
      <label className="field">
        <span>Email</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          value={draft.email}
          aria-invalid={Boolean(issues.email)}
          onChange={(event) => onChange({ email: event.target.value })}
        />
        <FieldError message={issues.email} />
      </label>
      <label className="field">
        <span>Phone, if you want a call</span>
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          value={draft.phone}
          aria-invalid={Boolean(issues.phone)}
          onChange={(event) => onChange({ phone: event.target.value })}
        />
        <FieldError message={issues.phone} />
      </label>
      <label className="field">
        <span>Guests</span>
        <select
          name="partySize"
          value={draft.partySize}
          aria-invalid={Boolean(issues.partySize)}
          onChange={(event) => onChange({ partySize: Number(event.target.value) })}
        >
          {[1, 2, 3, 4, 5, 6].map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
        <FieldError message={issues.partySize} />
      </label>
      <label className="field">
        <span>Note, optional</span>
        <textarea
          name="notes"
          rows={4}
          maxLength={500}
          value={draft.notes}
          aria-invalid={Boolean(issues.notes)}
          onChange={(event) => onChange({ notes: event.target.value })}
        />
        <FieldError message={issues.notes} />
      </label>
    </div>
  )
}
