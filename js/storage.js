// VI Graduates — localStorage Save / Load helper
import { SAVE_STORAGE_KEY } from './data.js';

export function hasSavedGame() {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return Boolean(parsed && parsed.version === 1 && parsed.player);
  } catch {
    return false;
  }
}

export function loadSaveData() {
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function persistSaveData(snapshot) {
  try {
    const payload = {
      ...snapshot,
      version: 1,
      savedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
    return { ok: true, savedAt: payload.savedAt };
  } catch (err) {
    return { ok: false, error: err?.message || 'Storage unavailable' };
  }
}

export function clearSaveData() {
  try {
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
