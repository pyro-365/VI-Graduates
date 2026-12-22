// VI Graduates — Main Entry Point & Game Loop
import * as THREE from '../vendor/three/three.module.min.js';
import {
  BUILDINGS,
  CHECKPOINTS,
} from './data.js';
import {
  MISSIONS,
  YEAR_META,
  getFirstMissionIndexForYear,
  getMissionByIndex,
} from './story.js';
import { buildCampusScene } from './campus.js';
import { createPlayerController } from './player.js';
import { hasSavedGame, loadSaveData } from './storage.js';
import {
  addPhoneMessage,
  advanceClock,
  applyMeterEffects,
  cancelTimer,
  createInitialState,
  formatClock,
  restoreGameState,
  retryTimer,
  saveGameState,
  startTimer,
  tickTimer,
} from './systems.js';
import { createUI } from './ui.js';

// ---------- Renderer, Scene & Warm Daylight Lighting ----------
const canvasWrap = document.getElementById('game-canvas-wrap');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
canvasWrap.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#ffebc9');
scene.fog = new THREE.Fog('#f4e6d0', 165, 420);

const camera = new THREE.PerspectiveCamera(54, window.innerWidth / window.innerHeight, 0.5, 580);

// Warm sunlit South Indian college lighting: soft sky-grass hemisphere + golden key sun + warm rim bounce
const hemiLight = new THREE.HemisphereLight('#ffe9c4', '#6d8a4e', 0.95);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#ffe4b5', 1.55);
sunLight.position.set(68, 110, 58);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024); // 4x fewer shadow pixels than 2048, still crisp on tight frustum!
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 230;
const shadowExtent = 56; // Tight frustum follows player for soft crisp local shadows
sunLight.shadow.camera.left = -shadowExtent;
sunLight.shadow.camera.right = shadowExtent;
sunLight.shadow.camera.top = shadowExtent;
sunLight.shadow.camera.bottom = -shadowExtent;
sunLight.shadow.bias = -0.0005;
sunLight.shadow.normalBias = 0.04;
sunLight.shadow.radius = 2.6;
sunLight.target.position.set(0, 0, -40);
scene.add(sunLight);
scene.add(sunLight.target);

const rimLight = new THREE.DirectionalLight('#ffdcb0', 0.36);
rimLight.position.set(-70, 55, -80);
scene.add(rimLight);

// Build campus + player
const { colliders, animated } = buildCampusScene(scene);
const playerCtrl = createPlayerController(scene, camera);

// ---------- Game Mode & State ----------
let state = createInitialState();
let mode = 'title'; // 'title' | 'playing' | 'paused'
let dialogueOpen = false;
let phoneOpen = false;
let fullMapOpen = false;
let currentInteractable = null;

// Input state
const input = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  sprint: false,
  camLeft: false,
  camRight: false,
  joyX: 0,
  joyY: 0,
};

function isTouchDevice() {
  return window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
}

function getEffectiveGraphicsQuality() {
  const q = state.settings.graphicsQuality || 'auto';
  if (q === 'low' || q === 'high') return q;
  return isTouchDevice() ? 'low' : 'high';
}

function applyGraphicsQuality() {
  const q = getEffectiveGraphicsQuality();
  const isHigh = q === 'high';
  // Cap pixelRatio at 1.5 on High (saves 44% fillrate vs 2.0 on HiDPI laptops/phones)
  renderer.setPixelRatio(isHigh ? Math.min(window.devicePixelRatio || 1, 1.5) : 1);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = isHigh;
  renderer.shadowMap.autoUpdate = false; // Manual throttled shadow updates (every 2nd frame on High)
  sunLight.castShadow = isHigh;
  rimLight.visible = isHigh;
  if (animated.clouds) animated.clouds.visible = isHigh;
  scene.fog.near = isHigh ? 165 : 120;
  scene.fog.far = isHigh ? 420 : 300;
  renderer.shadowMap.needsUpdate = isHigh;
}

applyGraphicsQuality();

function shouldShowTouchControls() {
  if (state.settings.touchControlsOverride === 'on') return true;
  if (state.settings.touchControlsOverride === 'off') return false;
  return isTouchDevice();
}

function getSaveSummary() {
  const saved = loadSaveData();
  if (!saved) return '';
  const clk = formatClock(saved.clock || state.clock);
  return `${saved.checkpointId || 'CP01'} · ${clk.dayLabel} ${clk.timeLabel}`;
}

