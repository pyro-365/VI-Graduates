// VI Graduates — Core State, Clock, Meters, Non-blocking Timers, Phone Messages & Save Snapshot
import {
  DEFAULT_METERS,
  INITIAL_MESSAGES,
  INITIAL_MISSION_MARKERS,
  SPAWN_POINTS,
} from './data.js';
import { loadSaveData, persistSaveData } from './storage.js';

const GAME_MINUTES_PER_REAL_SECOND = 1.5; // Gentle pacing (~16 real min per full day)

export function createInitialState() {
  return {
    player: {
      x: SPAWN_POINTS.main.x,
      y: 0,
      z: SPAWN_POINTS.main.z,
      yaw: SPAWN_POINTS.main.yaw,
    },
    checkpointId: 'CP01',
    clock: {
      day: 1,
      minutes: 8 * 60 + 30, // 08:30 AM
      speed: GAME_MINUTES_PER_REAL_SECOND,
    },
    meters: { ...DEFAULT_METERS },
    messages: INITIAL_MESSAGES.map((m) => ({ ...m })),
    markers: INITIAL_MISSION_MARKERS.map((m) => ({ ...m })),
    dialogueHistory: [],
    timer: {
      active: false,
      label: '',
      duration: 15,
      remaining: 0,
      timedOut: false,
    },
    settings: {
      guidanceEnabled: true,
      touchControlsOverride: 'auto', // 'auto' | 'on' | 'off'
      graphicsQuality: 'auto', // 'auto' | 'low' | 'high'
      audioMuted: false,
    },
    visitedBuildings: [1],
    story: {
      year: 1,
      playableChar: 'mathi', // Year 1: Mathi; Years 2-4: Prink
      missionIndex: 0,
      completedMissions: [],
      backlog: [], // [{ year, label }] delayed work from "Scroll" choices
      workNowCount: 0,
      scrollCount: 0,
      watchedScenes: [],
      finished: false,
    },
  };
}

export function formatClock(clock) {
  const totalMins = Math.floor(clock.minutes) % (24 * 60);
  const h24 = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return {
    dayLabel: `Day ${clock.day}`,
    timeLabel: `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`,
    time24: `${String(h24).padStart(2, '0')}:${String(m).padStart(2, '0')}`,
    hoursFloat: totalMins / 60,
  };
}

export function formatTimerSeconds(sec) {
  const clamped = Math.max(0, Math.ceil(sec));
  const mins = Math.floor(clamped / 60);
  const rem = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function applyMeterEffects(state, effects) {
  const deltas = [];
  if (!effects) return deltas;

  const bounds = {
    cgpa: [0, 10],
    friendship: [0, 100],
    love: [0, 100],
    energy: [0, 100],
    attendance: [0, 100],
  };
  const labels = {
    cgpa: 'CGPA',
    friendship: 'Friendship',
    love: 'Love',
    energy: 'Energy',
    attendance: 'Attendance',
  };

  for (const [key, delta] of Object.entries(effects)) {
    if (!(key in state.meters) || typeof delta !== 'number') continue;
    const [min, max] = bounds[key];
    const prev = state.meters[key];
    const next = Math.max(min, Math.min(max, Number((prev + delta).toFixed(2))));
    state.meters[key] = next;
    const actual = Number((next - prev).toFixed(2));
    if (actual !== 0) {
      const sign = actual > 0 ? '+' : '';
      deltas.push(`${sign}${actual} ${labels[key]}`);
    }
  }
  return deltas;
}

export function advanceClock(state, dt) {
  state.clock.minutes += dt * state.clock.speed;
  while (state.clock.minutes >= 24 * 60) {
    state.clock.minutes -= 24 * 60;
    state.clock.day += 1;
  }
}

export function startTimer(state, label, durationSeconds) {
  state.timer = {
    active: true,
    label,
    duration: durationSeconds,
    remaining: durationSeconds,
    timedOut: false,
  };
}

export function retryTimer(state) {
  if (!state.timer.duration) return;
  state.timer.active = true;
  state.timer.remaining = state.timer.duration;
  state.timer.timedOut = false;
}

export function cancelTimer(state) {
  state.timer.active = false;
  state.timer.remaining = 0;
  state.timer.timedOut = false;
}

export function tickTimer(state, dt) {
  if (!state.timer.active) return false;
  state.timer.remaining -= dt;
  if (state.timer.remaining <= 0) {
    state.timer.remaining = 0;
    state.timer.active = false;
    state.timer.timedOut = true;
    return true; // Fired timeout event
  }
  return false;
}

export function addPhoneMessage(state, { senderId, senderName, text }) {
  const { time24 } = formatClock(state.clock);
  state.messages.unshift({
    id: `msg_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    senderId,
    senderName,
    time: time24,
    unread: true,
    text,
  });
}

export function countUnreadMessages(state) {
  return state.messages.reduce((acc, m) => acc + (m.unread ? 1 : 0), 0);
}

export function saveGameState(state, checkpointId = null) {
  if (checkpointId) {
    state.checkpointId = checkpointId;
  }
  return persistSaveData({
    player: { ...state.player },
    checkpointId: state.checkpointId,
    clock: { ...state.clock },
    meters: { ...state.meters },
    messages: state.messages,
    dialogueHistory: state.dialogueHistory.slice(-50),
    timer: { ...state.timer },
    settings: { ...state.settings },
    visitedBuildings: state.visitedBuildings,
    story: state.story,
  });
}

export function restoreGameState() {
  const saved = loadSaveData();
  if (!saved) return null;
  const fresh = createInitialState();
  return {
    ...fresh,
    player: { ...fresh.player, ...(saved.player || {}) },
    checkpointId: saved.checkpointId || fresh.checkpointId,
    clock: { ...fresh.clock, ...(saved.clock || {}) },
    meters: { ...fresh.meters, ...(saved.meters || {}) },
    messages: Array.isArray(saved.messages) ? saved.messages : fresh.messages,
    dialogueHistory: Array.isArray(saved.dialogueHistory) ? saved.dialogueHistory : [],
    timer: saved.timer ? { ...fresh.timer, ...saved.timer } : fresh.timer,
    settings: { ...fresh.settings, ...(saved.settings || {}) },
    visitedBuildings: Array.isArray(saved.visitedBuildings) ? saved.visitedBuildings : [1],
    story: saved.story ? { ...fresh.story, ...saved.story } : fresh.story,
  };
}
