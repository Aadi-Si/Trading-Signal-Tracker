export function formatPrice(price) {
  if (price == null) return '—'
  const num = parseFloat(price)
  if (num >= 1000) return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  if (num >= 1) return num.toFixed(4)
  return num.toFixed(6)
}

export function formatROI(roi) {
  if (roi == null) return '—'
  const val = parseFloat(roi)
  return `${val >= 0 ? '+' : ''}${val.toFixed(2)}%`
}

export function formatTimeRemaining(seconds) {
  if (seconds == null || seconds <= 0) return 'Expired'
  const d = Math.floor(seconds / 86400)
  const h = Math.floor((seconds % 86400) / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (d > 0) return `${d}d ${h}h ${m}m`
  if (h > 0) return `${h}h ${m}m ${s}s`
  if (m > 0) return `${m}m ${s}s`
  return `${s}s`
}

export function formatDateTime(isoString) {
  if (!isoString) return '—'
  return new Date(isoString).toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
  })
}

export const STATUS_CONFIG = {
  OPEN: { label: 'OPEN', color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/30', dot: 'bg-blue-400' },
  TARGET_HIT: { label: 'TARGET HIT', color: 'text-brand-accent', bg: 'bg-brand-accent/10', border: 'border-brand-accent/30', dot: 'bg-brand-accent' },
  STOPLOSS_HIT: { label: 'STOP HIT', color: 'text-red-400', bg: 'bg-red-400/10', border: 'border-red-400/30', dot: 'bg-red-400' },
  EXPIRED: { label: 'EXPIRED', color: 'text-brand-muted', bg: 'bg-brand-muted/10', border: 'border-brand-muted/30', dot: 'bg-brand-muted' },
}

export function toLocalDatetimeInputValue(isoString) {
  const d = isoString ? new Date(isoString) : new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function localInputToISO(localDatetime) {
  return new Date(localDatetime).toISOString()
}