// ---------- UI ----------
const ui = createUI({
  onIntroComplete() {
    mode = 'title';
    ui.showTitleScreen(hasSavedGame(), getSaveSummary());
  },
  onContinue() {
    const restored = restoreGameState();
    if (!restored) {
      ui.showToast('Could not load save; starting new story.');
      state = createInitialState();
    } else {
      state = restored;
      ui.showToast(`Resumed Year ${state.story.year} (${state.checkpointId})`, 'teal');
    }
    syncStoryVisuals();
    beginPlay();
  },
  onNewGame() {
    if (hasSavedGame()) {
      const ok = window.confirm('Start a new game from Year 1? Your saved progress will be overwritten once you save.');
      if (!ok) return;
    }
    state = createInitialState();
    syncStoryVisuals();
    beginPlay();
    // Play Scene 1 (Main Gate — Year 1 Start) with Skip button
    markSceneWatched(1);
    ui.playSceneVideo(1, () => {
      ui.showToast('Year 1: Playing as Mathi! Follow the golden marker to S&H (ID 3).');
    });
  },
  onToggleFullMap(force) {
    fullMapOpen = typeof force === 'boolean' ? force : !fullMapOpen;
    ui.setFullMapOpen(fullMapOpen);
  },
  onTogglePhone(force) {
    if (mode !== 'playing') return;
    phoneOpen = typeof force === 'boolean' ? force : !phoneOpen;
    ui.setPhoneOpen(phoneOpen, state);
  },
  onRenderPhone() {
    ui.renderPhone(state);
  },
  onTogglePause(force) {
    if (mode === 'title') return;
    const nextPaused = typeof force === 'boolean' ? force : mode !== 'paused';
    mode = nextPaused ? 'paused' : 'playing';
    ui.setPauseOpen(nextPaused, state, hasSavedGame());
  },
  onInteract() {
    triggerInteraction();
  },
  onDialogueChoice(node, choice) {
    state.dialogueHistory.push({
      nodeId: node.id || node.speaker,
      choiceId: choice.id,
      label: choice.label,
      time: formatClock(state.clock).time24,
    });

    const deltas = applyMeterEffects(state, choice.effects);
    if (deltas.length > 0) {
      ui.showToast(deltas.join(' · '));
    }

    if (choice.action === 'start_demo_timer') {
      startTimer(state, 'Demo Timer', 15);
      ui.showToast('Demo timer started (15s). Timeout allows retry.');
    } else if (choice.action === 'cancel_timer') {
      cancelTimer(state);
      ui.showToast('Demo timer cancelled.');
    } else if (choice.action === 'open_phone') {
      closeDialogue();
      phoneOpen = true;
      ui.setPhoneOpen(true, state);
      return;
    }

    // Track "Work Now or Scroll" choices & Year-End Backlog
    if (choice.workChoice === 'work') {
      state.story.workNowCount += 1;
    } else if (choice.workChoice === 'scroll') {
      state.story.scrollCount += 1;
    }
    if (choice.addBacklog) {
      state.story.backlog.push({ ...choice.addBacklog });
      ui.showToast(`Backlog added: ${choice.addBacklog.label}`);
    }
    if (choice.toast) {
      ui.showToast(choice.toast, 'teal');
    }

    if (choice.next) {
      ui.showDialogue(choice.next);
      return;
    }

    closeDialogue();

    // Story progression triggers
    if (choice.completeEnding) {
      completeActiveMission(true);
      return;
    }
    if (choice.advanceYear) {
      advanceToYear(choice.advanceYear);
      return;
    }
    if (choice.completeMission) {
      completeActiveMission(false);
    }
  },
  onSave() {
    const res = saveGameState(state);
    if (res.ok) ui.showToast(`Game saved (${state.checkpointId}) to localStorage`, 'teal');
    else ui.showToast(`Save failed: ${res.error}`);
  },
  onLoad() {
    const restored = restoreGameState();
    if (restored) {
      state = restored;
      playerCtrl.snapToPlayer(state);
      mode = 'playing';
      ui.setPauseOpen(false);
      ui.showToast(`Loaded save at ${state.checkpointId}`, 'teal');
    } else {
      ui.showToast('No saved game found.');
    }
  },
  onStartDemoTimer() {
    startTimer(state, 'Demo Timer', 15);
    mode = 'playing';
    ui.setPauseOpen(false);
    ui.showToast('15s Demo Timer running — retryable on timeout.');
  },
  onToggleGuidance() {
    state.settings.guidanceEnabled = !state.settings.guidanceEnabled;
    ui.setPauseOpen(true, state, hasSavedGame());
  },
  onToggleGraphics() {
    const cur = state.settings.graphicsQuality || 'auto';
    const next = cur === 'auto' ? (isTouchDevice() ? 'high' : 'low') : (cur === 'high' ? 'low' : 'high');
    state.settings.graphicsQuality = next;
    applyGraphicsQuality();
    ui.setPauseOpen(true, state, hasSavedGame());
    ui.showToast(`Graphics set to ${next.toUpperCase()}`, 'teal');
  },
  onToggleTouch() {
    const cycle = { auto: 'on', on: 'off', off: 'auto' };
    state.settings.touchControlsOverride = cycle[state.settings.touchControlsOverride] || 'auto';
    ui.setPauseOpen(true, state, hasSavedGame());
  },
  onJumpYear(yr) {
    mode = 'playing';
    ui.setPauseOpen(false);
    advanceToYear(yr, true);
  },
  onQuitToTitle() {
    closeDialogue();
    phoneOpen = false;
    fullMapOpen = false;
    mode = 'title';
    ui.showTitleScreen(hasSavedGame(), getSaveSummary());
  },
  onRetryTimer() {
    retryTimer(state);
    ui.hideTimeoutModal();
    ui.showToast('Timer restarted!');
  },
  onDismissTimer() {
    cancelTimer(state);
    ui.hideTimeoutModal();
  },
});

