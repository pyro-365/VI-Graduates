// VI Graduates — Third-Person Player Controller with Rigged CC0 GLB Models & AnimationMixer
import * as THREE from '../vendor/three/three.module.min.js';
import { WORLD_BOUNDS } from './data.js';
import { CROSSFADE_SECONDS, loadRiggedCharacter } from './characters.js';

const PLAYER_RADIUS = 0.65;

// Foot-slide-matched speeds calibrated to ./assets/models/AnimationLibrary.glb clips:
// Walk_Loop = 1.333s, Sprint_Loop = 0.667s.
const WALK_SPEED = 3.8;        // m/s brisk college walk
const SPRINT_SPEED = 8.4;      // m/s athletic run
const WALK_CYCLE_DURATION = 1.333;
const RUN_CYCLE_DURATION = 0.667;
const WALK_STRIDE_DIST = 2.65; // metres covered per full 2-step Walk_Loop cycle
const RUN_STRIDE_DIST = 3.95;  // metres covered per full 2-step Sprint_Loop cycle
const RUN_BLEND_SPEED = 5.2;   // m/s threshold between walk and run clips

// Smooth locomotion feel
const ACCEL_RATE = 10.5;
const DECEL_RATE = 13.5;
const TURN_RATE = 11.5;

// Smooth follow camera tuning
const DEFAULT_CAM_DIST = 11.5;
const DEFAULT_CAM_PITCH = 0.30;
const MIN_CAM_DIST = 2.6;
const MAX_CAM_DIST = 22.0;
const MIN_EXPLORE_DIST = 6.0;
const CAM_WALL_PADDING = 0.75;
const CAM_ORBIT_SMOOTH = 13.0;
const CAM_ZOOM_SMOOTH = 6.5;
const CAM_CONVO_DIST = 5.8;
const CAM_CONVO_PITCH = 0.21;
const CAM_LOOK_HEIGHT = 1.7;
const CAM_CONVO_LOOK_HEIGHT = 1.48;
const CAM_CONVO_SMOOTH = 3.8; // gentle zoom-in/out during conversations

