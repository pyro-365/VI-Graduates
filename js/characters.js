// VI Graduates — Rigged CC0 GLB Character Loader, Recolorer & AnimationMixer Manager
// Uses pinned Three.js v0.170.0 GLTFLoader + world-space quaternion retargeting from
// Quaternius CC0 Universal Animation Library (./assets/models/AnimationLibrary.glb).
// Supports: idle, walk, run, talk, sit with 0.2s smooth crossfades.
import * as THREE from '../vendor/three/three.module.min.js';
import { GLTFLoader } from '../vendor/three/addons/loaders/GLTFLoader.js';

export const CROSSFADE_SECONDS = 0.2;
const TARGET_CHAR_HEIGHT = 1.95;

// Animation states mapped to exact clip names inside ./assets/models/AnimationLibrary.glb
export const ANIM_CLIP_MAP = {
  idle: 'Idle_Loop',
  walk: 'Walk_Loop',
  run: 'Sprint_Loop',
  talk: 'Idle_Talking_Loop',
  sit: 'Sitting_Idle_Loop',
};

// Semantic bone mapping: Target (Quaternius Modular Men/Women) -> Source (Quaternius Universal Animation Library DEF-*)
const BONE_MAP = {
  Hips: 'DEF-hips',
  Abdomen: 'DEF-spine.001',
  Torso: 'DEF-spine.002',
  Chest: 'DEF-spine.003',
  Neck: 'DEF-neck',
  Head: 'DEF-head',
  'Shoulder.L': 'DEF-shoulder.L',
  'UpperArm.L': 'DEF-upper_arm.L',
  'LowerArm.L': 'DEF-forearm.L',
  'Hand.L': 'DEF-hand.L',
  'Shoulder.R': 'DEF-shoulder.R',
  'UpperArm.R': 'DEF-upper_arm.R',
  'LowerArm.R': 'DEF-forearm.R',
  'Hand.R': 'DEF-hand.R',
  'UpperLeg.L': 'DEF-thigh.L',
  'LowerLeg.L': 'DEF-shin.L',
  'Foot.L': 'DEF-foot.L',
  'UpperLeg.R': 'DEF-thigh.R',
  'LowerLeg.R': 'DEF-shin.R',
  'Foot.R': 'DEF-foot.R',
};