function markSceneWatched(sceneNum) {
  if (sceneNum && !state.story.watchedScenes.includes(sceneNum)) {
    state.story.watchedScenes.push(sceneNum);
  }
}

function syncStoryVisuals() {
  // Update playable 3D avatar (Mathi in Year 1, Prink in Years 2–4)
  playerCtrl.setCharacter(state.story.playableChar);

  // Move golden beacon & minimap marker to active story mission
  const mission = state.story.finished ? null : getMissionByIndex(state.story.missionIndex);
  if (mission) {
    state.markers = [{
      id: mission.id,
      label: `Y${mission.year}`,
      title: mission.title,
      description: mission.shortDesc,
      x: mission.x,
      z: mission.z,
      color: mission.tier === 'FINAL' ? '#d95738' : '#e5a01d',
      active: true,
    }];
    if (animated.activeBeacon) {
      animated.activeBeacon.visible = true;
      animated.activeBeacon.position.set(mission.x, 0, -mission.z);
    }
    if (mission.timerSeconds && !state.timer.active && !state.timer.timedOut) {
      startTimer(state, mission.timerLabel || mission.title, mission.timerSeconds);
    }
  } else {
    state.markers = [];
    if (animated.activeBeacon) animated.activeBeacon.visible = false;
  }
}

function completeActiveMission(isEnding = false) {
  const mission = getMissionByIndex(state.story.missionIndex);
  if (mission && !state.story.completedMissions.includes(mission.id)) {
    state.story.completedMissions.push(mission.id);
    if (mission.onCompleteMessage) {
      addPhoneMessage(state, mission.onCompleteMessage);
      ui.showToast(`New message from ${mission.onCompleteMessage.senderName}!`, 'teal');
    }
  }

  cancelTimer(state);

  const afterScene = () => {
    if (isEnding || (mission && mission.isEnding)) {
      state.story.finished = true;
      syncStoryVisuals();
      saveGameState(state);
      ui.showEndingModal(state);
      return;
    }

    state.story.missionIndex += 1;
    if (state.story.missionIndex >= MISSIONS.length) {
      state.story.finished = true;
      saveGameState(state);
      ui.showEndingModal(state);
    } else {
      const next = getMissionByIndex(state.story.missionIndex);
      if (next && next.year !== state.story.year) {
        state.story.year = next.year;
        state.story.playableChar = YEAR_META[next.year].playableChar;
      }
      saveGameState(state);
    }
    syncStoryVisuals();
  };

  if (mission && mission.sceneAfter) {
    markSceneWatched(mission.sceneAfter);
    ui.playSceneVideo(mission.sceneAfter, afterScene);
  } else {
    afterScene();
  }
}