export function createPlayerController(scene, camera) {
  // Stylized low-poly student avatar (Prink: navy plaid shirt, dark pants, backpack, sneakers)
  const group = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: '#c68a62', roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: '#334e85', roughness: 0.8 });
  const pantMat = new THREE.MeshStandardMaterial({ color: '#2b2d34', roughness: 0.88 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#ece9e1', roughness: 0.7 });
  const packMat = new THREE.MeshStandardMaterial({ color: '#61666e', roughness: 0.85 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#1b1a1f', roughness: 0.85 });

  // Ground shadow blob
  const shadowBlob = new THREE.Mesh(
    new THREE.CircleGeometry(0.7, 16),
    new THREE.MeshBasicMaterial({ color: '#1e2b1d', transparent: true, opacity: 0.28 })
  );
  shadowBlob.rotation.x = -Math.PI / 2;
  shadowBlob.position.y = 0.08;
  group.add(shadowBlob);

  // Legs (pivoted at hip)
  const leftLeg = new THREE.Group();
  leftLeg.position.set(-0.2, 0.86, 0);
  const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.82, 0.3), pantMat);
  lLegMesh.position.y = -0.38;
  lLegMesh.castShadow = true;
  leftLeg.add(lLegMesh);
  const lShoe = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.42), shoeMat);
  lShoe.position.set(0, -0.78, 0.07);
  leftLeg.add(lShoe);
  group.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0.2, 0.86, 0);
  const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.82, 0.3), pantMat);
  rLegMesh.position.y = -0.38;
  rLegMesh.castShadow = true;
  rightLeg.add(rLegMesh);
  const rShoe = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.42), shoeMat);
  rShoe.position.set(0, -0.78, 0.07);
  rightLeg.add(rShoe);
  group.add(rightLeg);

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.92, 0.42), shirtMat);
  torso.position.y = 1.32;
  torso.castShadow = true;
  group.add(torso);

  // Backpack / dupatta accessory
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.28), packMat);
  pack.position.set(0, 1.34, 0.33);
  pack.castShadow = true;
  group.add(pack);

  // Mathi-only extras (teal kurta skirt & cream dupatta & braid)
  const kurtaMat = new THREE.MeshStandardMaterial({ color: '#1e7382', roughness: 0.85 });
  const dupattaMat = new THREE.MeshStandardMaterial({ color: '#f5efe6', roughness: 0.9 });
  const mathiSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.48, 0.62, 10), kurtaMat);
  mathiSkirt.position.y = 0.72;
  mathiSkirt.castShadow = true;
  group.add(mathiSkirt);

  const mathiDupatta = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.2, 0.46), dupattaMat);
  mathiDupatta.position.set(0, 1.66, 0.04);
  group.add(mathiDupatta);

  const mathiBraid = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.72, 8), hairMat);
  mathiBraid.position.set(0, 1.72, 0.36);
  mathiBraid.rotation.x = -0.22;
  group.add(mathiBraid);

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.5, 1.68, 0);
  const lArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.22), shirtMat);
  lArmMesh.position.y = -0.32;
  lArmMesh.castShadow = true;
  leftArm.add(lArmMesh);
  const lHand = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), skinMat);
  lHand.position.y = -0.68;
  leftArm.add(lHand);
  group.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.5, 1.68, 0);
  const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.72, 0.22), shirtMat);
  rArmMesh.position.y = -0.32;
  rArmMesh.castShadow = true;
  rightArm.add(rArmMesh);
  const rHand = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), skinMat);
  rHand.position.y = -0.68;
  rightArm.add(rHand);
  group.add(rightArm);

  // Head + Hair
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 14), skinMat);
  head.position.y = 2.1;
  head.castShadow = true;
  group.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.345, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.set(0, 2.16, -0.02);
  group.add(hair);

  // Subtle facing eyes indicator on -Z (front)
  const faceDir = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.08), new THREE.MeshStandardMaterial({ color: '#1b1a1f' }));
  faceDir.position.set(-0.1, 2.12, -0.29);
  group.add(faceDir);
  const faceDir2 = faceDir.clone();
  faceDir2.position.x = 0.1;
  group.add(faceDir2);

  let activeCharId = 'mathi';
  const glbChars = {}; // { mathi: RiggedChar, prink: RiggedChar }
  let overrideAnimState = null; // optional manual anim preview ('sit' | 'talk' | etc.)
  const placeholderMeshes = [leftLeg, rightLeg, torso, pack, leftArm, rightArm, head, hair, faceDir, faceDir2, mathiSkirt, mathiDupatta, mathiBraid];

  function hidePlaceholders() {
    for (const m of placeholderMeshes) m.visible = false;
  }

  function applyActiveGlbVisibility() {
    const hasActive = Boolean(glbChars[activeCharId]);
    if (hasActive) hidePlaceholders();
    for (const [id, ch] of Object.entries(glbChars)) {
      ch.group.visible = id === activeCharId;
    }
  }

  // Load both playable rigged CC0 characters (Mathi & Prink) asynchronously using relative paths.
  // Until loaded, the minimal fallback keeps the player visible on frame 0 without blocking render.
  Promise.all(['mathi', 'prink'].map((id) =>
    loadRiggedCharacter(id, 'idle')
      .then((ch) => {
        glbChars[id] = ch;
        ch.group.visible = id === activeCharId;
        group.add(ch.group);
        if (id === activeCharId) hidePlaceholders();
      })
      .catch((err) => {
        console.warn(`[VI Graduates] Could not load GLB for ${id}; keeping fallback.`, err);
      })
  ));

  function setCharacter(charId) {
    activeCharId = charId === 'mathi' ? 'mathi' : 'prink';
    if (!glbChars[activeCharId]) {
      if (activeCharId === 'mathi') {
        shirtMat.color.set('#1e7382');
        pantMat.color.set('#1a5c68');
        packMat.color.set('#222429');
        mathiSkirt.visible = true;
        mathiDupatta.visible = true;
        mathiBraid.visible = true;
      } else {
        shirtMat.color.set('#334e85');
        pantMat.color.set('#2b2d34');
        packMat.color.set('#61666e');
        mathiSkirt.visible = false;
        mathiDupatta.visible = false;
        mathiBraid.visible = false;
      }
    }
    applyActiveGlbVisibility();
  }
  setCharacter('mathi');

  function setAnimationOverride(animName) {
    overrideAnimState = animName || null;
  }

  scene.add(group);

  // Follow camera state (yaw=0 faces NORTH = -Z in Three.js, so West is LEFT and East is RIGHT)
  const camState = {
    yaw: 0,
    pitch: DEFAULT_CAM_PITCH,
    distance: DEFAULT_CAM_DIST,
    targetYaw: 0,
    targetPitch: DEFAULT_CAM_PITCH,
    targetDistance: DEFAULT_CAM_DIST,
    activeDistance: DEFAULT_CAM_DIST,
    currentLookY: CAM_LOOK_HEIGHT,
    currentPos: new THREE.Vector3(0, 6.2, 2),
    currentLook: new THREE.Vector3(0, CAM_LOOK_HEIGHT, -12),
  };

  // Smooth horizontal locomotion state (documented coordinates: x East+, z North+)
  let velX = 0;
  let velZ = 0;
  let actualSpeed = 0;
  let walkPhase = 0;

  // Determine whether a collider should block the follow camera (skip low waist-height props)
  function isCameraOccluder(c) {
    if (c.label === 'Bench' || c.label === 'Fountain') return false;
    return true;
  }

  // Approximate occluder height (keeps buses/cabins/walls realistic while blocking full buildings)
  function getOccluderHeight(c) {
    if (c.label === 'College Bus') return 4.2;
    if (c.label === 'Security Cabin') return 4.8;
    if (c.label === 'Gate Pillar') return 10.0;
    return 24.0;
  }

  // Fast slab ray-AABB intersection in Three.js world space.
  // Returns smallest t in [0, 1] where segment P0 -> P1 hits an occluder box, or 1 if unobstructed.
  function findCameraClearFraction(p0x, p0y, p0z, p1x, p1y, p1z, colliders) {
    const dx = p1x - p0x;
    const dy = p1y - p0y;
    const dz = p1z - p0z;
    let bestT = 1.0;

    for (const c of colliders) {
      if (!isCameraOccluder(c)) continue;
      const minX = c.minX - CAM_WALL_PADDING;
      const maxX = c.maxX + CAM_WALL_PADDING;
      const minY = -0.5;
      const maxY = getOccluderHeight(c) + 0.5;
      const minZ = c.minZ - CAM_WALL_PADDING;
      const maxZ = c.maxZ + CAM_WALL_PADDING;

      let tMin = 0.0;
      let tMax = bestT;

      // X slab
      if (Math.abs(dx) < 1e-6) {
        if (p0x < minX || p0x > maxX) continue;
      } else {
        const inv = 1 / dx;
        let t1 = (minX - p0x) * inv;
        let t2 = (maxX - p0x) * inv;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        if (t1 > tMin) tMin = t1;
        if (t2 < tMax) tMax = t2;
        if (tMin > tMax) continue;
      }

      // Y slab
      if (Math.abs(dy) < 1e-6) {
        if (p0y < minY || p0y > maxY) continue;
      } else {
        const inv = 1 / dy;
        let t1 = (minY - p0y) * inv;
        let t2 = (maxY - p0y) * inv;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        if (t1 > tMin) tMin = t1;
        if (t2 < tMax) tMax = t2;
        if (tMin > tMax) continue;
      }

      // Z slab
      if (Math.abs(dz) < 1e-6) {
        if (p0z < minZ || p0z > maxZ) continue;
      } else {
        const inv = 1 / dz;
        let t1 = (minZ - p0z) * inv;
        let t2 = (maxZ - p0z) * inv;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        if (t1 > tMin) tMin = t1;
        if (t2 < tMax) tMax = t2;
        if (tMin > tMax) continue;
      }

      if (tMin >= 0 && tMin < bestT) {
        bestT = tMin;
      }
    }

    return bestT;
  }

  // Resolves collisions in documented coordinates (x East+, z North+), colliders stored in Three.js space (tz = -z).
  function resolveCollisions(x, docZ, colliders) {
    let rx = Math.max(WORLD_BOUNDS.minX + 1.4, Math.min(WORLD_BOUNDS.maxX - 1.4, x));
    let rz = -Math.max(WORLD_BOUNDS.minZ + 2.0, Math.min(WORLD_BOUNDS.maxZ - 1.4, docZ));

    for (const c of colliders) {
      const nearestX = Math.max(c.minX, Math.min(rx, c.maxX));
      const nearestZ = Math.max(c.minZ, Math.min(rz, c.maxZ));
      const dx = rx - nearestX;
      const dz = rz - nearestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < PLAYER_RADIUS * PLAYER_RADIUS) {
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const push = PLAYER_RADIUS - dist;
          rx += (dx / dist) * push;
          rz += (dz / dist) * push;
        } else {
          const penLeft = Math.abs(rx - c.minX);
          const penRight = Math.abs(c.maxX - rx);
          const penSouth = Math.abs(rz - c.minZ);
          const penNorth = Math.abs(c.maxZ - rz);
          const m = Math.min(penLeft, penRight, penSouth, penNorth);
          if (m === penLeft) rx = c.minX - PLAYER_RADIUS;
          else if (m === penRight) rx = c.maxX + PLAYER_RADIUS;
          else if (m === penSouth) rz = c.minZ - PLAYER_RADIUS;
          else rz = c.maxZ + PLAYER_RADIUS;
        }
      }
    }
    return { x: rx, z: -rz };
  }

  function update(dt, state, input, colliders, allowMove, isTalking = false) {
    // 1) Smooth keyboard camera rotation (Q turns left, R turns right)
    if (allowMove) {
      if (input.camLeft) camState.targetYaw -= dt * 2.1;
      if (input.camRight) camState.targetYaw += dt * 2.1;
    }

    // Smooth camera orbit angles
    const orbitLerp = 1 - Math.exp(-CAM_ORBIT_SMOOTH * dt);
    camState.yaw += (camState.targetYaw - camState.yaw) * orbitLerp;
    const goalPitch = isTalking ? CAM_CONVO_PITCH : camState.targetPitch;
    const pitchLerp = 1 - Math.exp(-(isTalking ? CAM_CONVO_SMOOTH : CAM_ORBIT_SMOOTH) * dt);
    camState.pitch += (goalPitch - camState.pitch) * pitchLerp;

    // 2) Smooth acceleration, deceleration & turning
    let desiredVx = 0;
    let desiredVz = 0;
    let hasInput = false;

    if (allowMove) {
      const forwardInput = (input.forward ? 1 : 0) - (input.backward ? 1 : 0) - input.joyY;
      const rightInput = (input.right ? 1 : 0) - (input.left ? 1 : 0) + input.joyX;

      const mag = Math.hypot(forwardInput, rightInput);
      if (mag > 0.05) {
        hasInput = true;
        const nf = forwardInput / Math.max(1, mag);
        const nr = rightInput / Math.max(1, mag);
        const inputStrength = Math.min(1, mag);

        // Camera-relative basis in documented space (+X east, +Z north)
        const fwdX = Math.sin(camState.yaw);
        const fwdZ = Math.cos(camState.yaw);
        const rgtX = Math.cos(camState.yaw);
        const rgtZ = -Math.sin(camState.yaw);

        const dirX = fwdX * nf + rgtX * nr;
        const dirZ = fwdZ * nf + rgtZ * nr;
        const targetSpeed = (input.sprint ? SPRINT_SPEED : WALK_SPEED) * inputStrength;
        desiredVx = dirX * targetSpeed;
        desiredVz = dirZ * targetSpeed;
      }
    }

    const accelLerp = 1 - Math.exp(-(hasInput ? ACCEL_RATE : DECEL_RATE) * dt);
    velX += (desiredVx - velX) * accelLerp;
    velZ += (desiredVz - velZ) * accelLerp;

    const plannedSpeed = Math.hypot(velX, velZ);
    if (plannedSpeed < 0.03 && !hasInput) {
      velX = 0;
      velZ = 0;
    }

    const prevX = state.player.x;
    const prevZ = state.player.z;

    if (Math.hypot(velX, velZ) > 0.001) {
      const nextPos = resolveCollisions(
        prevX + velX * dt,
        prevZ + velZ * dt,
        colliders
      );
      state.player.x = nextPos.x;
      state.player.z = nextPos.z;
    }

    // Measure actual post-collision speed so feet stop sliding against walls!
    const movedDist = Math.hypot(state.player.x - prevX, state.player.z - prevZ);
    actualSpeed = dt > 1e-5 ? movedDist / dt : 0;

    // Damp velocity along blocked axis when colliding
    if (dt > 1e-5 && plannedSpeed > 0.1 && actualSpeed < plannedSpeed * 0.5) {
      velX = (state.player.x - prevX) / dt;
      velZ = (state.player.z - prevZ) / dt;
    }

    // Smooth turning toward movement direction (frame-rate independent exponential easing)
    if (hasInput && Math.hypot(desiredVx, desiredVz) > 0.05) {
      const targetYaw = Math.atan2(desiredVx, desiredVz);
      let diff = targetYaw - state.player.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const turnLerp = 1 - Math.exp(-TURN_RATE * dt);
      state.player.yaw += diff * turnLerp;
    }

    // Apply transform to avatar mesh in Three.js space (threeZ = -docZ; clockwise yaw = -rotation.y)
    const tzPlayer = -state.player.z;
    group.position.set(state.player.x, 0, tzPlayer);
    group.rotation.y = -state.player.yaw;

    // 3) Drive AnimationMixer with ground-speed-matched playback rate so feet don't slide
    const activeGlb = glbChars[activeCharId];
    if (activeGlb) {
      let desiredAnim = 'idle';
      let targetTimeScale = 1.0;

      if (overrideAnimState) {
        desiredAnim = overrideAnimState;
      } else if (isTalking) {
        desiredAnim = 'talk';
      } else if (actualSpeed > 0.25) {
        const isRunning = (input.sprint && actualSpeed > 0.8) || actualSpeed >= RUN_BLEND_SPEED;
        if (isRunning) {
          desiredAnim = 'run';
          targetTimeScale = (actualSpeed / RUN_STRIDE_DIST) * RUN_CYCLE_DURATION;
        } else {
          desiredAnim = 'walk';
          targetTimeScale = (actualSpeed / WALK_STRIDE_DIST) * WALK_CYCLE_DURATION;
        }
        targetTimeScale = Math.max(0.55, Math.min(2.15, targetTimeScale));
      }

      activeGlb.setAnimation(desiredAnim, CROSSFADE_SECONDS);
      activeGlb.mixer.timeScale = targetTimeScale;
      activeGlb.update(dt);
    } else {
      // Temporary fallback motion until GLB loads
      if (actualSpeed > 0.25) {
        const stride = actualSpeed >= RUN_BLEND_SPEED ? RUN_STRIDE_DIST : WALK_STRIDE_DIST;
        walkPhase += (actualSpeed / stride) * Math.PI * 2 * dt;
        const amp = actualSpeed >= RUN_BLEND_SPEED ? 0.62 : 0.42;
        const swing = Math.sin(walkPhase) * amp;
        leftLeg.rotation.x = swing;
        rightLeg.rotation.x = -swing;
        leftArm.rotation.x = -swing * 0.85;
        rightArm.rotation.x = swing * 0.85;
        torso.position.y = 1.32 + Math.abs(Math.sin(walkPhase)) * 0.06;
      } else {
        leftLeg.rotation.x *= 0.82;
        rightLeg.rotation.x *= 0.82;
        leftArm.rotation.x *= 0.82;
        rightArm.rotation.x *= 0.82;
        torso.position.y = 1.32 + Math.sin(performance.now() * 0.0025) * 0.02;
      }
    }

    // 4) Smooth follow camera with gentle conversation zoom & building collision avoidance
    const desiredGoalDist = isTalking ? CAM_CONVO_DIST : camState.targetDistance;
    const zoomRate = isTalking ? CAM_CONVO_SMOOTH : CAM_ZOOM_SMOOTH;
    camState.distance += (desiredGoalDist - camState.distance) * (1 - Math.exp(-zoomRate * dt));

    const goalLookY = isTalking ? CAM_CONVO_LOOK_HEIGHT : CAM_LOOK_HEIGHT;
    camState.currentLookY += (goalLookY - camState.currentLookY) * (1 - Math.exp(-CAM_CONVO_SMOOTH * dt));

    const pivotX = state.player.x;
    const pivotY = camState.currentLookY;
    const pivotZ = tzPlayer;

    const horizDist = Math.cos(camState.pitch) * camState.distance;
    const vertDist = Math.sin(camState.pitch) * camState.distance + 0.55;
    const idealX = pivotX - Math.sin(camState.yaw) * horizDist;
    const idealY = Math.max(1.6, pivotY + vertDist);
    const idealZ = pivotZ + Math.cos(camState.yaw) * horizDist;

    // Keep ideal camera inside compound walls
    const clampedIdealX = Math.max(WORLD_BOUNDS.minX + 1.2, Math.min(WORLD_BOUNDS.maxX - 1.2, idealX));
    const clampedIdealZ = Math.max(-WORLD_BOUNDS.maxZ + 1.2, Math.min(-WORLD_BOUNDS.minZ - 1.2, idealZ));

    // Raycast against building boxes so camera pulls in front of walls instead of passing through
    const hitFraction = findCameraClearFraction(
      pivotX, pivotY, pivotZ,
      clampedIdealX, idealY, clampedIdealZ,
      colliders
    );
    const idealSegLen = Math.hypot(clampedIdealX - pivotX, idealY - pivotY, clampedIdealZ - pivotZ);
    const safeDist = hitFraction < 0.999
      ? Math.max(MIN_CAM_DIST, idealSegLen * hitFraction)
      : camState.distance;

    // Pull in fast to avoid clipping; ease back out gently when space opens up
    const distRate = safeDist < camState.activeDistance ? 20.0 : 5.5;
    camState.activeDistance += (safeDist - camState.activeDistance) * (1 - Math.exp(-distRate * dt));

    const ratio = idealSegLen > 0.001 ? Math.min(1, camState.activeDistance / idealSegLen) : 1;
    const finalCamX = pivotX + (clampedIdealX - pivotX) * ratio;
    const finalCamY = Math.max(1.6, pivotY + (idealY - pivotY) * ratio);
    const finalCamZ = pivotZ + (clampedIdealZ - pivotZ) * ratio;

    const posLerp = 1 - Math.exp(-14.0 * dt);
    const lookLerp = 1 - Math.exp(-12.0 * dt);
    camState.currentPos.x += (finalCamX - camState.currentPos.x) * posLerp;
    camState.currentPos.y += (finalCamY - camState.currentPos.y) * posLerp;
    camState.currentPos.z += (finalCamZ - camState.currentPos.z) * posLerp;
    camState.currentLook.x += (pivotX - camState.currentLook.x) * lookLerp;
    camState.currentLook.y += (pivotY - camState.currentLook.y) * lookLerp;
    camState.currentLook.z += (pivotZ - camState.currentLook.z) * lookLerp;

    camera.position.copy(camState.currentPos);
    camera.lookAt(camState.currentLook);
  }

  function orbit(deltaX, deltaY) {
    camState.targetYaw += deltaX * 0.0052;
    camState.targetPitch = Math.max(0.12, Math.min(0.95, camState.targetPitch + deltaY * 0.0042));
  }

  function zoom(delta) {
    camState.targetDistance = Math.max(MIN_EXPLORE_DIST, Math.min(MAX_CAM_DIST, camState.targetDistance + delta * 0.009));
  }

  function snapToPlayer(state) {
    velX = 0;
    velZ = 0;
    actualSpeed = 0;
    camState.yaw = state.player.yaw;
    camState.targetYaw = state.player.yaw;
    camState.pitch = DEFAULT_CAM_PITCH;
    camState.targetPitch = DEFAULT_CAM_PITCH;
    camState.distance = camState.targetDistance;
    camState.activeDistance = camState.targetDistance;
    camState.currentLookY = CAM_LOOK_HEIGHT;
    const tzPlayer = -state.player.z;
    const horizDist = Math.cos(camState.pitch) * camState.distance;
    const vertDist = Math.sin(camState.pitch) * camState.distance + 0.55;
    camState.currentPos.set(
      state.player.x - Math.sin(camState.yaw) * horizDist,
      Math.max(1.6, CAM_LOOK_HEIGHT + vertDist),
      tzPlayer + Math.cos(camState.yaw) * horizDist
    );
    camState.currentLook.set(state.player.x, CAM_LOOK_HEIGHT, tzPlayer);
    camera.position.copy(camState.currentPos);
    camera.lookAt(camState.currentLook);
  }

  return {
    group,
    camState,
    update,
    orbit,
    zoom,
    snapToPlayer,
    setCharacter,
    setAnimationOverride,
    getLoadedCharIds: () => Object.keys(glbChars),
    getActiveAnimState: () => glbChars[activeCharId]?.getState() || 'loading',
  };
}
