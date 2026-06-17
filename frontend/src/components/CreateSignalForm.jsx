import { useState } from 'react'
import { signalsApi } from '../api/signals'
import { localInputToISO, toLocalDatetimeInputValue } from '../utils/format'

const POPULAR_PAIRS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BNBUSDT', 'XRPUSDT', 'DOGEUSDT', 'ADAUSDT', 'AVAXUSDT']

// Defined outside component so React doesn't treat it as a new component on every render
function InputWrapper({ label, field, fieldErrors, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {fieldErrors[field] && (
        <p className="text-red-400 text-xs mt-1 font-mono">{fieldErrors[field]}</p>
      )}
    </div>
  )
}

const initialForm = {
  symbol: '',
  direction: 'BUY',
  entry_price: '',
  stop_loss: '',
  target_price: '',
  entry_time: toLocalDatetimeInputValue(),
  expiry_time: '',
}

export default function CreateSignalForm({ onCreated }) {
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState([])
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const set = (field, val) => {
    setForm((f) => ({ ...f, [field]: val }))
    setFieldErrors((e) => ({ ...e, [field]: undefined }))
  }

  const handleSubmit = async () => {
    setErrors([])
    setFieldErrors({})
    setSubmitting(true)

    try {
      const payload = {
        ...form,
        symbol: form.symbol.toUpperCase().trim(),
        entry_time: localInputToISO(form.entry_time),
        expiry_time: localInputToISO(form.expiry_time),
      }
      await signalsApi.create(payload)
      setSuccess(true)
      setForm(initialForm)
      setTimeout(() => {
        setSuccess(false)
        onCreated()
      }, 1200)
    } catch (err) {
      const data = err?.response?.data
      if (data?.errors) {
        setErrors(data.errors)
        // Map errors to fields roughly
        const fe = {}
        data.errors.forEach((e) => {
          if (e.includes('symbol')) fe.symbol = e
          if (e.includes('direction')) fe.direction = e
          if (e.includes('entry_price')) fe.entry_price = e
          if (e.includes('stop_loss')) fe.stop_loss = e
          if (e.includes('target_price')) fe.target_price = e
          if (e.includes('entry_time')) fe.entry_time = e
          if (e.includes('expiry_time')) fe.expiry_time = e
        })
        setFieldErrors(fe)
      } else {
        setErrors([data?.error || 'Something went wrong.'])
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="card p-6 animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-2 h-6 bg-brand-accent rounded-sm" />
        <h2 className="text-lg font-semibold text-brand-text">Create Signal</h2>
      </div>

      {/* Global errors */}
      {errors.length > 0 && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg animate-fade-in">
          <p className="text-red-400 text-xs font-semibold mb-1">Fix the following:</p>
          <ul className="space-y-0.5">
            {errors.map((e, i) => (
              <li key={i} className="text-red-400 text-xs font-mono">• {e}</li>
            ))}
          </ul>
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 bg-brand-accent/10 border border-brand-accent/30 rounded-lg animate-fade-in">
          <p className="text-brand-accent text-sm font-semibold">✓ Signal created successfully!</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Symbol */}
        <InputWrapper fieldErrors={fieldErrors} label="Trading Pair" field="symbol">
          <input
            className={`input-field ${fieldErrors.symbol ? 'border-red-500' : ''}`}
            placeholder="BTCUSDT"
            value={form.symbol}
            onChange={(e) => set('symbol', e.target.value.toUpperCase())}
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {POPULAR_PAIRS.map((p) => (
              <button
                key={p}
                onClick={() => set('symbol', p)}
                className={`text-xs px-2 py-0.5 rounded font-mono border transition-colors
                  ${form.symbol === p
                    ? 'bg-brand-accent/20 border-brand-accent text-brand-accent'
                    : 'border-brand-border text-brand-subtext hover:border-brand-accent/50'}`}
              >
                {p}
              </button>
            ))}
          </div>
        </InputWrapper>

        {/* Direction */}
        <InputWrapper fieldErrors={fieldErrors} label="Direction" field="direction">
          <div className="flex gap-3 mt-1">
            {['BUY', 'SELL'].map((dir) => (
              <button
                key={dir}
                onClick={() => set('direction', dir)}
                className={`flex-1 py-2.5 rounded-lg font-mono font-semibold text-sm border transition-all
                  ${form.direction === dir
                    ? dir === 'BUY'
                      ? 'bg-brand-accent/20 border-brand-accent text-brand-accent'
                      : 'bg-red-500/20 border-red-500 text-red-400'
                    : 'border-brand-border text-brand-subtext hover:border-brand-muted'}`}
              >
                {dir === 'BUY' ? '↑ BUY' : '↓ SELL'}
              </button>
            ))}
          </div>
        </InputWrapper>

        {/* Entry Price */}
        <InputWrapper fieldErrors={fieldErrors} label="Entry Price" field="entry_price">
          <input
            className={`input-field ${fieldErrors.entry_price ? 'border-red-500' : ''}`}
            type="number" step="any" min="0"
            placeholder="e.g. 65000"
            value={form.entry_price}
            onChange={(e) => set('entry_price', e.target.value)}
          />
        </InputWrapper>

        {/* Stop Loss */}
        <InputWrapper fieldErrors={fieldErrors} label={`Stop Loss ${form.direction === 'BUY' ? '(< Entry)' : '(> Entry)'}`} field="stop_loss">
          <input
            className={`input-field ${fieldErrors.stop_loss ? 'border-red-500' : ''}`}
            type="number" step="any" min="0"
            placeholder={form.direction === 'BUY' ? 'e.g. 62000' : 'e.g. 68000'}
            value={form.stop_loss}
            onChange={(e) => set('stop_loss', e.target.value)}
          />
        </InputWrapper>

        {/* Target Price */}
        <InputWrapper fieldErrors={fieldErrors} label={`Target Price ${form.direction === 'BUY' ? '(> Entry)' : '(< Entry)'}`} field="target_price">
          <input
            className={`input-field ${fieldErrors.target_price ? 'border-red-500' : ''}`}
            type="number" step="any" min="0"
            placeholder={form.direction === 'BUY' ? 'e.g. 70000' : 'e.g. 60000'}
            value={form.target_price}
            onChange={(e) => set('target_price', e.target.value)}
          />
        </InputWrapper>

        {/* Entry Time */}
        <InputWrapper fieldErrors={fieldErrors} label="Entry Date & Time" field="entry_time">
          <input
            className={`input-field ${fieldErrors.entry_time ? 'border-red-500' : ''}`}
            type="datetime-local"
            value={form.entry_time}
            onChange={(e) => set('entry_time', e.target.value)}
          />
          <p className="text-brand-muted text-xs mt-1">Can be up to 24 hours in the past</p>
        </InputWrapper>

        {/* Expiry Time */}
        <InputWrapper fieldErrors={fieldErrors} label="Expiry Date & Time" field="expiry_time">
          <input
            className={`input-field ${fieldErrors.expiry_time ? 'border-red-500' : ''}`}
            type="datetime-local"
            value={form.expiry_time}
            onChange={(e) => set('expiry_time', e.target.value)}
          />
          <p className="text-brand-muted text-xs mt-1">Must be after entry time</p>
        </InputWrapper>
      </div>

      {/* Direction hint */}
      <div className={`mt-4 p-3 rounded-lg border text-xs font-mono
        ${form.direction === 'BUY'
          ? 'bg-brand-accent/5 border-brand-accent/20 text-brand-subtext'
          : 'bg-red-500/5 border-red-500/20 text-brand-subtext'}`}>
        {form.direction === 'BUY'
          ? '▸ BUY: Stop Loss < Entry Price < Target Price'
          : '▸ SELL: Target Price < Entry Price < Stop Loss'}
      </div>

      <div className="mt-6 flex justify-end gap-3">
        <button className="btn-ghost" onClick={() => { setForm(initialForm); setErrors([]); setFieldErrors({}) }}>
          Clear
        </button>
        <button
          className="btn-primary min-w-[140px]"
          onClick={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Creating...
            </span>
          ) : 'Create Signal'}
        </button>
      </div>
    </div>
  )
}