function advanceToYear(targetYear, isJump = false) {
  const meta = YEAR_META[targetYear];
  if (!meta) return;

  // Complete current Final mission silently if advancing naturally
  const cur = getMissionByIndex(state.story.missionIndex);
  if (!isJump && cur && !state.story.completedMissions.includes(cur.id)) {
    state.story.completedMissions.push(cur.id);
  }

  cancelTimer(state);
  state.story.finished = false;
  state.story.year = targetYear;
  state.story.playableChar = meta.playableChar;
  state.story.missionIndex = getFirstMissionIndexForYear(targetYear);
  state.player.x = meta.startPos.x;
  state.player.z = meta.startPos.z;
  state.player.yaw = meta.startPos.yaw;
  state.clock.day = targetYear;
  state.clock.minutes = 8 * 60 + 30;
  playerCtrl.snapToPlayer(state);

  const afterYearScene = () => {
    addPhoneMessage(state, {
      senderId: meta.playableChar === 'mathi' ? 'keerthi' : 'gopal',
      senderName: meta.playableChar === 'mathi' ? 'Keerthi' : 'Gopal',
      text: `${meta.title}: ${meta.subtitle}. Follow the golden beacon on your minimap!`,
    });
    saveGameState(state);
    syncStoryVisuals();
    ui.showToast(`${meta.title} — Playing as ${meta.playableChar === 'mathi' ? 'Mathi' : 'Prink'}`, 'teal');
  };

  // Play year-3 scene 8 if coming straight from Y3 Final!
  const prevScene = !isJump && cur && cur.sceneAfter ? cur.sceneAfter : null;
  if (prevScene) {
    markSceneWatched(prevScene);
    ui.playSceneVideo(prevScene, () => {
      if (meta.startScene) {
        markSceneWatched(meta.startScene);
        ui.playSceneVideo(meta.startScene, afterYearScene);
      } else {
        afterYearScene();
      }
    });
  } else if (meta.startScene) {
    markSceneWatched(meta.startScene);
    ui.playSceneVideo(meta.startScene, afterYearScene);
  } else {
    afterYearScene();
  }
}

function beginPlay() {
  mode = 'playing';
  dialogueOpen = false;
  phoneOpen = false;
  fullMapOpen = false;
  applyGraphicsQuality();
  playerCtrl.snapToPlayer(state);
  syncStoryVisuals();
  ui.enterGameHUD();
}

function closeDialogue() {
  dialogueOpen = false;
  ui.showDialogue(null);
}

// ---------- Interactables (TEST Marker, Save Checkpoints CP01-05, Building Door Triggers) ----------
function findNearestInteractable() {
  const px = state.player.x;
  const pz = state.player.z;

  let best = null;
  let bestDist = 5.4;

  // 1) Active story mission marker
  for (const m of state.markers) {
    if (!m.active) continue;
    const dist = Math.hypot(px - m.x, pz - m.z);
    if (dist < 6.4 && dist < bestDist) {
      const mission = getMissionByIndex(state.story.missionIndex);
      bestDist = dist;
      best = {
        type: 'marker',
        data: mission,
        prompt: mission ? mission.promptLabel : m.title,
      };
    }
  }

  // 2) Checkpoints CP01–CP05
  for (const cp of CHECKPOINTS) {
    const dist = Math.hypot(px - cp.x, pz - cp.z);
    if (dist < 4.5 && dist < bestDist) {
      bestDist = dist;
      best = {
        type: 'checkpoint',
        data: cp,
        prompt: `Save at ${cp.id} · ${cp.name}`,
      };
    }
  }

  // 3) Exterior Door Triggers on all 17 buildings
  for (const b of BUILDINGS) {
    if (!b.door) continue;
    const dist = Math.hypot(px - b.door.x, pz - b.door.z);
    if (dist < 4.8 && dist < bestDist) {
      bestDist = dist;
      best = {
        type: 'door',
        data: b,
        prompt: `Inspect ${b.door.label} (ID ${b.id})`,
      };
    }
  }

  return best;
}

function findNearestZoneName() {
  const px = state.player.x;
  const pz = state.player.z;
  let nearest = null;
  let nearestDist = 42;
  for (const b of BUILDINGS) {
    const dist = Math.hypot(px - b.x, pz - b.z);
    if (dist < nearestDist) {
      nearestDist = dist;
      nearest = `${b.id}. ${b.shortName}`;
    }
  }
  return nearest || 'Campus Grounds';
}

