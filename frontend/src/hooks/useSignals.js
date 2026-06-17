import { useState, useEffect, useCallback, useRef } from 'react'
import { signalsApi } from '../api/signals'

const REFRESH_INTERVAL = 15000 // 15 seconds

export function useSignals() {
  const [signals, setSignals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [lastRefresh, setLastRefresh] = useState(null)
  const [countdown, setCountdown] = useState(REFRESH_INTERVAL / 1000)
  const intervalRef = useRef(null)
  const countdownRef = useRef(null)

  const fetchSignals = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true)
    try {
      const res = await signalsApi.getAll()
      setSignals(res.data)
      setError(null)
      setLastRefresh(new Date())
      setCountdown(REFRESH_INTERVAL / 1000)
    } catch (err) {
      setError(err?.response?.data?.error || 'Failed to fetch signals.')
    } finally {
      setLoading(false)
    }
  }, [])

  // Initial load
  useEffect(() => {
    fetchSignals(true)
  }, [fetchSignals])

  // Auto-refresh every 15s
  useEffect(() => {
    intervalRef.current = setInterval(() => fetchSignals(false), REFRESH_INTERVAL)
    return () => clearInterval(intervalRef.current)
  }, [fetchSignals])

  // Countdown timer
  useEffect(() => {
    countdownRef.current = setInterval(() => {
      setCountdown((c) => (c > 1 ? c - 1 : REFRESH_INTERVAL / 1000))
    }, 1000)
    return () => clearInterval(countdownRef.current)
  }, [])

  const refresh = () => {
    clearInterval(intervalRef.current)
    fetchSignals(false)
    intervalRef.current = setInterval(() => fetchSignals(false), REFRESH_INTERVAL)
  }

  const removeSignal = (id) => {
    setSignals((prev) => prev.filter((s) => s.id !== id))
  }

  return { signals, loading, error, lastRefresh, countdown, refresh, removeSignal, setSignals }
}