// Distinct GLB model + authentic hair, skin & clothing palettes for all 6 adult students.
export const CHARACTER_CONFIGS = {
  mathi: {
    model: './assets/models/woman_casual.glb',
    rig: 'female',
    height: 1.88,
    palette: {
      // Hair
      Hair_Blond: '#18141c',
      Hair_Brown: '#1e1922',
      Brown: '#1a151d', // eyebrows/detail
      // Skin
      Skin: '#c78963',
      // Clothes (Teal kurta + cream trim/sandals)
      'Casual_Body:White': '#1c7888',
      'Casual_Legs:Orange': '#155c69',
      'Casual_Feet:Grey': '#6b4e3c',
    },
  },
  keerthi: {
    model: './assets/models/woman_suit.glb',
    rig: 'female',
    height: 1.86,
    palette: {
      Hair_Blond: '#1b171b',
      Hair_Brown: '#241d21',
      Brown: '#1d171a',
      Skin: '#c98c66',
      // Clothes (Mustard gold top, white collar/trim, charcoal pants)
      'Suit_Body:Black': '#d69924',
      'Suit_Body:White': '#f2ebd9',
      'Suit_Legs:Black': '#2b2e36',
      'Suit_Feet:Black': '#7d5a42',
    },
  },
  ajitha: {
    model: './assets/models/woman_adventurer.glb',
    rig: 'female',
    height: 1.85,
    palette: {
      Hair_Brown: '#17141d',
      Brown: '#1a1620',
      Skin: '#cc8f6b',
      // Clothes (Lavender kurta, cream dupatta trim, deep lavender bottoms)
      'Adventurer_Body:Green': '#9070b8',
      'Adventurer_Body:LightGreen': '#f0e8f7',
      'Adventurer_Body:Gold': '#d8c2f0',
      'Adventurer_Body:White': '#f5f0fa',
      'Adventurer_Legs:LightGreen': '#725399',
      'Adventurer_Legs:Gold': '#f0e8f7',
      'Adventurer_Legs:White': '#f0e8f7',
      'Adventurer_Legs:Brown_02': '#594238',
      'Adventurer_Legs:Brown2': '#6d5144',
      'Adventurer_Feet:Brown_02': '#7d5b46',
      'Adventurer_Feet:Brown2': '#b89476',
    },
  },
  prink: {
    model: './assets/models/man_casual.glb',
    rig: 'male',
    height: 1.98,
    palette: {
      Hair: '#18161e',
      Eyebrows: '#18161e',
      Skin: '#c68962',
      // Clothes (Navy blue shirt, dark charcoal trousers, white sneakers)
      'Casual_Body:Purple': '#2c4a82',
      'Casual_Legs:LightBlue': '#2c2f36',
      'Casual_Feet:Purple': '#eae6de',
      'Casual_Feet:White': '#dcd7ce',
    },
  },
  gopal: {
    model: './assets/models/man_casual2.glb',
    rig: 'male',
    height: 1.95,
    palette: {
      Hair: '#1c181d',
      Eyebrows: '#1c181d',
      Skin: '#c2855d',
      Skin_Darker: '#a66d49',
      // Clothes (Crimson red tee, classic blue jeans, white sneakers)
      'Casual2_Body:LightBrown': '#b83c36',
      'Casual2_Legs:LightBlue': '#3a5e8c',
      'Casual2_Feet:White': '#ede9e2',
      'Casual2_Feet:Red_Dark': '#b83c36',
    },
  },
  santa: {
    model: './assets/models/man_suit.glb',
    rig: 'male',
    height: 1.98,
    palette: {
      Hair: '#19171e',
      Eyebrows: '#19171e',
      Skin: '#c98c65',
      // Clothes (Forest green shirt, khaki tan trousers, cream sneakers)
      'Suit_Body:Suit': '#3b6c38',
      'Suit_Body:White': '#4c8248',
      'Suit_Body:Tie': '#2d542b',
      'Suit_Legs:Suit': '#ab9166',
      'Suit_Feet:Black': '#e8e3d9',
    },
  },
};

const loader = new GLTFLoader();
let animLibPromise = null;
const modelCache = new Map();
const retargetedClipCache = new Map(); // rig ('male'|'female') -> { idle, walk, run, talk, sit }

function loadGLB(url) {
  return new Promise((resolve, reject) => {
    loader.load(url, resolve, undefined, reject);
  });
}

function getAnimationLibrary() {
  if (!animLibPromise) {
    animLibPromise = loadGLB('./assets/models/AnimationLibrary.glb');
  }
  return animLibPromise;
}

// Compute bone depth so parents are always updated before children during retarget sampling.
function collectBonesByDepth(root) {
  const list = [];
  root.traverse((obj) => {
    if (obj.isBone) {
      let depth = 0;
      let p = obj.parent;
      while (p) {
        if (p.isBone) depth += 1;
        p = p.parent;
      }
      list.push({ bone: obj, depth });
    }
  });
  list.sort((a, b) => a.depth - b.depth);
  return list.map((x) => x.bone);
}

function findBoneByName(root, name) {
  let found = null;
  root.traverse((o) => {
    if (!found && o.isBone && o.name === name) found = o;
  });
  return found;
}

function getWorldHeight(root) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  box.getSize(size);
  return size.y > 0.001 ? size.y : 1;
}