function triggerInteraction() {
  if (mode !== 'playing' || dialogueOpen || phoneOpen || fullMapOpen) return;
  if (!currentInteractable) return;

  if (currentInteractable.type === 'marker') {
    const mission = currentInteractable.data;
    if (mission && mission.getDialogue) {
      dialogueOpen = true;
      ui.showDialogue(mission.getDialogue(state));
    }
    return;
  }

  if (currentInteractable.type === 'checkpoint') {
    const cp = currentInteractable.data;
    const res = saveGameState(state, cp.id);
    if (res.ok) {
      ui.showToast(`Saved at ${cp.id} · ${cp.name}`, 'teal');
    } else {
      ui.showToast(`Save error: ${res.error}`);
    }
    return;
  }

  if (currentInteractable.type === 'door') {
    const b = currentInteractable.data;
    if (!state.visitedBuildings.includes(b.id)) {
      state.visitedBuildings.push(b.id);
    }
    dialogueOpen = true;
    ui.showDialogue({
      id: `door_${b.id}`,
      speakerId: b.id === 4 ? 'keerthi' : b.id === 7 ? 'ajitha' : state.story.playableChar,
      speaker: `${b.id}. ${b.name}`,
      role: `${b.detailed ? 'Detailed Exterior' : 'Box Exterior'} · ${b.role}`,
      text: `Exterior preview trigger for ID ${b.id} (${b.code}). Key assets planned: ${b.assets}. Interiors and missions are not built yet.`,
      choices: [
        {
          id: `door_note_${b.id}`,
          label: 'Save location note to Phone',
          action: 'none',
          next: {
            speakerId: state.story.playableChar,
            speaker: 'Campus Note',
            role: `Logged ID ${b.id}`,
            text: `Logged ${b.shortName} (x: ${b.x}m, z: ${b.z}m) to your visit history (${state.visitedBuildings.length}/17 visited).`,
            choices: [{ id: 'door_done', label: 'Close', action: 'close' }],
          },
        },
        ...(b.id === 2
          ? [{
              id: 'door_admin_timer',
              label: 'Preview 15s Demo Timer here',
              action: 'start_demo_timer',
            }]
          : []),
        { id: `door_close_${b.id}`, label: 'Step back', action: 'close' },
      ],
    });
  }
}

// ---------- Keyboard, Mouse Orbit & Touch Joystick ----------
window.addEventListener('keydown', (e) => {
  if (e.repeat && ['KeyE', 'KeyM', 'Escape', 'KeyP'].includes(e.code)) return;

  // Always sync Shift state so Shift+W reliably triggers sprint even on simultaneous presses
  if (e.shiftKey || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
    input.sprint = true;
  }

  // Number keys 1-4 answer active dialogue
  if (dialogueOpen && ['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
    const num = Number(e.code.replace('Digit', ''));
    if (ui.chooseDialogueByNumber(num)) return;
  }

  // Handle uppercase/lowercase W reliably alongside e.code
  if (e.key === 'w' || e.key === 'W') {
    input.forward = true;
  }

  switch (e.code) {
    case 'KeyW':
    case 'ArrowUp':
      input.forward = true;
      break;
    case 'KeyS':
    case 'ArrowDown':
      input.backward = true;
      break;
    case 'KeyA':
    case 'ArrowLeft':
      input.left = true;
      break;
    case 'KeyD':
    case 'ArrowRight':
      input.right = true;
      break;
    case 'ShiftLeft':
    case 'ShiftRight':
      input.sprint = true;
      break;
    case 'KeyQ':
      input.camLeft = true;
      break;
    case 'KeyR':
      input.camRight = true;
      break;
    case 'KeyE':
    case 'Enter':
      if (mode === 'playing' && !dialogueOpen && !phoneOpen && !fullMapOpen) {
        triggerInteraction();
      }
      break;
    case 'KeyM':
    case 'Tab':
      e.preventDefault();
      if (mode === 'playing') {
        phoneOpen = !phoneOpen;
        ui.setPhoneOpen(phoneOpen, state);
      }
      break;
    case 'Escape':
    case 'KeyP':
      if (dialogueOpen) {
        closeDialogue();
      } else if (fullMapOpen) {
        fullMapOpen = false;
        ui.setFullMapOpen(false);
      } else if (phoneOpen) {
        phoneOpen = false;
        ui.setPhoneOpen(false, state);
      } else if (mode === 'playing') {
        mode = 'paused';
        ui.setPauseOpen(true, state, hasSavedGame());
      } else if (mode === 'paused') {
        mode = 'playing';
        ui.setPauseOpen(false);
      }
      break;
  }
});

window.addEventListener('keyup', (e) => {
  // Keep sprint synced accurately when either Shift or W is released
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || !e.shiftKey) {
    input.sprint = false;
  }
  if (e.key === 'w' || e.key === 'W') {
    input.forward = false;
  }

  switch (e.code) {
    case 'KeyW':
    case 'ArrowUp':
      input.forward = false;
      break;
    case 'KeyS':
    case 'ArrowDown':
      input.backward = false;
      break;
    case 'KeyA':
    case 'ArrowLeft':
      input.left = false;
      break;
    case 'KeyD':
    case 'ArrowRight':
      input.right = false;
      break;
    case 'ShiftLeft':
    case 'ShiftRight':
      input.sprint = false;
      break;
    case 'KeyQ':
      input.camLeft = false;
      break;
    case 'KeyR':
      input.camRight = false;
      break;
  }
});

