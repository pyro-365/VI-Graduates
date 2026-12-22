// VI Graduates — UI Controller (Intro videos, Title Menu, HUD, Minimap, Full Map, Dialogue, Phone, Pause, Timeout)
import { BUILDINGS, CAST, CHECKPOINTS, INTRO_VIDEOS, WORLD_BOUNDS } from './data.js';
import { MISSIONS, SCENE_VIDEOS, getMissionByIndex } from './story.js';
import { countUnreadMessages, formatClock, formatTimerSeconds } from './systems.js';

function getPortrait(speakerId) {
  const found = CAST.find((c) => c.id === speakerId);
  return found ? found.portrait : './assets/portraits/ajitha.png';
}

export function createUI(callbacks) {
  const el = {
    tapStart: document.getElementById('tap-start-screen'),
    btnTapStart: document.getElementById('btn-tap-start'),

    introScreen: document.getElementById('intro-screen'),
    introVideo: document.getElementById('intro-video'),
    introStep: document.getElementById('intro-step'),
    introTitle: document.getElementById('intro-title'),
    btnIntroSkip: document.getElementById('btn-intro-skip'),
    btnIntroMute: document.getElementById('btn-intro-mute'),

    titleScreen: document.getElementById('title-screen'),
    btnContinue: document.getElementById('btn-continue'),
    btnNewGame: document.getElementById('btn-new-game'),
    btnReplayIntro: document.getElementById('btn-replay-intro'),
    titleSaveInfo: document.getElementById('title-save-info'),

    hud: document.getElementById('hud'),
    clockDay: document.getElementById('clock-day'),
    clockTime: document.getElementById('clock-time'),
    zonePill: document.getElementById('zone-pill'),
    timerPill: document.getElementById('timer-pill'),
    timerLabel: document.getElementById('timer-label'),
    timerValue: document.getElementById('timer-value'),

    meterCgpaVal: document.getElementById('meter-cgpa-val'),
    meterCgpaBar: document.getElementById('meter-cgpa-bar'),
    meterFriendVal: document.getElementById('meter-friendship-val'),
    meterFriendBar: document.getElementById('meter-friendship-bar'),
    meterLoveVal: document.getElementById('meter-love-val'),
    meterLoveBar: document.getElementById('meter-love-bar'),
    meterEnergyVal: document.getElementById('meter-energy-val'),
    meterEnergyBar: document.getElementById('meter-energy-bar'),
    meterAttendVal: document.getElementById('meter-attendance-val'),
    meterAttendBar: document.getElementById('meter-attendance-bar'),
    hudCharBadge: document.getElementById('hud-char-badge'),

    missionCard: document.getElementById('mission-card'),
    missionTierBadge: document.getElementById('mission-tier-badge'),
    missionYearLabel: document.getElementById('mission-year-label'),
    missionTitle: document.getElementById('mission-title'),
    missionDesc: document.getElementById('mission-desc'),
    missionDist: document.getElementById('mission-dist'),
    missionBacklogBadge: document.getElementById('mission-backlog-badge'),

    minimapCard: document.getElementById('minimap-card'),
    minimapCanvas: document.getElementById('minimap-canvas'),
    fullMapModal: document.getElementById('fullmap-modal'),
    fullMapCanvas: document.getElementById('fullmap-canvas'),
    mapLegend: document.getElementById('map-legend'),
    btnCloseFullMap: document.getElementById('btn-close-fullmap'),

    btnPhone: document.getElementById('btn-phone'),
    phoneBadge: document.getElementById('phone-unread-badge'),
    btnPause: document.getElementById('btn-pause'),
    fpsCounter: document.getElementById('fps-counter'),
    interactPrompt: document.getElementById('interact-prompt'),
    interactLabel: document.getElementById('interact-label'),

    dialogueOverlay: document.getElementById('dialogue-overlay'),
    dialoguePortrait: document.getElementById('dialogue-portrait'),
    dialogueSpeaker: document.getElementById('dialogue-speaker'),
    dialogueRole: document.getElementById('dialogue-role'),
    dialogueText: document.getElementById('dialogue-text'),
    dialogueChoices: document.getElementById('dialogue-choices'),

    phoneModal: document.getElementById('phone-modal'),
    phoneClock: document.getElementById('phone-clock'),
    phoneBattery: document.getElementById('phone-battery'),
    phoneBody: document.getElementById('phone-body'),
    btnPhoneClose: document.getElementById('btn-phone-close'),
    phoneTabMessages: document.getElementById('phone-tab-messages'),
    phoneTabTasks: document.getElementById('phone-tab-tasks'),
    phoneTabStatus: document.getElementById('phone-tab-status'),

    pauseModal: document.getElementById('pause-modal'),
    btnResume: document.getElementById('btn-resume'),
    btnSaveGame: document.getElementById('btn-save-game'),
    btnLoadGame: document.getElementById('btn-load-game'),
    btnDemoTimer: document.getElementById('btn-demo-timer'),
    btnToggleGuidance: document.getElementById('btn-toggle-guidance'),
    btnToggleGraphics: document.getElementById('btn-toggle-graphics'),
    btnToggleTouch: document.getElementById('btn-toggle-touch'),
    btnJumpY1: document.getElementById('btn-jump-y1'),
    btnJumpY2: document.getElementById('btn-jump-y2'),
    btnJumpY3: document.getElementById('btn-jump-y3'),
    btnJumpY4: document.getElementById('btn-jump-y4'),
    btnQuitTitle: document.getElementById('btn-quit-title'),

    endingModal: document.getElementById('ending-modal'),
    endingCastRow: document.getElementById('ending-cast-row'),
    endingStatsGrid: document.getElementById('ending-stats-grid'),
    btnEndingReplayScene: document.getElementById('btn-ending-replay-scene'),
    btnEndingFreeRoam: document.getElementById('btn-ending-freeroam'),
    btnEndingNewGame: document.getElementById('btn-ending-newgame'),

    timeoutModal: document.getElementById('timeout-modal'),
    timeoutMsg: document.getElementById('timeout-msg'),
    btnTimeoutRetry: document.getElementById('btn-timeout-retry'),
    btnTimeoutDismiss: document.getElementById('btn-timeout-dismiss'),

    touchControls: document.getElementById('touch-controls'),
    toastContainer: document.getElementById('toast-container'),
  };

  let activePhoneTab = 'messages';
  let introIndex = 0;
  let videoMode = 'none'; // 'none' | 'intro' | 'scene'
  let sceneOnDone = null;
  let introMuted = false;
  let currentDialogueNode = null;

  // Build Legend for full campus map once
  for (const b of BUILDINGS) {
    const row = document.createElement('div');
    row.className = 'legend-item';
    const badge = document.createElement('span');
    badge.className = `legend-id ${b.detailed ? 'detailed' : ''}`;
    badge.textContent = String(b.id);
    const label = document.createElement('span');
    label.innerHTML = `<strong>${b.shortName}</strong> — <span style="color:#586778">${b.detailed ? 'Detailed exterior' : 'Box'} · (${b.x}, ${b.z})</span>`;
    row.append(badge, label);
    el.mapLegend.appendChild(row);
  }

  function showToast(text, variant = 'gold') {
    const t = document.createElement('div');
    t.className = `toast ${variant === 'teal' ? 'teal' : ''}`;
    t.textContent = text;
    el.toastContainer.appendChild(t);
    setTimeout(() => {
      t.style.opacity = '0';
      t.style.transition = 'opacity 0.25s ease';
      setTimeout(() => t.remove(), 260);
    }, 2600);
  }

  // ---------- Intro & Scene Cutscene Video Player ----------
  function finishVideoOverlay() {
    const finishedMode = videoMode;
    const cb = sceneOnDone;
    videoMode = 'none';
    sceneOnDone = null;
    el.introVideo.pause();
    el.introVideo.removeAttribute('src');
    el.introScreen.classList.add('hidden');
    if (finishedMode === 'intro') {
      callbacks.onIntroComplete();
    } else if (cb) {
      cb();
    }
  }

  function playIntroAt(index) {
    if (index >= INTRO_VIDEOS.length) {
      finishVideoOverlay();
      return;
    }
    introIndex = index;
    const item = INTRO_VIDEOS[index];
    el.introStep.textContent = `Intro ${index + 1} / ${INTRO_VIDEOS.length} · ${item.subtitle}`;
    el.introTitle.textContent = item.title;
    el.btnIntroSkip.textContent = 'Skip Intro';
    el.introVideo.src = item.src;
    el.introVideo.muted = introMuted;
    el.introVideo.currentTime = 0;

    const p = el.introVideo.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        introMuted = true;
        el.introVideo.muted = true;
        el.btnIntroMute.textContent = 'Unmute';
        el.introVideo.play().catch(() => finishVideoOverlay());
      });
    }
  }

  function startIntroSequence() {
    videoMode = 'intro';
    sceneOnDone = null;
    el.tapStart.classList.add('hidden');
    el.titleScreen.classList.add('hidden');
    el.introScreen.classList.remove('hidden');
    playIntroAt(0);
  }

  function playSceneVideo(sceneNum, onDone) {
    const info = SCENE_VIDEOS[sceneNum];
    if (!info) {
      if (onDone) onDone();
      return;
    }
    videoMode = 'scene';
    sceneOnDone = onDone || null;
    el.introStep.textContent = info.subtitle;
    el.introTitle.textContent = info.title;
    el.btnIntroSkip.textContent = 'Skip Scene';
    el.introScreen.classList.remove('hidden');
    el.introVideo.src = info.src;
    el.introVideo.muted = introMuted;
    el.introVideo.currentTime = 0;

    const p = el.introVideo.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        introMuted = true;
        el.introVideo.muted = true;
        el.btnIntroMute.textContent = 'Unmute';
        el.introVideo.play().catch(() => finishVideoOverlay());
      });
    }
  }

  el.introVideo.addEventListener('ended', () => {
    if (videoMode === 'intro') playIntroAt(introIndex + 1);
    else if (videoMode === 'scene') finishVideoOverlay();
  });

  el.introVideo.addEventListener('error', () => {
    if (videoMode === 'intro') {
      showToast('Intro video skipped (could not load).');
      playIntroAt(introIndex + 1);
    } else if (videoMode === 'scene') {
      showToast('Scene video skipped (could not load).');
      finishVideoOverlay();
    }
  });

  el.btnIntroSkip.addEventListener('click', () => {
    finishVideoOverlay();
  });

  el.btnIntroMute.addEventListener('click', () => {
    introMuted = !introMuted;
    el.introVideo.muted = introMuted;
    el.btnIntroMute.textContent = introMuted ? 'Unmute' : 'Mute';
  });

  // ---------- Event Wiring ----------
  el.btnTapStart.addEventListener('click', () => {
    startIntroSequence();
  });

  el.btnContinue.addEventListener('click', () => callbacks.onContinue());
  el.btnNewGame.addEventListener('click', () => callbacks.onNewGame());
  el.btnReplayIntro.addEventListener('click', () => startIntroSequence());

  el.minimapCard.addEventListener('click', () => callbacks.onToggleFullMap(true));
  el.btnCloseFullMap.addEventListener('click', () => callbacks.onToggleFullMap(false));
  el.fullMapModal.addEventListener('click', (e) => {
    if (e.target === el.fullMapModal) callbacks.onToggleFullMap(false);
  });

  el.btnPhone.addEventListener('click', () => callbacks.onTogglePhone());
  el.btnPhoneClose.addEventListener('click', () => callbacks.onTogglePhone(false));
  el.btnPause.addEventListener('click', () => callbacks.onTogglePause());
  el.interactPrompt.addEventListener('click', () => callbacks.onInteract());

  function setActivePhoneTab(tab) {
    activePhoneTab = tab;
    el.phoneTabMessages.classList.toggle('active', tab === 'messages');
    el.phoneTabTasks.classList.toggle('active', tab === 'tasks');
    el.phoneTabStatus.classList.toggle('active', tab === 'status');
    callbacks.onRenderPhone();
  }

  el.phoneTabMessages.addEventListener('click', () => setActivePhoneTab('messages'));
  el.phoneTabTasks.addEventListener('click', () => setActivePhoneTab('tasks'));
  el.phoneTabStatus.addEventListener('click', () => setActivePhoneTab('status'));

  el.btnResume.addEventListener('click', () => callbacks.onTogglePause(false));
  el.btnSaveGame.addEventListener('click', () => callbacks.onSave());
  el.btnLoadGame.addEventListener('click', () => callbacks.onLoad());
  el.btnDemoTimer.addEventListener('click', () => callbacks.onStartDemoTimer());
  el.btnToggleGuidance.addEventListener('click', () => callbacks.onToggleGuidance());
  el.btnToggleGraphics.addEventListener('click', () => callbacks.onToggleGraphics());
  el.btnToggleTouch.addEventListener('click', () => callbacks.onToggleTouch());
  el.btnJumpY1.addEventListener('click', () => callbacks.onJumpYear(1));
  el.btnJumpY2.addEventListener('click', () => callbacks.onJumpYear(2));
  el.btnJumpY3.addEventListener('click', () => callbacks.onJumpYear(3));
  el.btnJumpY4.addEventListener('click', () => callbacks.onJumpYear(4));
  el.btnQuitTitle.addEventListener('click', () => callbacks.onQuitToTitle());

  el.btnEndingReplayScene.addEventListener('click', () => playSceneVideo(11));
  el.btnEndingFreeRoam.addEventListener('click', () => {
    el.endingModal.classList.add('hidden');
  });
  el.btnEndingNewGame.addEventListener('click', () => {
    el.endingModal.classList.add('hidden');
    callbacks.onNewGame();
  });

  el.btnTimeoutRetry.addEventListener('click', () => callbacks.onRetryTimer());
  el.btnTimeoutDismiss.addEventListener('click', () => callbacks.onDismissTimer());

  // ---------- Title Screen ----------
  function showTitleScreen(hasSave, saveSummary = '') {
    el.tapStart.classList.add('hidden');
    el.introScreen.classList.add('hidden');
    el.hud.classList.add('hidden');
    el.dialogueOverlay.classList.add('hidden');
    el.phoneModal.classList.add('hidden');
    el.pauseModal.classList.add('hidden');
    el.fullMapModal.classList.add('hidden');
    el.timeoutModal.classList.add('hidden');
    el.endingModal.classList.add('hidden');
    el.touchControls.classList.add('hidden');
    el.titleScreen.classList.remove('hidden');

    el.btnContinue.disabled = !hasSave;
    el.btnContinue.textContent = hasSave ? 'Continue Game' : 'Continue (No Save Yet)';
    el.titleSaveInfo.textContent = hasSave
      ? `Saved game ready: ${saveSummary}`
      : 'No save found in localStorage. Start a new campus session.';
  }

  function enterGameHUD() {
    el.titleScreen.classList.add('hidden');
    el.hud.classList.remove('hidden');
  }

  // ---------- HUD Updates ----------
  function updateHUD(state, nearestZoneName, touchVisible) {
    const clk = formatClock(state.clock);
    el.clockDay.textContent = clk.dayLabel;
    el.clockTime.textContent = clk.timeLabel;
    el.phoneClock.textContent = clk.time24;
    el.phoneBattery.textContent = `${Math.round(state.meters.energy)}%`;
    el.zonePill.textContent = nearestZoneName || 'Campus Grounds';

    // Meters
    const m = state.meters;
    el.meterCgpaVal.textContent = m.cgpa.toFixed(1);
    el.meterCgpaBar.style.width = `${(m.cgpa / 10) * 100}%`;

    el.meterFriendVal.textContent = `${Math.round(m.friendship)}`;
    el.meterFriendBar.style.width = `${m.friendship}%`;

    el.meterLoveVal.textContent = `${Math.round(m.love)}`;
    el.meterLoveBar.style.width = `${m.love}%`;

    el.meterEnergyVal.textContent = `${Math.round(m.energy)}`;
    el.meterEnergyBar.style.width = `${m.energy}%`;

    el.meterAttendVal.textContent = `${Math.round(m.attendance)}%`;
    el.meterAttendBar.style.width = `${m.attendance}%`;

    // Playable Character + Year Badge
    const charLabel = state.story.playableChar === 'mathi' ? 'Mathi' : 'Prink';
    el.hudCharBadge.textContent = `Y${state.story.year} · ${charLabel}`;

    // Active Mission Card
    const activeMission = state.story.finished ? null : getMissionByIndex(state.story.missionIndex);
    if (activeMission) {
      el.missionCard.classList.remove('hidden');
      el.missionTierBadge.textContent = activeMission.tier;
      el.missionTierBadge.className = `mission-tier ${activeMission.tier.toLowerCase()}`;
      el.missionYearLabel.textContent = `Year ${activeMission.year} · ${charLabel}`;
      el.missionTitle.textContent = activeMission.title;
      el.missionDesc.textContent = activeMission.shortDesc;
      const dist = Math.round(Math.hypot(state.player.x - activeMission.x, state.player.z - activeMission.z));
      el.missionDist.textContent = `ID ${activeMission.buildingId} · ${dist}m`;
      const yrBacklog = state.story.backlog.filter((b) => b.year === activeMission.year).length;
      if (yrBacklog > 0) {
        el.missionBacklogBadge.classList.remove('hidden');
        el.missionBacklogBadge.textContent = `Backlog: ${yrBacklog}`;
      } else {
        el.missionBacklogBadge.classList.add('hidden');
      }
    } else {
      el.missionCard.classList.remove('hidden');
      el.missionTierBadge.textContent = 'DONE';
      el.missionTierBadge.className = 'mission-tier';
      el.missionYearLabel.textContent = 'Graduated!';
      el.missionTitle.textContent = 'Free Roam Campus';
      el.missionDesc.textContent = 'All 4 years complete. Explore freely or replay from Pause!';
      el.missionDist.textContent = '17 / 17 IDs';
      el.missionBacklogBadge.classList.add('hidden');
    }

    // Timer Pill
    if (state.timer.active) {
      el.timerPill.classList.remove('hidden');
      el.timerPill.classList.toggle('urgent', state.timer.remaining <= 5);
      el.timerLabel.textContent = state.timer.label || 'Timer';
      el.timerValue.textContent = formatTimerSeconds(state.timer.remaining);
    } else {
      el.timerPill.classList.add('hidden');
    }

    // Unread phone badge
    const unread = countUnreadMessages(state);
    if (unread > 0) {
      el.phoneBadge.classList.remove('hidden');
      el.phoneBadge.textContent = String(unread);
    } else {
      el.phoneBadge.classList.add('hidden');
    }

    // Touch controls visibility
    el.touchControls.classList.toggle('hidden', !touchVisible);
  }

  function updateInteractPrompt(promptText) {
    if (!promptText) {
      el.interactPrompt.classList.add('hidden');
      return;
    }
    el.interactLabel.textContent = promptText;
    el.interactPrompt.classList.remove('hidden');
  }

  // ---------- Dialogue ----------
  function showDialogue(node) {
    currentDialogueNode = node;
    if (!node) {
      el.dialogueOverlay.classList.add('hidden');
      return;
    }
    el.dialogueOverlay.classList.remove('hidden');
    el.dialoguePortrait.src = getPortrait(node.speakerId);
    el.dialogueSpeaker.textContent = node.speaker;
    el.dialogueRole.textContent = node.role || '';
    el.dialogueText.textContent = node.text;
    el.dialogueChoices.innerHTML = '';

    const choices = (node.choices || []).slice(0, 4);
    choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.className = 'dialogue-choice-btn';
      btn.innerHTML = `<span class="choice-num">${idx + 1}</span><span>${choice.label}</span>`;
      btn.addEventListener('click', () => callbacks.onDialogueChoice(node, choice));
      el.dialogueChoices.appendChild(btn);
    });
  }

  function chooseDialogueByNumber(num) {
    if (!currentDialogueNode || !currentDialogueNode.choices) return false;
    const choice = currentDialogueNode.choices[num - 1];
    if (!choice) return false;
    callbacks.onDialogueChoice(currentDialogueNode, choice);
    return true;
  }

  // ---------- Phone Drawer ----------
  function renderPhone(state) {
    el.phoneBody.innerHTML = '';
    if (activePhoneTab === 'messages') {
      for (const msg of state.messages) {
        const card = document.createElement('div');
        card.className = `msg-card ${msg.unread ? 'unread' : ''}`;
        const img = document.createElement('img');
        img.className = 'msg-avatar';
        img.src = getPortrait(msg.senderId);
        img.alt = msg.senderName;
        const content = document.createElement('div');
        content.className = 'msg-content';
        content.innerHTML = `
          <div class="msg-top">
            <span class="msg-sender">${msg.senderName}</span>
            <span class="msg-time">${msg.time}</span>
          </div>
          <div class="msg-text">${msg.text}</div>
        `;
        card.append(img, content);
        el.phoneBody.appendChild(card);
      }
      // Mark messages read once viewed
      state.messages.forEach((m) => { m.unread = false; });
    } else if (activePhoneTab === 'tasks') {
      const m = getMissionByIndex(state.story.missionIndex);
      const activeBox = document.createElement('div');
      activeBox.className = 'msg-card unread';
      activeBox.innerHTML = m && !state.story.finished
        ? `<div class="msg-content"><div class="msg-top"><span class="msg-sender">[${m.tier}] ${m.title}</span><span class="msg-time">Year ${m.year}</span></div><div class="msg-text">${m.shortDesc} (ID ${m.buildingId})</div></div>`
        : `<div class="msg-content"><div class="msg-top"><span class="msg-sender">Graduated!</span><span class="msg-time">Done</span></div><div class="msg-text">All 4 years completed! Free roam campus anytime.</div></div>`;
      el.phoneBody.appendChild(activeBox);

      const blHeader = document.createElement('div');
      blHeader.style.cssText = 'font-size:11px;font-weight:800;color:#c84b3a;margin-top:4px;';
      blHeader.textContent = `DELAYED BACKLOG (${state.story.backlog.length})`;
      el.phoneBody.appendChild(blHeader);

      if (state.story.backlog.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'msg-card';
        empty.innerHTML = '<div class="msg-text">No delayed work yet! Choosing "Work Now" keeps Year-End Finals clean.</div>';
        el.phoneBody.appendChild(empty);
      } else {
        for (const item of state.story.backlog) {
          const row = document.createElement('div');
          row.className = 'msg-card';
          row.style.borderColor = '#c84b3a';
          row.innerHTML = `<div class="msg-content"><div class="msg-top"><span class="msg-sender">Year ${item.year} Backlog</span><span class="msg-time">Delayed</span></div><div class="msg-text">${item.label}</div></div>`;
          el.phoneBody.appendChild(row);
        }
      }

      const histHeader = document.createElement('div');
      histHeader.style.cssText = 'font-size:11px;font-weight:800;color:#23436b;margin-top:4px;';
      histHeader.textContent = `COMPLETED (${state.story.completedMissions.length} / ${MISSIONS.length})`;
      el.phoneBody.appendChild(histHeader);
    } else {
      const clk = formatClock(state.clock);
      const stats = [
        ['Current Year', `Year ${state.story.year}`],
        ['Playing As', state.story.playableChar === 'mathi' ? 'Mathi (Day Scholar)' : 'Prink (Hosteller)'],
        ['Campus Time', `${clk.dayLabel} · ${clk.timeLabel}`],
        ['Work Now Choices', String(state.story.workNowCount)],
        ['Scroll / Delayed', String(state.story.scrollCount)],
        ['Scenes Watched', `${state.story.watchedScenes.length} / 11`],
        ['Last Save Point', state.checkpointId],
        ['Locations Visited', `${state.visitedBuildings.length} / 17`],
        ['CGPA', `${state.meters.cgpa.toFixed(1)} / 10.0`],
        ['Friendship', `${Math.round(state.meters.friendship)} / 100`],
        ['Love', `${Math.round(state.meters.love)} / 100`],
        ['Energy', `${Math.round(state.meters.energy)} / 100`],
        ['Attendance', `${Math.round(state.meters.attendance)}%`],
      ];
      for (const [k, v] of stats) {
        const row = document.createElement('div');
        row.className = 'msg-card';
        row.style.justifyContent = 'space-between';
        row.style.alignItems = 'center';
        row.innerHTML = `<span style="font-size:12px;font-weight:700;color:#586778">${k}</span><span style="font-size:12px;font-weight:800;color:#1b2838">${v}</span>`;
        el.phoneBody.appendChild(row);
      }
    }
  }

  function setPhoneOpen(open, state) {
    el.phoneModal.classList.toggle('hidden', !open);
    if (open) renderPhone(state);
  }

  function setPauseOpen(open, state, hasSave) {
    el.pauseModal.classList.toggle('hidden', !open);
    if (open && state) {
      el.btnLoadGame.disabled = !hasSave;
      el.btnToggleGuidance.textContent = `Objective Guidance: ${state.settings.guidanceEnabled ? 'ON' : 'OFF'}`;
      const gfxLabel = (state.settings.graphicsQuality || 'auto').toUpperCase();
      el.btnToggleGraphics.textContent = `Graphics: ${gfxLabel}`;
      const touchLabel = state.settings.touchControlsOverride.toUpperCase();
      el.btnToggleTouch.textContent = `Touch Controls: ${touchLabel}`;
    }
  }

  function setFullMapOpen(open) {
    el.fullMapModal.classList.toggle('hidden', !open);
  }

  function showTimeoutModal(label) {
    el.timeoutMsg.textContent = `"${label}" ran out of time. Timers never block story progress — retry anytime or dismiss and keep exploring.`;
    el.timeoutModal.classList.remove('hidden');
  }

  function hideTimeoutModal() {
    el.timeoutModal.classList.add('hidden');
  }

  function showEndingModal(state) {
    el.endingCastRow.innerHTML = '';
    for (const c of CAST) {
      const item = document.createElement('div');
      item.className = 'ending-cast-item';
      item.innerHTML = `<img src="${c.portrait}" alt="${c.name}"><span>${c.name}</span>`;
      el.endingCastRow.appendChild(item);
    }
    const cards = [
      ['Final CGPA', state.meters.cgpa.toFixed(1)],
      ['Friendship', `${Math.round(state.meters.friendship)}`],
      ['Love', `${Math.round(state.meters.love)}`],
      ['Attendance', `${Math.round(state.meters.attendance)}%`],
      ['Worked Now', `${state.story.workNowCount}`],
      ['Scrolled / Delayed', `${state.story.scrollCount}`],
    ];
    el.endingStatsGrid.innerHTML = cards
      .map(([k, v]) => `<div class="ending-stat"><div class="ending-stat-k">${k}</div><div class="ending-stat-v">${v}</div></div>`)
      .join('');
    el.endingModal.classList.remove('hidden');
  }

  // ---------- Minimap & Full Map Canvas Drawing (Google Maps-style 2D Vector Map) ----------
  function mapRoundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function getBuildingMapStyle(b) {
    if (b.id === 1 || b.id === 2) return { fill: '#f3e1d6', lip: '#d8b7a5', stroke: '#c9784e', text: '#6e3418' };
    if (b.id === 13 || b.id === 14) return { fill: '#f8e6d1', lip: '#dfc2a0', stroke: '#d48640', text: '#6e3f14' };
    if (b.id === 12) return { fill: '#e9e2f2', lip: '#cdc1dd', stroke: '#8873a8', text: '#42305e' };
    if (b.id === 15) return { fill: '#dde4f7', lip: '#bcc7e6', stroke: '#5a73b8', text: '#243a73' };
    if (b.id === 4 || b.id === 7) return { fill: '#d6e6f7', lip: '#b3cce8', stroke: '#3c77ba', text: '#174373' };
    return { fill: '#e1e8f0', lip: '#c4cfdc', stroke: '#6c85a3', text: '#283d54' };
  }

  // Orthogonal road-snapped route builder (player -> nearest road -> destination avenue -> target)
  function buildRoadRoutePoints(px, pz, tx, tz) {
    const roadXs = [-146, -65, 65, 146];
    const roadZs = [15, 108, 189];
    const nearest = (arr, v) => arr.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));

    const sx = nearest(roadXs, px);
    const sz = nearest(roadZs, pz);
    const ex = nearest(roadXs, tx);
    const ez = nearest(roadZs, tz);

    const distToPlayerRoadX = Math.abs(px - sx);
    const distToPlayerRoadZ = Math.abs(pz - sz);
    const distToTargetRoadX = Math.abs(tx - ex);
    const distToTargetRoadZ = Math.abs(tz - ez);

    const pts = [[px, pz]];
    // Short direct line when already close (< 48m)
    if (Math.hypot(tx - px, tz - pz) < 48) {
      pts.push([tx, tz]);
      return pts;
    }

    const pEntry = distToPlayerRoadX <= distToPlayerRoadZ ? [sx, pz] : [px, sz];
    const tExit = distToTargetRoadX <= distToTargetRoadZ ? [ex, tz] : [tx, ez];
    pts.push(pEntry);

    if (Math.abs(pEntry[0] - tExit[0]) > 4 && Math.abs(pEntry[1] - tExit[1]) > 4) {
      const midZ = Math.abs(pEntry[1] - 108) < Math.abs(pEntry[1] - 15) ? 108 : 15;
      if (Math.abs(pEntry[0] - tExit[0]) < 85 && Math.abs(pEntry[1] - tExit[1]) < 85) {
        pts.push([pEntry[0], tExit[1]]);
      } else {
        pts.push([pEntry[0], midZ]);
        pts.push([tExit[0], midZ]);
      }
    }
    pts.push(tExit);
    pts.push([tx, tz]);
    return pts;
  }

  // Offscreen cache for the static 2D Google Maps base (baked once, blitted fast each update!)
  const mapBaseCache = { mini: null, full: null };

  function buildStaticMapBase(w, h, fullMode) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');

    // 1. Clean Google Maps light land background
    ctx.fillStyle = '#ecefe9';
    ctx.fillRect(0, 0, w, h);

    const spanX = WORLD_BOUNDS.maxX - WORLD_BOUNDS.minX + 22;
    const spanZ = WORLD_BOUNDS.maxZ - WORLD_BOUNDS.minZ + 30;
    const scale = Math.min(w / spanX, h / spanZ);
    const padX = (w - spanX * scale) / 2;
    const padY = (h - spanZ * scale) / 2;

    const toPx = (x, z) => ({
      px: padX + (x - WORLD_BOUNDS.minX + 11) * scale,
      py: h - (padY + (z - WORLD_BOUNDS.minZ + 18) * scale),
    });

    // 2. Campus compound surface + thin wall border
    const cb1 = toPx(WORLD_BOUNDS.minX, WORLD_BOUNDS.maxZ);
    const cb2 = toPx(WORLD_BOUNDS.maxX, WORLD_BOUNDS.minZ + 16);
    ctx.fillStyle = '#f4f6f2';
    mapRoundRect(ctx, cb1.px, cb1.py, cb2.px - cb1.px, cb2.py - cb1.py, fullMode ? 12 : 6);
    ctx.fill();
    ctx.strokeStyle = '#cfd7cc';
    ctx.lineWidth = fullMode ? 2 : 1.2;
    ctx.stroke();

    // 3. Green Park / Lawn Zones
    const lawns = [
      [-136, 174, 62, 148],
      [-48, 97, 96, 70],
      [-48, 176, 96, 56],
      [82, 180, 56, 152],
      [-152, 224, 290, 28],
    ];
    ctx.fillStyle = '#c8e6c2';
    for (const [lx, lz, lw, ld] of lawns) {
      const p = toPx(lx, lz);
      mapRoundRect(ctx, p.px, p.py, lw * scale, ld * scale, fullMode ? 8 : 4);
      ctx.fill();
    }

    // 4. Exterior Arterial Road outside Main Gate
    const extL = toPx(WORLD_BOUNDS.minX - 10, -10);
    const extR = toPx(WORLD_BOUNDS.maxX + 10, -10);
    ctx.lineCap = 'butt';
    ctx.strokeStyle = '#d4b872';
    ctx.lineWidth = Math.max(8, 15 * scale);
    ctx.beginPath();
    ctx.moveTo(extL.px, extL.py);
    ctx.lineTo(extR.px, extR.py);
    ctx.stroke();
    ctx.strokeStyle = '#fce8a6';
    ctx.lineWidth = Math.max(6, 12 * scale);
    ctx.stroke();
    ctx.strokeStyle = '#e6c86e';
    ctx.lineWidth = 1;
    ctx.setLineDash([fullMode ? 8 : 4, fullMode ? 8 : 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // 5. Internal Campus Roads (seamless two-pass vector roads)
    const roadSegments = [
      [-146, 15, 146, 15, 10],
      [-65, 15, -65, 189, 10],
      [65, 15, 65, 189, 10],
      [-65, 108, 65, 108, 8],
      [-146, 189, 146, 189, 8.5],
      [-146, 15, -146, 189, 9],
      [146, 15, 146, 189, 9],
      [0, -10, 0, 15, 9],
    ];
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const [x1, z1, x2, z2, rw] of roadSegments) {
      const a = toPx(x1, z1);
      const b = toPx(x2, z2);
      ctx.strokeStyle = '#c8d0da';
      ctx.lineWidth = rw * scale + (fullMode ? 3.5 : 2.2);
      ctx.beginPath();
      ctx.moveTo(a.px, a.py);
      ctx.lineTo(b.px, b.py);
      ctx.stroke();
    }
    for (const [x1, z1, x2, z2, rw] of roadSegments) {
      const a = toPx(x1, z1);
      const b = toPx(x2, z2);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = rw * scale;
      ctx.beginPath();
      ctx.moveTo(a.px, a.py);
      ctx.lineTo(b.px, b.py);
      ctx.stroke();
    }

    // Pedestrian Central Promenade & Plaza
    const plazaP = toPx(-23, 55);
    ctx.fillStyle = '#ece6da';
    mapRoundRect(ctx, plazaP.px, plazaP.py, 46 * scale, 28 * scale, fullMode ? 6 : 3);
    ctx.fill();
    ctx.strokeStyle = '#d8d0c2';
    ctx.lineWidth = 1;
    ctx.stroke();

    const walkSegs = [
      [0, 15, 0, 56],
      [0, 84, 0, 134],
      [115, 15, 115, 8],
    ];
    ctx.strokeStyle = '#f2ede4';
    ctx.lineWidth = Math.max(3, 5.5 * scale);
    for (const [x1, z1, x2, z2] of walkSegs) {
      const a = toPx(x1, z1);
      const b = toPx(x2, z2);
      ctx.beginPath();
      ctx.moveTo(a.px, a.py);
      ctx.lineTo(b.px, b.py);
      ctx.stroke();
    }

    // Circular Fountain
    const ftn = toPx(0, 40);
    ctx.beginPath();
    ctx.arc(ftn.px, ftn.py, Math.max(3, 7.6 * scale), 0, Math.PI * 2);
    ctx.fillStyle = '#9fd3f5';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = fullMode ? 2 : 1;
    ctx.stroke();
    if (fullMode) {
      ctx.beginPath();
      ctx.arc(ftn.px, ftn.py, 3.2 * scale, 0, Math.PI * 2);
      ctx.fillStyle = '#6fb8eb';
      ctx.fill();
    }

    // 6. All 17 Locations
    for (const b of BUILDINGS) {
      const p = toPx(b.x - b.w / 2, b.z + b.d / 2);
      const bw = b.w * scale;
      const bd = b.d * scale;

      if (b.isGround) {
        mapRoundRect(ctx, p.px - 2, p.py - 2, bw + 4, bd + 4, fullMode ? 12 : 6);
        ctx.fillStyle = '#e7b19b';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = fullMode ? 1.5 : 0.8;
        ctx.stroke();

        const pad = fullMode ? 6 : 3;
        mapRoundRect(ctx, p.px + pad, p.py + pad, bw - pad * 2, bd - pad * 2, fullMode ? 6 : 3);
        ctx.fillStyle = '#8ecf82';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = fullMode ? 1.2 : 0.7;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(p.px + bw / 2, p.py + pad);
        ctx.lineTo(p.px + bw / 2, p.py + bd - pad);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(p.px + bw / 2, p.py + bd / 2, Math.max(2, 5 * scale), 0, Math.PI * 2);
        ctx.stroke();
      } else if (b.isParking) {
        mapRoundRect(ctx, p.px, p.py, bw, bd, fullMode ? 6 : 3);
        ctx.fillStyle = '#dde1e7';
        ctx.fill();
        ctx.strokeStyle = '#b9c1cc';
        ctx.lineWidth = 1;
        ctx.stroke();

        for (let i = 0; i < 5; i++) {
          const busX = p.px + bw * (0.14 + i * 0.165);
          const busW = Math.max(2.5, 4.2 * scale);
          const busH = Math.max(4, 11 * scale);
          ctx.fillStyle = '#f2be35';
          ctx.strokeStyle = '#b88a12';
          ctx.lineWidth = 0.7;
          ctx.fillRect(busX, p.py + (bd - busH) / 2, busW, busH);
          ctx.strokeRect(busX, p.py + (bd - busH) / 2, busW, busH);
        }
      } else {
        const st = getBuildingMapStyle(b);
        const lip = fullMode ? 4 : 2;
        const rad = fullMode ? 4 : 2;

        ctx.fillStyle = 'rgba(34, 48, 66, 0.14)';
        mapRoundRect(ctx, p.px + (fullMode ? 2 : 1), p.py + lip + (fullMode ? 2 : 1), bw, bd, rad);
        ctx.fill();

        ctx.fillStyle = st.lip;
        mapRoundRect(ctx, p.px, p.py + lip, bw, bd, rad);
        ctx.fill();

        ctx.fillStyle = st.fill;
        ctx.strokeStyle = st.stroke;
        ctx.lineWidth = fullMode ? 1.4 : 0.9;
        mapRoundRect(ctx, p.px, p.py, bw, bd, rad);
        ctx.fill();
        ctx.stroke();
      }

      const cx = p.px + bw / 2;
      const cy = p.py + bd / 2;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (b.isGround || b.isParking) {
        ctx.font = `800 ${fullMode ? 12 : 8.5}px system-ui, sans-serif`;
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(255,255,255,0.9)';
        const lbl = fullMode ? `${b.id} · ${b.shortName}` : String(b.id);
        ctx.strokeText(lbl, cx, cy);
        ctx.fillStyle = b.isGround ? '#1f5e24' : '#6e500a';
        ctx.fillText(lbl, cx, cy);
      } else {
        const st = getBuildingMapStyle(b);
        ctx.fillStyle = st.text;
        if (fullMode && bw > 34) {
          ctx.font = '800 10.5px system-ui, sans-serif';
          ctx.fillText(String(b.id), cx, cy - 6);
          ctx.font = '700 9.5px system-ui, sans-serif';
          ctx.fillText(b.shortName, cx, cy + 7);
        } else {
          ctx.font = `800 ${fullMode ? 11.5 : 8.5}px system-ui, sans-serif`;
          ctx.fillText(String(b.id), cx, cy);
        }
      }
    }

    // 7. Street Name Labels (Full Map mode)
    if (fullMode) {
      const labels = [
        { text: 'South Campus Rd', x: -30, z: 15, rot: 0 },
        { text: 'North Campus Rd', x: -8, z: 189, rot: 0 },
        { text: 'Mid Cross Rd', x: -34, z: 108, rot: 0 },
        { text: 'West Ave', x: -65, z: 148, rot: -Math.PI / 2 },
        { text: 'East Ave', x: 65, z: 148, rot: Math.PI / 2 },
      ];
      ctx.font = '700 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const s of labels) {
        const sp = toPx(s.x, s.z);
        ctx.save();
        ctx.translate(sp.px, sp.py);
        ctx.rotate(s.rot);
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#ffffff';
        ctx.strokeText(s.text, 0, 0);
        ctx.fillStyle = '#5f6368';
        ctx.fillText(s.text, 0, 0);
        ctx.restore();
      }
    }

    // 8. Save Checkpoints (static teal dots)
    for (const cp of CHECKPOINTS) {
      const p = toPx(cp.x, cp.z);
      ctx.beginPath();
      ctx.arc(p.px, p.py, fullMode ? 5.5 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#138a7e';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = fullMode ? 2 : 1.2;
      ctx.stroke();
    }

    // 9. Static circular Compass Badge (no expensive shadowBlur)
    const compR = fullMode ? 18 : 12;
    const compX = w - compR - 8;
    const compY = compR + 8;
    ctx.beginPath();
    ctx.arc(compX, compY, compR + 1.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(compX, compY, compR, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#dadce0';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#ea4335';
    ctx.beginPath();
    ctx.moveTo(compX, compY - compR * 0.62);
    ctx.lineTo(compX + compR * 0.24, compY);
    ctx.lineTo(compX - compR * 0.24, compY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#9aa0a6';
    ctx.beginPath();
    ctx.moveTo(compX, compY + compR * 0.62);
    ctx.lineTo(compX + compR * 0.24, compY);
    ctx.lineTo(compX - compR * 0.24, compY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#202124';
    ctx.font = `900 ${fullMode ? 9 : 7}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', compX, compY - compR * 0.34);

    // 10. Scale bar (Full Map mode)
    if (fullMode) {
      const barPx = 50 * scale;
      const bx = 14;
      const by = h - 14;
      ctx.strokeStyle = '#3c4043';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx, by - 4);
      ctx.lineTo(bx, by);
      ctx.lineTo(bx + barPx, by);
      ctx.lineTo(bx + barPx, by - 4);
      ctx.stroke();
      ctx.font = '700 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = '#3c4043';
      ctx.fillText('50 m', bx + barPx / 2, by - 3);
    }

    return { canvas: c, toPx };
  }

  function drawCampusMap(canvas, state, playerCamYaw, fullMode = false) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const key = fullMode ? 'full' : 'mini';
    if (!mapBaseCache[key] || mapBaseCache[key].canvas.width !== w || mapBaseCache[key].canvas.height !== h) {
      mapBaseCache[key] = buildStaticMapBase(w, h, fullMode);
    }
    const base = mapBaseCache[key];
    const toPx = base.toPx;

    // Fast blit of cached static base (replaces 100+ vector draws per frame!)
    ctx.drawImage(base.canvas, 0, 0);

    // Dynamic Google Maps Blue Navigation Route & Red Teardrop Pin
    const now = performance.now();
    const pulse = 1 + Math.sin(now * 0.006) * 0.14;
    for (const m of state.markers) {
      if (!m.active) continue;
      const p = toPx(m.x, m.z);

      if (state.settings.guidanceEnabled) {
        const routePts = buildRoadRoutePoints(state.player.x, state.player.z, m.x, m.z).map(([rx, rz]) => toPx(rx, rz));
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(255,255,255,0.92)';
        ctx.lineWidth = fullMode ? 7.5 : 4.6;
        ctx.beginPath();
        routePts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.px, pt.py) : ctx.lineTo(pt.px, pt.py)));
        ctx.stroke();

        ctx.strokeStyle = '#1a73e8';
        ctx.lineWidth = fullMode ? 4.5 : 2.8;
        ctx.beginPath();
        routePts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.px, pt.py) : ctx.lineTo(pt.px, pt.py)));
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255,255,255,0.68)';
        ctx.lineWidth = fullMode ? 1.8 : 1.2;
        ctx.setLineDash([4, 10]);
        ctx.lineDashOffset = -(now * 0.025) % 14;
        ctx.stroke();
        ctx.restore();
      }

      // Pulsing halo
      ctx.beginPath();
      ctx.arc(p.px, p.py, (fullMode ? 12 : 7) * pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(234, 67, 53, 0.22)';
      ctx.fill();

      // Teardrop red pin
      const ps = fullMode ? 1.0 : 0.68;
      ctx.save();
      ctx.translate(p.px, p.py);
      ctx.scale(ps, ps);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-11, -10, -11, -24, 0, -24);
      ctx.bezierCurveTo(11, -24, 11, -10, 0, 0);
      ctx.closePath();
      ctx.fillStyle = '#ea4335';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -15, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.restore();

      if (fullMode) {
        const pillText = m.title || m.label;
        ctx.font = '800 10.5px system-ui, sans-serif';
        const tw = ctx.measureText(pillText).width + 12;
        const px = p.px - tw / 2;
        const py = p.py - 46;
        mapRoundRect(ctx, px, py, tw, 18, 9);
        ctx.fillStyle = 'rgba(255,255,255,0.96)';
        ctx.fill();
        ctx.strokeStyle = '#dadce0';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = '#202124';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pillText, p.px, py + 9.5);
      }
    }

    // Dynamic Google Maps Blue Player Puck + Heading Cone (no expensive shadowBlur or gradient!)
    const pl = toPx(state.player.x, state.player.z);
    ctx.save();
    ctx.translate(pl.px, pl.py);
    ctx.rotate(playerCamYaw);

    const coneLen = fullMode ? 32 : 21;
    ctx.fillStyle = 'rgba(26, 115, 232, 0.24)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, coneLen, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55);
    ctx.closePath();
    ctx.fill();

    // Soft ring shadow (replaces slow CPU shadowBlur)
    ctx.beginPath();
    ctx.arc(0, 0, fullMode ? 10.5 : 7.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(26, 115, 232, 0.22)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, fullMode ? 8 : 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#1a73e8';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = fullMode ? 3 : 2;
    ctx.stroke();
    ctx.restore();
  }

  function updateFps(fps, qualityLabel, drawCalls = 0, tris = 0) {
    if (!el.fpsCounter) return;
    el.fpsCounter.textContent = `${fps} FPS · ${qualityLabel}`;
    el.fpsCounter.classList.toggle('bad', fps < 25);
    el.fpsCounter.classList.toggle('warn', fps >= 25 && fps < 45);
    el.fpsCounter.title = `${fps} FPS | ${qualityLabel} | Draw calls: ${drawCalls} | Tris: ${Math.round(tris / 1000)}k`;
  }

  function renderMaps(state, playerYaw, fullMapVisible) {
    drawCampusMap(el.minimapCanvas, state, playerYaw, false);
    if (fullMapVisible) {
      drawCampusMap(el.fullMapCanvas, state, playerYaw, true);
    }
  }

  return {
    showTitleScreen,
    enterGameHUD,
    updateHUD,
    updateInteractPrompt,
    showDialogue,
    chooseDialogueByNumber,
    renderPhone,
    setPhoneOpen,
    setPauseOpen,
    setFullMapOpen,
    showTimeoutModal,
    hideTimeoutModal,
    showEndingModal,
    playSceneVideo,
    renderMaps,
    updateFps,
    showToast,
  };
}
