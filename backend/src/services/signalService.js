import { getDb } from '../models/database.js';
import { getLivePrice } from './binanceService.js';

// ─── ROI ─────────────────────────────────────────────────────────────────────

export function computeRoi(direction, entryPrice, currentPrice) {
  if (direction === 'BUY') {
    return parseFloat((((currentPrice - entryPrice) / entryPrice) * 100).toFixed(2));
  }
  return parseFloat((((entryPrice - currentPrice) / entryPrice) * 100).toFixed(2));
}

// ─── STATUS ENGINE ────────────────────────────────────────────────────────────

export function computeStatus(signal, currentPrice, now) {
  // Expired & resolved signals are locked
  if (signal.status === 'EXPIRED') return 'EXPIRED';
  if (signal.status === 'TARGET_HIT' || signal.status === 'STOPLOSS_HIT') return signal.status;

  const expiry = new Date(signal.expiry_time);
  if (now >= expiry) return 'EXPIRED';

  const { direction, entry_price: entry, target_price: target, stop_loss: stopLoss } = signal;

  if (direction === 'BUY') {
    if (currentPrice >= target) return 'TARGET_HIT';
    if (currentPrice <= stopLoss) return 'STOPLOSS_HIT';
  } else {
    if (currentPrice <= target) return 'TARGET_HIT';
    if (currentPrice >= stopLoss) return 'STOPLOSS_HIT';
  }

  return 'OPEN';
}

// ─── VALIDATION ──────────────────────────────────────────────────────────────

export function validateSignal(data) {
  const errors = [];
  const required = ['symbol', 'direction', 'entry_price', 'stop_loss', 'target_price', 'entry_time', 'expiry_time'];

  for (const field of required) {
    if (data[field] === undefined || data[field] === null || data[field] === '') {
      errors.push(`'${field}' is required.`);
    }
  }
  if (errors.length) return errors;

  const dir = String(data.direction).toUpperCase();
  if (!['BUY', 'SELL'].includes(dir)) errors.push("'direction' must be BUY or SELL.");

  const entry = parseFloat(data.entry_price);
  const stop = parseFloat(data.stop_loss);
  const target = parseFloat(data.target_price);

  if (isNaN(entry) || isNaN(stop) || isNaN(target)) {
    errors.push("'entry_price', 'stop_loss', and 'target_price' must be valid numbers.");
    return errors;
  }

  if (entry <= 0 || stop <= 0 || target <= 0) errors.push('Prices must be greater than 0.');

  if (dir === 'BUY') {
    if (stop >= entry) errors.push('For BUY: stop_loss must be less than entry_price.');
    if (target <= entry) errors.push('For BUY: target_price must be greater than entry_price.');
  } else if (dir === 'SELL') {
    if (stop <= entry) errors.push('For SELL: stop_loss must be greater than entry_price.');
    if (target >= entry) errors.push('For SELL: target_price must be less than entry_price.');
  }

  let entryTime, expiryTime;
  try {
    entryTime = new Date(data.entry_time);
    expiryTime = new Date(data.expiry_time);
    if (isNaN(entryTime) || isNaN(expiryTime)) throw new Error();
  } catch {
    errors.push("'entry_time' and 'expiry_time' must be valid ISO 8601 datetimes.");
    return errors;
  }

  const now = new Date();
  const msIn24h = 24 * 60 * 60 * 1000;
  if (entryTime < new Date(now - msIn24h)) {
    errors.push("'entry_time' cannot be more than 24 hours in the past.");
  }
  if (expiryTime <= entryTime) {
    errors.push("'expiry_time' must be after 'entry_time'.");
  }

  return errors;
}

// ─── CRUD ─────────────────────────────────────────────────────────────────────

export function createSignal(data) {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO signals (symbol, direction, entry_price, stop_loss, target_price, entry_time, expiry_time, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'OPEN')
  `);
  const result = stmt.run(
    data.symbol.toUpperCase().trim(),
    data.direction.toUpperCase(),
    parseFloat(data.entry_price),
    parseFloat(data.stop_loss),
    parseFloat(data.target_price),
    data.entry_time,
    data.expiry_time,
  );
  return getSignalById(result.lastInsertRowid);
}

export function getAllSignals() {
  return getDb().prepare('SELECT * FROM signals ORDER BY created_at DESC').all();
}

export function getSignalById(id) {
  return getDb().prepare('SELECT * FROM signals WHERE id = ?').get(id) ?? null;
}

export function deleteSignal(id) {
  const result = getDb().prepare('DELETE FROM signals WHERE id = ?').run(id);
  return result.changes > 0;
}

// ─── LIVE STATUS ──────────────────────────────────────────────────────────────

export async function getLiveSignalStatus(id) {
  const signal = getSignalById(id);
  if (!signal) return null;

  const currentPrice = await getLivePrice(signal.symbol);
  const now = new Date();
  const newStatus = computeStatus(signal, currentPrice, now);

  let { realized_roi: realizedRoi } = signal;

  if (newStatus !== signal.status) {
    realizedRoi = ['TARGET_HIT', 'STOPLOSS_HIT', 'EXPIRED'].includes(newStatus)
      ? computeRoi(signal.direction, signal.entry_price, currentPrice)
      : null;

    getDb().prepare('UPDATE signals SET status = ?, realized_roi = ? WHERE id = ?')
      .run(newStatus, realizedRoi, id);
  }

  const expiry = new Date(signal.expiry_time);
  const timeRemainingSeconds = Math.max(0, Math.floor((expiry - now) / 1000));
  const roi = computeRoi(signal.direction, signal.entry_price, currentPrice);

  return {
    ...signal,
    status: newStatus,
    current_price: currentPrice,
    roi,
    realized_roi: realizedRoi,
    time_remaining_seconds: timeRemainingSeconds,
  };
}

export async function refreshAllSignals() {
  const signals = getAllSignals();
  return Promise.all(signals.map(s => getLiveSignalStatus(s.id)));
}