// Clear stuck keys when switching windows/tabs
window.addEventListener('blur', () => {
  input.forward = false;
  input.backward = false;
  input.left = false;
  input.right = false;
  input.sprint = false;
  input.camLeft = false;
  input.camRight = false;
});

// Mouse / multi-touch camera drag (1 pointer = smooth orbit, 2 pointers = pinch zoom)
const camPointers = new Map();
let lastPinchDist = null;

function getPinchDistance() {
  const pts = Array.from(camPointers.values());
  if (pts.length < 2) return null;
  return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
}

canvasWrap.addEventListener('pointerdown', (e) => {
  if (mode !== 'playing') return;
  camPointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  try { canvasWrap.setPointerCapture(e.pointerId); } catch {}
  if (camPointers.size === 2) {
    lastPinchDist = getPinchDistance();
  }
});

canvasWrap.addEventListener('pointermove', (e) => {
  const prev = camPointers.get(e.pointerId);
  if (!prev) return;
  const dx = e.clientX - prev.x;
  const dy = e.clientY - prev.y;
  prev.x = e.clientX;
  prev.y = e.clientY;

  if (camPointers.size === 1) {
    playerCtrl.orbit(dx, dy);
  } else if (camPointers.size === 2) {
    const dist = getPinchDistance();
    if (lastPinchDist !== null && dist !== null) {
      playerCtrl.zoom((lastPinchDist - dist) * 5.0);
    }
    lastPinchDist = dist;
  }
});

function releaseCamPointer(e) {
  if (!camPointers.has(e.pointerId)) return;
  camPointers.delete(e.pointerId);
  try { canvasWrap.releasePointerCapture(e.pointerId); } catch {}
  lastPinchDist = camPointers.size === 2 ? getPinchDistance() : null;
}

canvasWrap.addEventListener('pointerup', releaseCamPointer);
canvasWrap.addEventListener('pointercancel', releaseCamPointer);

canvasWrap.addEventListener('wheel', (e) => {
  if (mode !== 'playing') return;
  playerCtrl.zoom(e.deltaY);
}, { passive: true });

// Virtual Touch Joystick
const joyZone = document.getElementById('joystick-zone');
const joyKnob = document.getElementById('joystick-knob');
let joyPointerId = null;
const maxJoy = 38;

function updateJoystick(clientX, clientY) {
  const rect = joyZone.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxJoy) {
    dx = (dx / dist) * maxJoy;
    dy = (dy / dist) * maxJoy;
  }
  joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  input.joyX = dx / maxJoy;
  input.joyY = dy / maxJoy;
}

joyZone.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  joyPointerId = e.pointerId;
  joyZone.setPointerCapture(e.pointerId);
  updateJoystick(e.clientX, e.clientY);
});

joyZone.addEventListener('pointermove', (e) => {
  if (e.pointerId !== joyPointerId) return;
  updateJoystick(e.clientX, e.clientY);
});

function releaseJoystick(e) {
  if (e.pointerId !== joyPointerId) return;
  joyPointerId = null;
  joyKnob.style.transform = 'translate(0, 0)';
  input.joyX = 0;
  input.joyY = 0;
}

joyZone.addEventListener('pointerup', releaseJoystick);
joyZone.addEventListener('pointercancel', releaseJoystick);

const touchInteractBtn = document.getElementById('btn-touch-interact');
touchInteractBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  triggerInteraction();
});

const touchSprintBtn = document.getElementById('btn-touch-sprint');
touchSprintBtn.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  input.sprint = true;
});
touchSprintBtn.addEventListener('pointerup', () => { input.sprint = false; });
touchSprintBtn.addEventListener('pointercancel', () => { input.sprint = false; });

// ---------- Resize Handler ----------
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- Preallocated Color Scratch Objects (zero GC allocations per frame!) ----------
const _tmpSunColor = new THREE.Color();
const _tmpHorizonColor = new THREE.Color();
const _tmpTopColor = new THREE.Color();
let _envFrame = 0;