// Capture source neutral reference pose (prefers A_TPose from AnimationLibrary.glb so
// Sit / Walk / Run / Talk / Idle all share one consistent standing reference frame!)
function captureSourceRestPose(animLib, sourceRoot) {
  const tPose = animLib.animations.find((c) => c.name === 'A_TPose');
  if (tPose) {
    const tmpMixer = new THREE.AnimationMixer(sourceRoot);
    const a = tmpMixer.clipAction(tPose);
    a.reset().play();
    tmpMixer.update(0);
    sourceRoot.updateMatrixWorld(true);
    tmpMixer.stopAllAction();
  } else {
    sourceRoot.updateMatrixWorld(true);
  }
  const restHeight = getWorldHeight(sourceRoot);
  const restMap = new Map();
  sourceRoot.traverse((o) => {
    if (o.isBone) {
      restMap.set(o.name, {
        worldQInv: o.getWorldQuaternion(new THREE.Quaternion()).invert(),
        worldP: o.getWorldPosition(new THREE.Vector3()),
      });
    }
  });
  return { restHeight, restMap };
}

// World-space delta quaternion retargeter: immune to 0.01x FBX scale and bone roll mismatches!
function retargetClipWorldDelta(targetRoot, sourceRoot, sourceClip, stateName, srcRest) {
  const srcMixer = new THREE.AnimationMixer(sourceRoot);
  const srcAction = srcMixer.clipAction(sourceClip);
  srcAction.reset().play();
  srcMixer.update(0);

  sourceRoot.updateMatrixWorld(true);
  targetRoot.updateMatrixWorld(true);

  const tgtHeight = getWorldHeight(targetRoot);
  const heightRatio = tgtHeight / srcRest.restHeight;

  // Capture rest-pose world quaternions (at target's bind pose vs source's A_TPose).
  // GLTFLoader runs PropertyBinding.sanitizeNodeName(), stripping '.' from bone names (e.g. UpperArm.L -> UpperArmL).
  const paired = [];
  for (const [rawTgtName, rawSrcName] of Object.entries(BONE_MAP)) {
    const tgtName = THREE.PropertyBinding.sanitizeNodeName(rawTgtName);
    const srcName = THREE.PropertyBinding.sanitizeNodeName(rawSrcName);
    const tgtBone = findBoneByName(targetRoot, tgtName) || findBoneByName(targetRoot, rawTgtName);
    const srcBone = findBoneByName(sourceRoot, srcName) || findBoneByName(sourceRoot, rawSrcName);
    const srcRef = srcRest.restMap.get(srcBone ? srcBone.name : srcName);
    if (!tgtBone || !srcBone || !srcRef) continue;
    paired.push({
      tgtName: tgtBone.name,
      srcName: srcBone.name,
      tgtBone,
      srcBone,
      tgtRestWorldQ: tgtBone.getWorldQuaternion(new THREE.Quaternion()),
      srcRestWorldQInv: srcRef.worldQInv.clone(),
      tgtRestLocalP: tgtBone.position.clone(),
      srcRestWorldP: srcRef.worldP.clone(),
    });
  }

  // Sort by target hierarchy depth so parent world quaternion is known first
  const depthMap = new Map();
  collectBonesByDepth(targetRoot).forEach((b, idx) => depthMap.set(b.name, idx));
  paired.sort((a, b) => (depthMap.get(a.tgtName) || 0) - (depthMap.get(b.tgtName) || 0));

  const duration = Math.max(0.05, sourceClip.duration);
  const fps = 24;
  const numFrames = Math.max(2, Math.round(duration * fps) + 1);
  const dt = duration / (numFrames - 1);

  const times = new Float32Array(numFrames);
  const quatBuffers = paired.map(() => new Float32Array(numFrames * 4));
  const hipEntry = paired.find((p) => p.tgtName === 'Hips');
  const hipPosBuffer = hipEntry ? new Float32Array(numFrames * 3) : null;

  const hipParentWorldScale = hipEntry && hipEntry.tgtBone.parent
    ? hipEntry.tgtBone.parent.getWorldScale(new THREE.Vector3())
    : new THREE.Vector3(1, 1, 1);

  const tmpSrcQ = new THREE.Quaternion();
  const tmpDeltaQ = new THREE.Quaternion();
  const tmpTgtWorldQ = new THREE.Quaternion();
  const tmpParentInvQ = new THREE.Quaternion();
  const tmpLocalQ = new THREE.Quaternion();
  const tmpSrcPos = new THREE.Vector3();
  const animatedWorldQ = new Map();

  for (let f = 0; f < numFrames; f++) {
    const t = Math.min(duration, f * dt);
    times[f] = t;
    srcMixer.setTime(t);
    sourceRoot.updateMatrixWorld(true);
    animatedWorldQ.clear();

    for (let i = 0; i < paired.length; i++) {
      const p = paired[i];
      p.srcBone.getWorldQuaternion(tmpSrcQ);
      tmpDeltaQ.copy(tmpSrcQ).multiply(p.srcRestWorldQInv);
      tmpTgtWorldQ.copy(tmpDeltaQ).multiply(p.tgtRestWorldQ).normalize();
      animatedWorldQ.set(p.tgtName, tmpTgtWorldQ.clone());

      const parentBone = p.tgtBone.parent;
      if (parentBone && animatedWorldQ.has(parentBone.name)) {
        tmpParentInvQ.copy(animatedWorldQ.get(parentBone.name)).invert();
      } else if (parentBone) {
        parentBone.getWorldQuaternion(tmpParentInvQ).invert();
      } else {
        tmpParentInvQ.identity();
      }
      tmpLocalQ.copy(tmpParentInvQ).multiply(tmpTgtWorldQ).normalize();

      const buf = quatBuffers[i];
      buf[f * 4 + 0] = tmpLocalQ.x;
      buf[f * 4 + 1] = tmpLocalQ.y;
      buf[f * 4 + 2] = tmpLocalQ.z;
      buf[f * 4 + 3] = tmpLocalQ.w;

      // Vertical hip bob / sit drop (zero horizontal root drift)
      if (p === hipEntry && hipPosBuffer) {
        p.srcBone.getWorldPosition(tmpSrcPos);
        const dyWorld = (tmpSrcPos.y - p.srcRestWorldP.y) * heightRatio;
        const localYScale = Math.abs(hipParentWorldScale.y) > 1e-6 ? hipParentWorldScale.y : 1;
        hipPosBuffer[f * 3 + 0] = p.tgtRestLocalP.x;
        hipPosBuffer[f * 3 + 1] = p.tgtRestLocalP.y + dyWorld / localYScale;
        hipPosBuffer[f * 3 + 2] = p.tgtRestLocalP.z;
      }
    }
  }

  srcMixer.stopAllAction();

  const tracks = [];
  for (let i = 0; i < paired.length; i++) {
    tracks.push(new THREE.QuaternionKeyframeTrack(`${paired[i].tgtName}.quaternion`, times, quatBuffers[i]));
  }
  if (hipEntry && hipPosBuffer) {
    tracks.push(new THREE.VectorKeyframeTrack('Hips.position', times, hipPosBuffer));
  }
  return new THREE.AnimationClip(stateName, duration, tracks);
}

