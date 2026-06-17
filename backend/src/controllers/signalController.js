import {
  validateSignal,
  createSignal,
  refreshAllSignals,
  getSignalById,
  getLiveSignalStatus,
  deleteSignal,
} from '../services/signalService.js';

export async function create(req, res) {
  const errors = validateSignal(req.body ?? {});
  if (errors.length) return res.status(400).json({ errors });

  try {
    const signal = createSignal(req.body);
    return res.status(201).json(signal);
  } catch (err) {
    console.error('[signals/create]', err);
    return res.status(500).json({ error: 'Failed to create signal.' });
  }
}

export async function listAll(req, res) {
  try {
    const signals = await refreshAllSignals();
    return res.json(signals);
  } catch (err) {
    console.error('[signals/listAll]', err);
    return res.status(500).json({ error: 'Failed to fetch signals.' });
  }
}

export async function getOne(req, res) {
  const signal = getSignalById(Number(req.params.id));
  if (!signal) return res.status(404).json({ error: 'Signal not found.' });
  return res.json(signal);
}

export async function remove(req, res) {
  const deleted = deleteSignal(Number(req.params.id));
  if (!deleted) return res.status(404).json({ error: 'Signal not found.' });
  return res.json({ message: 'Signal deleted.' });
}

export async function liveStatus(req, res) {
  try {
    const result = await getLiveSignalStatus(Number(req.params.id));
    if (!result) return res.status(404).json({ error: 'Signal not found.' });
    return res.json(result);
  } catch (err) {
    console.error('[signals/liveStatus]', err);
    return res.status(500).json({ error: 'Failed to fetch live status.' });
  }
}
