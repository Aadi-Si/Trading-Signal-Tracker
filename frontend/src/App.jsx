import { useState } from 'react'
import CreateSignalForm from './components/CreateSignalForm'
import SignalDashboard from './components/SignalDashboard'
import { useSignals } from './hooks/useSignals'

export default function App() {
  const [showForm, setShowForm] = useState(false)
  const { signals, loading, error, lastRefresh, countdown, refresh, removeSignal } = useSignals()

  const handleCreated = () => {
    setShowForm(false)
    refresh()
  }

  return (
    <div className="min-h-screen bg-brand-bg">
      {/* Top nav */}
      <header className="border-b border-brand-border bg-brand-card/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-brand-accent/20 border border-brand-accent/40 flex items-center justify-center">
                <span className="text-brand-accent text-xs font-bold font-mono">KS</span>
              </div>
              <span className="font-semibold text-brand-text text-sm hidden sm:block">KillShill</span>
              <span className="text-brand-border text-sm hidden sm:block">|</span>
              <span className="text-brand-subtext text-xs hidden sm:block font-mono">Signal Tracker</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Live indicator */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-brand-subtext font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-accent animate-pulse" />
              LIVE · Binance
            </div>
            <button
              className="btn-primary flex items-center gap-2 text-sm py-2"
              onClick={() => setShowForm((v) => !v)}
            >
              <svg className={`w-4 h-4 transition-transform duration-200 ${showForm ? 'rotate-45' : ''}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              {showForm ? 'Close' : 'New Signal'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Hero strip */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-brand-text tracking-tight">
              Trading Signals
            </h1>
            <p className="text-brand-subtext text-sm mt-0.5">
              Track signals with live Binance prices · Auto-refreshes every 15s
            </p>
          </div>
        </div>

        {/* Error banner */}
        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm font-mono animate-fade-in">
            ⚠ {error}
          </div>
        )}

        {/* Create Form */}
        {showForm && (
          <div className="animate-slide-up">
            <CreateSignalForm onCreated={handleCreated} />
          </div>
        )}

        {/* Dashboard */}
        <SignalDashboard
          signals={signals}
          loading={loading}
          countdown={countdown}
          lastRefresh={lastRefresh}
          onRefresh={refresh}
          onDelete={removeSignal}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-brand-border mt-12 py-4">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 flex items-center justify-between text-xs text-brand-muted font-mono">
          <span>KillShill · Full-Stack Assignment 2026</span>
          <span>Binance Public API · SQLite · Flask · React</span>
        </div>
      </footer>
    </div>
  )
}
