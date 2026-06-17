import { useState } from 'react'
import StatusBadge from './StatusBadge'
import { signalsApi } from '../api/signals'
import { formatPrice, formatROI, formatTimeRemaining, formatDateTime } from '../utils/format'

function ConfirmDeleteModal({ signal, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 animate-fade-in">
      <div className="card p-6 max-w-sm w-full mx-4 animate-slide-up">
        <h3 className="text-brand-text font-semibold mb-2">Delete Signal?</h3>
        <p className="text-brand-subtext text-sm mb-4">
          This will permanently delete <span className="text-brand-accent font-mono">{signal.symbol}</span> ({signal.direction}) signal. This cannot be undone.
        </p>
        <div className="flex gap-3 justify-end">
          <button className="btn-ghost" onClick={onCancel}>Cancel</button>
          <button
            className="px-4 py-2.5 bg-red-500/20 border border-red-500/40 text-red-400 rounded-lg text-sm font-semibold hover:bg-red-500/30 transition-colors"
            onClick={onConfirm}
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

function SignalRow({ signal, onDelete }) {
  const [deleting, setDeleting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const roi = signal.roi ?? signal.realized_roi
  const roiPositive = roi != null && parseFloat(roi) >= 0
  const isLive = signal.status === 'OPEN'

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await signalsApi.delete(signal.id)
      onDelete(signal.id)
    } catch (e) {
      alert('Failed to delete signal.')
    } finally {
      setDeleting(false)
      setConfirmDelete(false)
    }
  }

  return (
    <>
      {confirmDelete && (
        <ConfirmDeleteModal
          signal={signal}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
      <tr className="border-b border-brand-border/50 hover:bg-brand-accent/[0.03] transition-colors group">
        {/* Symbol */}
        <td className="px-4 py-3">
          <div className="flex flex-col">
            <span className="font-mono font-semibold text-brand-text text-sm">{signal.symbol}</span>
            <span className="text-brand-muted text-xs">#{signal.id}</span>
          </div>
        </td>

        {/* Direction */}
        <td className="px-4 py-3">
          <span className={`font-mono font-bold text-sm ${signal.direction === 'BUY' ? 'text-brand-accent' : 'text-red-400'}`}>
            {signal.direction === 'BUY' ? '↑ BUY' : '↓ SELL'}
          </span>
        </td>

        {/* Entry */}
        <td className="px-4 py-3">
          <span className="font-mono text-sm text-brand-text">{formatPrice(signal.entry_price)}</span>
        </td>

        {/* Target */}
        <td className="px-4 py-3">
          <span className="font-mono text-sm text-brand-accent">{formatPrice(signal.target_price)}</span>
        </td>

        {/* Stop Loss */}
        <td className="px-4 py-3">
          <span className="font-mono text-sm text-red-400">{formatPrice(signal.stop_loss)}</span>
        </td>

        {/* Current Price */}
        <td className="px-4 py-3">
          <div className="flex items-center gap-1.5">
            {isLive && (
              <span className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-pulse flex-shrink-0" />
            )}
            <span className={`font-mono text-sm font-semibold ${signal.current_price ? 'text-brand-text' : 'text-brand-muted'}`}>
              {formatPrice(signal.current_price)}
            </span>
          </div>
        </td>

        {/* Status */}
        <td className="px-4 py-3">
          <StatusBadge status={signal.status} />
        </td>

        {/* ROI */}
        <td className="px-4 py-3">
          <span className={`font-mono text-sm font-semibold ${
            roi == null ? 'text-brand-muted' :
            roiPositive ? 'text-brand-accent' : 'text-red-400'
          }`}>
            {formatROI(roi)}
          </span>
        </td>

        {/* Time Remaining */}
        <td className="px-4 py-3">
          <span className="font-mono text-xs text-brand-subtext">
            {formatTimeRemaining(signal.time_remaining_seconds)}
          </span>
        </td>

        {/* Entry Time */}
        <td className="px-4 py-3">
          <span className="text-xs text-brand-subtext">{formatDateTime(signal.entry_time)}</span>
        </td>

        {/* Actions */}
        <td className="px-4 py-3">
          <button
            onClick={() => setConfirmDelete(true)}
            disabled={deleting}
            className="opacity-0 group-hover:opacity-100 transition-opacity text-brand-muted hover:text-red-400 p-1.5 rounded hover:bg-red-400/10"
            title="Delete signal"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </td>
      </tr>
    </>
  )
}

export default function SignalDashboard({ signals, loading, countdown, lastRefresh, onRefresh, onDelete }) {
  const [filter, setFilter] = useState('ALL')

  const filtered = filter === 'ALL' ? signals : signals.filter((s) => s.status === filter)

  const stats = {
    total: signals.length,
    open: signals.filter((s) => s.status === 'OPEN').length,
    won: signals.filter((s) => s.status === 'TARGET_HIT').length,
    lost: signals.filter((s) => s.status === 'STOPLOSS_HIT').length,
  }

  return (
    <div className="card animate-fade-in">
      {/* Header */}
      <div className="px-6 py-4 border-b border-brand-border flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-2 h-6 bg-brand-accent rounded-sm" />
          <h2 className="text-lg font-semibold text-brand-text">Signal Dashboard</h2>
          {loading && (
            <svg className="animate-spin w-4 h-4 text-brand-accent" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          )}
        </div>

        <div className="flex items-center gap-4">
          {/* Countdown */}
          <div className="flex items-center gap-2 text-xs text-brand-subtext font-mono">
            <div className="relative w-5 h-5">
              <svg className="w-5 h-5 -rotate-90" viewBox="0 0 20 20">
                <circle cx="10" cy="10" r="8" fill="none" stroke="#1C2B22" strokeWidth="2" />
                <circle cx="10" cy="10" r="8" fill="none" stroke="#00FF87" strokeWidth="2"
                  strokeDasharray={`${2 * Math.PI * 8}`}
                  strokeDashoffset={`${2 * Math.PI * 8 * (1 - countdown / 15)}`}
                  className="transition-all duration-1000"
                />
              </svg>
            </div>
            Refresh in {countdown}s
          </div>

          <button onClick={onRefresh} className="btn-ghost flex items-center gap-2 text-xs py-2 px-3">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 border-b border-brand-border">
        {[
          { label: 'Total', value: stats.total, color: 'text-brand-text' },
          { label: 'Open', value: stats.open, color: 'text-blue-400' },
          { label: 'Won', value: stats.won, color: 'text-brand-accent' },
          { label: 'Lost', value: stats.lost, color: 'text-red-400' },
        ].map((s) => (
          <div key={s.label} className="px-6 py-3 border-r border-brand-border last:border-r-0 text-center">
            <div className={`text-xl font-mono font-bold ${s.color}`}>{s.value}</div>
            <div className="text-brand-muted text-xs uppercase tracking-wider">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="px-6 py-3 border-b border-brand-border flex gap-2 flex-wrap">
        {['ALL', 'OPEN', 'TARGET_HIT', 'STOPLOSS_HIT', 'EXPIRED'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-xs px-3 py-1.5 rounded font-mono font-medium border transition-colors
              ${filter === f
                ? 'bg-brand-accent/20 border-brand-accent text-brand-accent'
                : 'border-brand-border text-brand-subtext hover:border-brand-muted'}`}
          >
            {f === 'TARGET_HIT' ? 'TARGET HIT' : f === 'STOPLOSS_HIT' ? 'STOP HIT' : f}
            {f !== 'ALL' && <span className="ml-1.5 opacity-60">{signals.filter(s => s.status === f).length}</span>}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="py-16 text-center">
            <div className="text-brand-muted text-4xl mb-3">⚡</div>
            <p className="text-brand-subtext font-medium">No signals yet</p>
            <p className="text-brand-muted text-sm mt-1">Create your first trading signal above</p>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-brand-border bg-brand-bg/50">
                {['Symbol', 'Dir', 'Entry', 'Target', 'Stop Loss', 'Live Price', 'Status', 'ROI %', 'Expires In', 'Entry Time', ''].map((h) => (
                  <th key={h} className="px-4 py-3 text-xs font-medium text-brand-muted uppercase tracking-wider whitespace-nowrap">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((signal) => (
                <SignalRow key={signal.id} signal={signal} onDelete={onDelete} />
              ))}
            </tbody>
          </table>
        )}
      </div>

      {lastRefresh && (
        <div className="px-6 py-2 border-t border-brand-border/50 text-right">
          <span className="text-xs text-brand-muted font-mono">
            Last updated: {lastRefresh.toLocaleTimeString()}
          </span>
        </div>
      )}
    </div>
  )
}