// ---------- Animated Campus & Dynamic Daylight ----------
function updateEnvironment(dt, elapsed) {
  _envFrame += 1;
  const { hoursFloat } = formatClock(state.clock);

  // Sync Admin Clock Tower hands to live in-game clock
  const hourAngle = -((hoursFloat % 12) / 12) * Math.PI * 2;
  const minAngle = -(hoursFloat % 1) * Math.PI * 2;
  for (const ch of animated.clockHands) {
    ch.hourPivot.rotation.z = hourAngle;
    ch.minPivot.rotation.z = minAngle;
  }

  // Gentle warm daylight sky & lighting based on time of day (throttled every 6 frames, zero allocs)
  const isHigh = getEffectiveGraphicsQuality() === 'high';
  if (_envFrame % 6 === 1) {
    const sunWave = Math.max(0.22, Math.sin(((hoursFloat - 5) / 14) * Math.PI));
    sunLight.intensity = 0.72 + sunWave * 0.92;

    const isMidday = sunWave > 0.55;
    const isGolden = sunWave <= 0.55 && sunWave > 0.3;
    _tmpTopColor.set(isMidday ? '#5b99dd' : isGolden ? '#c97e5c' : '#2d4166');
    _tmpHorizonColor.set(isMidday ? '#ffecd0' : isGolden ? '#ffbc7a' : '#585c82');
    _tmpSunColor.set(isMidday ? '#ffe5b8' : isGolden ? '#ffbc78' : '#a8bae0');

    const lerpAmt = Math.min(1, dt * 8.0);
    sunLight.color.lerp(_tmpSunColor, lerpAmt);
    scene.fog.color.lerp(_tmpHorizonColor, lerpAmt);
    scene.background.copy(scene.fog.color);

    if (animated.sky) {
      animated.sky.uniforms.uTopColor.value.lerp(_tmpTopColor, lerpAmt);
      animated.sky.uniforms.uHorizonColor.value.lerp(_tmpHorizonColor, lerpAmt);
    }
  }

  // Keep tight soft shadow camera centered near player (High graphics, throttled shadow map update)
  if (isHigh && sunLight.castShadow) {
    const px = state.player.x;
    const pz = -state.player.z;
    sunLight.target.position.set(px, 0, pz);
    sunLight.position.set(px + 48, 82, pz + 40);
    if (_envFrame === 1 && animated.sky) {
      animated.sky.uniforms.uSunDir.value.set(48, 82, 40).normalize();
    }
    if (_envFrame % 2 === 0) {
      renderer.shadowMap.needsUpdate = true;
    }
  }

  // Gentle drifting clouds (High graphics)
  if (animated.clouds && animated.clouds.visible) {
    for (let i = 0; i < animated.clouds.children.length; i++) {
      const c = animated.clouds.children[i];
      c.position.x += dt * (1.2 + (i % 3) * 0.45);
      if (c.position.x > 210) c.position.x = -190;
    }
  }

  // Fountain ripple & jet shimmer
  if (animated.rippleRing) {
    const rScale = 1 + ((elapsed * 0.7) % 1) * 3.1;
    animated.rippleRing.scale.setScalar(rScale);
    animated.rippleRing.material.opacity = Math.max(0, 0.75 * (1 - ((elapsed * 0.7) % 1)));
  }
  if (animated.jet) {
    animated.jet.scale.y = 0.88 + Math.sin(elapsed * 7) * 0.16;
  }

  // AI & DS rooftop emblem gentle rotation
  if (animated.aiEmblem) {
    animated.aiEmblem.rotation.y += dt * 0.45;
  }

  // Save checkpoint crystal bob/spin
  for (const b of animated.checkpointBeacons) {
    b.crystal.rotation.y += dt * 1.3;
    b.crystal.position.y = 2.0 + Math.sin(elapsed * 2.5) * 0.22;
  }

  // Distance-culled & frame-throttled AnimationMixer updates for NPCs (smooth on phones & laptops!)
  const animCullDist = isHigh ? 75 : 42;
  if (animated.npcs) {
    for (let i = 0; i < animated.npcs.length; i++) {
      const npc = animated.npcs[i];
      if (npc.isAmbient && !isHigh) {
        npc.holder.visible = false;
        continue;
      }
      npc.holder.visible = true;
      const d = Math.hypot(state.player.x - npc.worldX, state.player.z - npc.worldZ);
      if (d <= 36) {
        npc.update(dt);
      } else if (d <= animCullDist && (_envFrame + i) % 3 === 0) {
        npc.update(dt * 3);
      }
    }
  }

  // Ambient walking students patrolling sidewalks smoothly
  if (animated.walkers) {
    for (const w of animated.walkers) {
      const tx = w.toEnd ? w.x2 : w.x1;
      const tzd = w.toEnd ? w.z2 : w.z1;
      const dx = tx - w.x;
      const dz = tzd - w.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.8) {
        w.toEnd = !w.toEnd;
      } else {
        const step = Math.min(dist, w.speed * dt);
        w.x += (dx / dist) * step;
        w.z += (dz / dist) * step;
        const targetYaw = Math.atan2(dx, dz);
        let diff = targetYaw - w.yaw;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        w.yaw += diff * (1 - Math.exp(-8 * dt));
      }
      w.holder.position.set(w.x, 0, -w.z);
      w.holder.rotation.y = -w.yaw;

      const d = Math.hypot(state.player.x - w.x, state.player.z - w.z);
      if (d <= animCullDist) w.update(dt);
    }
  }

  // TEST marker beacon bob/spin
  for (const m of animated.markerRings) {
    m.diamond.rotation.y += dt * 1.9;
    m.diamond.position.y = 3.5 + Math.sin(elapsed * 3.1) * 0.28;
    const s = 1 + Math.sin(elapsed * 4) * 0.08;
    m.ring.scale.setScalar(s);
  }
}