let cachedSrcRest = null;

async function getRetargetedClips(rigKey, targetTemplateRoot) {
  if (retargetedClipCache.has(rigKey)) {
    return retargetedClipCache.get(rigKey);
  }
  const animLib = await getAnimationLibrary();
  if (retargetedClipCache.has(rigKey)) {
    return retargetedClipCache.get(rigKey);
  }
  const sourceRoot = animLib.scene;
  if (!cachedSrcRest) {
    cachedSrcRest = captureSourceRestPose(animLib, sourceRoot);
  }
  const clipSet = {};

  for (const [stateName, libName] of Object.entries(ANIM_CLIP_MAP)) {
    const srcClip = animLib.animations.find((c) => c.name === libName);
    if (!srcClip) {
      console.warn(`[VI Graduates] Animation clip not found: ${libName}`);
      continue;
    }
    clipSet[stateName] = retargetClipWorldDelta(targetTemplateRoot, sourceRoot, srcClip, stateName, cachedSrcRest);
  }

  retargetedClipCache.set(rigKey, clipSet);
  return clipSet;
}

function applyCharacterPalette(root, palette) {
  root.traverse((node) => {
    if (!node.isMesh) return;
    node.castShadow = true;
    node.receiveShadow = false; // Avoids self-shadow acne & cuts shadow shader cost on SkinnedMeshes

    const mats = Array.isArray(node.material) ? node.material : [node.material];
    const clonedMats = mats.map((m) => {
      if (!m) return m;
      const cm = m.clone();
      // GLTFLoader splits multi-material meshes into *_1, *_2 children inside a parent Group named after the mesh.
      const baseMeshName = node.name.replace(/_\d+$/, '');
      const parentName = node.parent ? node.parent.name : '';
      const hex =
        palette[`${node.name}:${cm.name}`] ||
        palette[`${baseMeshName}:${cm.name}`] ||
        palette[`${parentName}:${cm.name}`] ||
        palette[cm.name];
      if (hex && cm.color) {
        cm.color.set(hex);
      }
      if (cm.roughness !== undefined) cm.roughness = 0.78;
      return cm;
    });
    node.material = Array.isArray(node.material) ? clonedMats : clonedMats[0];
  });
}

function normalizeModelScaleAndGround(wrapper, modelRoot, targetHeight) {
  modelRoot.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(modelRoot);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const scale = size.y > 0.001 ? targetHeight / size.y : 1;
  modelRoot.scale.multiplyScalar(scale);

  // Recompute grounded bounds after scale
  modelRoot.updateMatrixWorld(true);
  const box2 = new THREE.Box3().setFromObject(modelRoot);
  modelRoot.position.y -= box2.min.y;
  modelRoot.position.x -= center.x * scale;
  modelRoot.position.z -= center.z * scale;

  wrapper.add(modelRoot);
}

/**
 * Load a distinct, rigged CC0 student character with AnimationMixer actions:
 * idle, walk, run, talk, sit (all with 0.2s smooth crossfades).
 */
export async function loadRiggedCharacter(charId, initialAnim = 'idle') {
  const cfg = CHARACTER_CONFIGS[charId] || CHARACTER_CONFIGS.prink;

  // Load GLB (fresh instance per character so each has an independent Skeleton & materials)
  const gltf = await loadGLB(cfg.model);
  const rawRoot = gltf.scene;

  // Retarget shared animations once per rig type ('male' / 'female') from rest pose
  const clips = await getRetargetedClips(cfg.rig, rawRoot);

  // Apply distinct hair, skin & clothing colors
  applyCharacterPalette(rawRoot, cfg.palette);

  // Normalize height & ground feet at Y = 0
  const pivot = new THREE.Group();
  normalizeModelScaleAndGround(pivot, rawRoot, cfg.height || TARGET_CHAR_HEIGHT);

  // GlTF models face +Z; rotate wrapper by PI so front matches Three.js -Z forward direction.
  pivot.rotation.y = Math.PI;

  const mixer = new THREE.AnimationMixer(rawRoot);
  const actions = {};
  for (const [stateName, clip] of Object.entries(clips)) {
    const action = mixer.clipAction(clip);
    action.enabled = true;
    action.setLoop(THREE.LoopRepeat, Infinity);
    actions[stateName] = action;
  }

  let currentState = null;

  function setAnimation(nextState, fadeDuration = CROSSFADE_SECONDS) {
    const target = actions[nextState] ? nextState : 'idle';
    if (target === currentState || !actions[target]) return;

    const nextAction = actions[target];
    if (currentState && actions[currentState]) {
      const prevAction = actions[currentState];
      nextAction.reset();
      nextAction.setEffectiveWeight(1);
      nextAction.play();
      prevAction.crossFadeTo(nextAction, fadeDuration, false);
    } else {
      nextAction.reset();
      nextAction.setEffectiveWeight(1);
      nextAction.play();
    }
    currentState = target;
  }

  setAnimation(initialAnim, 0.01);
  mixer.update(0);

  modelCache.set(charId, true);

  return {
    charId,
    group: pivot,
    mixer,
    actions,
    getState: () => currentState,
    setAnimation,
    update: (dt) => mixer.update(dt),
  };
}