// ---------- Main Loop (with FPS Counter & Throttled UI/Map Redraws) ----------
let lastTime = performance.now();
let elapsed = 0;
let fpsFrames = 0;
let fpsAccum = 0;
let hudAccum = 1;
let mapAccum = 1;

function tick(now) {
  const rawDt = (now - lastTime) / 1000;
  const dt = Math.min(0.05, Math.max(0.0001, rawDt));
  lastTime = now;
  elapsed += dt;

  // Live FPS Counter (updated twice per second)
  fpsFrames += 1;
  fpsAccum += rawDt;
  if (fpsAccum >= 0.5) {
    const fps = Math.round(fpsFrames / fpsAccum);
    ui.updateFps(
      fps,
      getEffectiveGraphicsQuality().toUpperCase(),
      renderer.info.render.calls,
      renderer.info.render.triangles
    );
    fpsFrames = 0;
    fpsAccum = 0;
  }

  if (mode === 'title') {
    const a = elapsed * 0.16;
    camera.position.set(Math.sin(a) * 68, 34, -18 + Math.cos(a) * 28);
    camera.lookAt(0, 12, -68);
    updateEnvironment(dt, elapsed);
  } else if (mode === 'playing') {
    const canMove = !dialogueOpen && !phoneOpen && !fullMapOpen;

    advanceClock(state, dt);
    if (tickTimer(state, dt)) {
      ui.showTimeoutModal(state.timer.label || 'Timer');
    }

    playerCtrl.update(dt, state, input, colliders, canMove, dialogueOpen);
    updateEnvironment(dt, elapsed);

    currentInteractable = canMove ? findNearestInteractable() : null;
    ui.updateInteractPrompt(currentInteractable ? currentInteractable.prompt : null);

    // Throttle DOM HUD writes (~10 Hz) and 2D minimap blits (~15 Hz) to eliminate jank
    hudAccum += rawDt;
    if (hudAccum >= 0.1) {
      ui.updateHUD(state, findNearestZoneName(), shouldShowTouchControls());
      hudAccum = 0;
    }
    mapAccum += rawDt;
    if (mapAccum >= 0.066 || fullMapOpen) {
      ui.renderMaps(state, state.player.yaw, fullMapOpen);
      mapAccum = 0;
    }
  } else {
    updateEnvironment(0, elapsed);
  }

  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

// Expose minimal read-only/helper hook for debugging & automated verification
window.__VI_GRADUATES__ = {
  getState: () => state,
  getMode: () => mode,
  getBuildingCount: () => BUILDINGS.length,
  skipToTitle: () => {
    mode = 'title';
    ui.showTitleScreen(hasSavedGame(), getSaveSummary());
  },
  teleport: (x, z) => {
    state.player.x = x;
    state.player.z = z;
    playerCtrl.snapToPlayer(state);
  },
  setPlayerAnim: (animName) => playerCtrl.setAnimationOverride(animName),
  getPlayerAnim: () => playerCtrl.getActiveAnimState(),
  getLoadedCharacters: () => ({
    player: playerCtrl.getLoadedCharIds(),
    npcs: (animated.npcs || []).map((n) => `${n.charId}:${n.getState()}`),
  }),
};

// Initial frame render (behind Tap to Start overlay)
playerCtrl.snapToPlayer(state);
requestAnimationFrame(tick);
