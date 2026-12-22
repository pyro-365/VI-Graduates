// VI Graduates — 3D Low-Poly Campus Builder (Three.js v0.170.0)
// All 17 buildings placed at CSV/JSON coordinates.
// Detailed exteriors: IDs 1 (Main Gate), 2 (Admin & Clock Tower), 4 (Library), 14 (Canteen), 7 (AI & DS).
// Simple labelled low-poly boxes for all other IDs (3, 5, 6, 8, 9, 10, 11, 12, 13, 15, 16, 17).
import * as THREE from '../vendor/three/three.module.min.js';
import { BUILDINGS, CHECKPOINTS, ROADS, WORLD_BOUNDS } from './data.js';
import { loadRiggedCharacter } from './characters.js';

function makeLabelTexture(id, title, subtitle = '', accent = '#204569') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  // Rounded parchment card
  ctx.fillStyle = 'rgba(255, 251, 242, 0.96)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  roundRect(ctx, 8, 8, 496, 112, 24);
  ctx.fill();
  ctx.stroke();

  // ID badge pill
  ctx.fillStyle = accent;
  roundRect(ctx, 24, 26, 88, 76, 16);
  ctx.fill();
  ctx.fillStyle = '#fff9ee';
  ctx.font = '800 42px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(id), 68, 65);

  // Title text
  ctx.fillStyle = '#1e2833';
  ctx.font = '800 34px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(title.length > 20 ? title.slice(0, 19) + '…' : title, 130, subtitle ? 50 : 66);

  if (subtitle) {
    ctx.fillStyle = '#5c6670';
    ctx.font = '600 22px system-ui, -apple-system, sans-serif';
    ctx.fillText(subtitle, 130, 86);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGateSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1e3552';
  ctx.fillRect(0, 0, 1024, 192);
  ctx.strokeStyle = '#e5a93c';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 1000, 168);

  ctx.fillStyle = '#f8e6c1';
  ctx.font = '900 84px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VI GRADUATES', 512, 82);

  ctx.fillStyle = '#e5a93c';
  ctx.font = '700 30px system-ui, -apple-system, sans-serif';
  ctx.fillText('COLLEGE OF ENGINEERING · CAMPUS SANDBOX', 512, 144);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeClockFaceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff9ee';
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#2b405c';
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const r1 = i % 3 === 0 ? 84 : 94;
    const r2 = 108;
    ctx.strokeStyle = i % 3 === 0 ? '#1b2838' : '#657180';
    ctx.lineWidth = i % 3 === 0 ? 7 : 4;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * r1, 128 + Math.sin(a) * r1);
    ctx.lineTo(128 + Math.cos(a) * r2, 128 + Math.sin(a) * r2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function makeWindowGrid(w, h, cols, rows, color = '#4c759e', frame = '#f5ead6') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = frame;
  ctx.fillRect(0, 0, 512, 256);
  const padX = 512 / cols;
  const padY = 256 / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      ctx.fillStyle = color;
      ctx.fillRect(c * padX + 8, r * padY + 8, padX - 16, padY - 16);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(c * padX + 12, r * padY + 12, (padX - 24) * 0.45, padY - 24);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(Math.max(1, Math.round(w / 16)), Math.max(1, Math.round(h / 12)));
  return tex;
}

// Helper: convert documented +Z-north campus coordinate into Three.js right-handed space (-Z north)
// so facing north puts West (3-6, -X) on the LEFT and East (7-11, +X) on the RIGHT.
const tz = (docZ) => -docZ;

function addBoxCollider(colliders, cx, docCz, w, d, label = '') {
  const cz = tz(docCz);
  colliders.push({
    minX: cx - w / 2,
    maxX: cx + w / 2,
    minZ: cz - d / 2,
    maxZ: cz + d / 2,
    label,
  });
}

function mat(color, roughness = 0.82, metalness = 0.04) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function addFloatingLabel(group, id, shortName, subtitle, y, accent = '#204569', scaleX = 15) {
  const spriteMat = new THREE.SpriteMaterial({
    map: makeLabelTexture(id, shortName, subtitle, accent),
    transparent: true,
    depthTest: true,
  });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.position.set(0, y, 0);
  sprite.scale.set(scaleX, scaleX * 0.25, 1);
  group.add(sprite);
  return sprite;
}

function addZebraCrossing(parent, x, docZ, width, length, rotY = 0) {
  const group = new THREE.Group();
  group.position.set(x, 0.045, tz(docZ));
  group.rotation.y = rotY;
  const stripeMat = mat('#f3efe6', 0.9);
  const count = 6;
  const step = width / count;
  for (let i = 0; i < count; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(step * 0.55, 0.03, length), stripeMat);
    stripe.position.x = -width / 2 + step * (i + 0.5);
    group.add(stripe);
  }
  parent.add(group);
}

// Shared reusable geometries & materials for campus props (cuts 300+ duplicate shaders/buffers!)
let _sharedProps = null;
function getSharedProps() {
  if (_sharedProps) return _sharedProps;
  _sharedProps = {
    treeBlobGeo: new THREE.CircleGeometry(2.55, 10),
    treeBlobMat: new THREE.MeshBasicMaterial({ color: '#273d21', transparent: true, opacity: 0.22, depthWrite: false }),
    trunkGeo: new THREE.CylinderGeometry(0.32, 0.48, 3.3, 6),
    trunkMat: mat('#7a5337', 0.95),
    cone1Geo: new THREE.ConeGeometry(2.4, 4.2, 7),
    cone2Geo: new THREE.ConeGeometry(1.7, 3.4, 7),
    puff1Geo: new THREE.DodecahedronGeometry(2.45, 0),
    puff2Geo: new THREE.DodecahedronGeometry(1.55, 0),
    puff3Geo: new THREE.DodecahedronGeometry(1.25, 0),
    greenMats: [mat('#4e8f42', 0.84), mat('#3f7f3a', 0.84), mat('#6ca147', 0.84), mat('#5a8f3e', 0.84)],
    benchWood: mat('#94623e', 0.82),
    benchIron: mat('#2c3540', 0.55, 0.35),
    benchSeatGeo: new THREE.BoxGeometry(3.8, 0.16, 1.05),
    benchBackGeo: new THREE.BoxGeometry(3.8, 0.65, 0.14),
    benchLegGeo: new THREE.BoxGeometry(0.16, 0.72, 0.92),
    benchArmGeo: new THREE.BoxGeometry(0.12, 0.32, 0.86),
  };
  return _sharedProps;
}

function createTree(x, docZ, scale = 1, variant = 0) {
  const p = getSharedProps();
  const g = new THREE.Group();
  g.position.set(x, 0, tz(docZ));
  g.scale.setScalar(scale);

  // Soft ground contact shadow blob (stays visible even in Low graphics mode!)
  const blob = new THREE.Mesh(p.treeBlobGeo, p.treeBlobMat);
  blob.rotation.x = -Math.PI / 2;
  blob.position.y = 0.04;
  g.add(blob);

  const trunk = new THREE.Mesh(p.trunkGeo, p.trunkMat);
  trunk.position.y = 1.65;
  trunk.castShadow = true;
  g.add(trunk);

  if (variant % 4 === 3) {
    const t1 = new THREE.Mesh(p.cone1Geo, p.greenMats[1]);
    t1.position.y = 4.6;
    t1.castShadow = true;
    g.add(t1);
    const t2 = new THREE.Mesh(p.cone2Geo, p.greenMats[2]);
    t2.position.y = 6.7;
    t2.castShadow = true;
    g.add(t2);
  } else {
    const c1 = new THREE.Mesh(p.puff1Geo, p.greenMats[variant % 3]);
    c1.position.y = 4.6;
    c1.castShadow = true;
    g.add(c1);

    const c2 = new THREE.Mesh(p.puff2Geo, p.greenMats[(variant + 1) % 3]);
    c2.position.set(1.05, 5.55, 0.5);
    c2.castShadow = true;
    g.add(c2);

    const c3 = new THREE.Mesh(p.puff3Geo, p.greenMats[(variant + 2) % 3]);
    c3.position.set(-1.1, 4.15, -0.55);
    g.add(c3);
  }
  return g;
}

// Low-poly wooden slatted campus bench with dark iron legs (shared geometries & materials)
function createBench(x, docZ, rotY = 0, colliders = null) {
  const p = getSharedProps();
  const g = new THREE.Group();
  g.position.set(x, 0, tz(docZ));
  g.rotation.y = rotY;

  const seat = new THREE.Mesh(p.benchSeatGeo, p.benchWood);
  seat.position.y = 0.72;
  seat.castShadow = true;
  seat.receiveShadow = true;
  g.add(seat);

  const back = new THREE.Mesh(p.benchBackGeo, p.benchWood);
  back.position.set(0, 1.18, -0.45);
  back.rotation.x = -0.18;
  g.add(back);

  for (const lx of [-1.5, 1.5]) {
    const leg = new THREE.Mesh(p.benchLegGeo, p.benchIron);
    leg.position.set(lx, 0.36, 0);
    g.add(leg);
    const arm = new THREE.Mesh(p.benchArmGeo, p.benchIron);
    arm.position.set(lx, 0.92, -0.02);
    g.add(arm);
  }

  if (colliders) {
    const isEW = Math.abs(Math.sin(rotY)) < 0.7;
    addBoxCollider(colliders, x, docZ, isEW ? 3.9 : 1.3, isEW ? 1.3 : 3.9, 'Bench');
  }
  return g;
}

// Gradient sky dome shader (lightweight, zero textures, smoothly shifts with in-game clock)
function createSkyDome() {
  const uniforms = {
    uTopColor: { value: new THREE.Color('#5a98db') },
    uHorizonColor: { value: new THREE.Color('#ffebc9') },
    uBottomColor: { value: new THREE.Color('#b8d4b0') },
    uSunColor: { value: new THREE.Color('#fff2c4') },
    uSunDir: { value: new THREE.Vector3(0.45, 0.65, 0.35).normalize() },
  };
  const skyMat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uBottomColor;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = dir.y;
        vec3 col = h >= 0.0
          ? mix(uHorizonColor, uTopColor, pow(clamp(h, 0.0, 1.0), 0.55))
          : mix(uHorizonColor, uBottomColor, clamp(-h * 3.0, 0.0, 1.0));
        float sunAmt = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSunColor * (pow(sunAmt, 14.0) * 0.28 + pow(sunAmt, 160.0) * 0.85);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(420, 20, 12), skyMat);
  mesh.position.set(18, 0, tz(108));
  return { mesh, uniforms };
}

function createCloudsGroup() {
  const clouds = new THREE.Group();
  const cloudMat = new THREE.MeshBasicMaterial({ color: '#fff8ee', transparent: true, opacity: 0.88 });
  const specs = [
    [-95, 78, -20, 1.3],
    [15, 86, -80, 1.5],
    [120, 76, -45, 1.2],
    [-60, 84, -180, 1.4],
    [70, 82, -205, 1.6],
    [155, 79, -155, 1.1],
    [-130, 81, -130, 1.25],
  ];
  for (const [cx, cy, cz, sc] of specs) {
    const c = new THREE.Group();
    c.position.set(cx, cy, cz);
    const puffs = [
      [0, 0, 0, 8.5, 4.2, 6.2],
      [-6.5, -0.8, 1.2, 6.0, 3.2, 4.8],
      [7.2, -0.6, -0.8, 6.4, 3.4, 5.0],
      [1.5, 2.2, 0.5, 5.2, 3.2, 4.5],
    ];
    for (const [px, py, pz, sx, sy, sz] of puffs) {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), cloudMat);
      puff.position.set(px * sc, py * sc, pz * sc);
      puff.scale.set(sx * sc, sy * sc, sz * sc);
      c.add(puff);
    }
    clouds.add(c);
  }
  return clouds;
}

function createLamp(x, docZ) {
  const g = new THREE.Group();
  g.position.set(x, 0, tz(docZ));
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 6.2, 6), mat('#33404f', 0.6, 0.3));
  pole.position.y = 3.1;
  pole.castShadow = true;
  g.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.16, 0.16), mat('#33404f', 0.6, 0.3));
  arm.position.set(0.5, 6.1, 0);
  g.add(arm);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 8, 8),
    new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffcf70', emissiveIntensity: 0.7 })
  );
  bulb.position.set(1.0, 5.9, 0);
  g.add(bulb);
  return g;
}

// Stylized low-poly student NPC (Ajitha at the TEST marker)
function createGuideNPC(x, docZ) {
  const g = new THREE.Group();
  g.position.set(x, 0, tz(docZ));
  g.rotation.y = -Math.PI * 0.15;

  const skin = mat('#c88a65', 0.75);
  const kurta = mat('#9d7ec7', 0.85);
  const dupatta = mat('#f5f1fa', 0.9);
  const hair = mat('#1d1924', 0.85);

  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.65, 8), mat('#8668b3'));
  legs.position.y = 0.33;
  g.add(legs);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.05, 8), kurta);
  torso.position.y = 1.1;
  torso.castShadow = true;
  g.add(torso);

  const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.36), dupatta);
  scarf.position.y = 1.48;
  g.add(scarf);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 12), skin);
  head.position.y = 1.88;
  head.castShadow = true;
  g.add(head);

  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), hair);
  hairCap.position.set(0, 1.93, -0.03);
  g.add(hairCap);

  const pony = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.55, 8), hair);
  pony.position.set(0, 1.72, -0.34);
  pony.rotation.x = 0.35;
  g.add(pony);

  return g;
}

// ---------------------------------------------------------------------------
// Detailed Buildings: IDs 1, 2, 4, 14, and 7 (AI & DS)
// ---------------------------------------------------------------------------
function buildMainGate(b, colliders) {
  const group = new THREE.Group();
  group.position.set(b.x, 0, tz(b.z));

  const stone = mat('#e5d2b5', 0.85);
  const trim = mat('#324d73', 0.7);
  const gold = mat('#d99e36', 0.5, 0.25);

  // Left & Right arch pillars
  for (const sx of [-9.5, 9.5]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(4.2, 9.2, 4.2), stone);
    pillar.position.set(sx, 4.6, 0);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    group.add(pillar);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.9, 5.0), trim);
    cap.position.set(sx, 9.5, 0);
    group.add(cap);

    const base = new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.0, 5.0), trim);
    base.position.set(sx, 0.5, 0);
    group.add(base);

    addBoxCollider(colliders, b.x + sx, b.z, 4.8, 4.8, 'Gate Pillar');
  }

  // Overhead lintel + signage facing south AND north
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(23.5, 3.0, 3.8), stone);
  lintel.position.set(0, 8.6, 0);
  lintel.castShadow = true;
  group.add(lintel);

  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(25.0, 0.65, 4.6), gold);
  roofCap.position.set(0, 10.35, 0);
  group.add(roofCap);

  const signTex = makeGateSignTexture();
  const signMat = new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.5 });
  const signSouth = new THREE.Mesh(new THREE.PlaneGeometry(17.5, 2.9), signMat);
  signSouth.position.set(0, 8.6, 1.94);
  group.add(signSouth);

  const signNorth = new THREE.Mesh(new THREE.PlaneGeometry(17.5, 2.9), signMat);
  signNorth.position.set(0, 8.6, -1.94);
  signNorth.rotation.y = Math.PI;
  group.add(signNorth);

  // Security Cabin (east side of gate)
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.2, 5.2), mat('#efe0c8'));
  cabin.position.set(16.2, 2.1, -1.2);
  cabin.castShadow = true;
  group.add(cabin);
  const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.6, 6.2), trim);
  cabinRoof.position.set(16.2, 4.5, -1.2);
  group.add(cabinRoof);
  const cabinGlass = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.4, 5.35), mat('#4b759e', 0.25, 0.4));
  cabinGlass.position.set(16.2, 2.6, -1.2);
  group.add(cabinGlass);
  addBoxCollider(colliders, b.x + 16.2, b.z + 1.2, 5.8, 5.8, 'Security Cabin');

  // Raised barrier arm
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.6, 0.5), mat('#d99e36'));
  post.position.set(7.0, 0.8, -1.8);
  group.add(post);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 6.2), mat('#d9503a'));
  arm.position.set(7.0, 3.6, -1.8);
  arm.rotation.z = -1.1;
  group.add(arm);

  addFloatingLabel(group, b.id, b.shortName, 'Primary Spawn', 13.8, '#2b4a73', 14);
  return { group };
}

function buildAdminBlock(b, colliders) {
  const group = new THREE.Group();
  group.position.set(b.x, 0, tz(b.z));

  const wallMat = mat('#edd9bc', 0.85);
  const trimMat = mat('#324b73', 0.68);
  const roofMat = mat(b.roofColor, 0.72);
  const winTex = makeWindowGrid(58, 14, 14, 3, '#3c6794', '#f4e8d3');
  const winMat = new THREE.MeshStandardMaterial({ map: winTex, roughness: 0.45, metalness: 0.12 });

  // Main wide block
  const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, 13.5, b.d), wallMat);
  body.position.y = 6.75;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Side wing window panels (south & north faces; +Z in Three.js is South facing the gate)
  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(b.w - 4, 10.5), winMat);
  frontGlass.position.set(0, 7.2, b.d / 2 + 0.08);
  group.add(frontGlass);

  const backGlass = new THREE.Mesh(new THREE.PlaneGeometry(b.w - 4, 10.5), winMat);
  backGlass.position.set(0, 7.2, -b.d / 2 - 0.08);
  backGlass.rotation.y = Math.PI;
  group.add(backGlass);

  // Cornice & flat parapet roof
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(b.w + 1.8, 1.3, b.d + 1.8), trimMat);
  parapet.position.y = 14.1;
  parapet.castShadow = true;
  group.add(parapet);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.4, 0.4, b.d + 0.4), roofMat);
  roof.position.y = 14.8;
  group.add(roof);

  // Grand stepped south portico & columns
  const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(16, 1.4, 7.5), trimMat);
  porticoRoof.position.set(0, 7.6, b.d / 2 + 3.6);
  porticoRoof.castShadow = true;
  group.add(porticoRoof);

  const porticoBase = new THREE.Mesh(new THREE.BoxGeometry(16, 0.8, 7.5), mat('#c9bba6'));
  porticoBase.position.set(0, 0.4, b.d / 2 + 3.6);
  group.add(porticoBase);

  for (const cx of [-6.4, -2.2, 2.2, 6.4]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.58, 7.2, 10), mat('#f5ebd9'));
    col.position.set(cx, 3.8, b.d / 2 + 6.6);
    col.castShadow = true;
    group.add(col);
  }

  // Central Clock Tower (Landmark!)
  const tower = new THREE.Mesh(new THREE.BoxGeometry(12, 20, 12), wallMat);
  tower.position.set(0, 22, 4);
  tower.castShadow = true;
  group.add(tower);

  const towerTrim1 = new THREE.Mesh(new THREE.BoxGeometry(13.4, 1.1, 13.4), trimMat);
  towerTrim1.position.set(0, 31.8, 4);
  group.add(towerTrim1);

  const dome = new THREE.Mesh(new THREE.ConeGeometry(8.2, 6.5, 4), roofMat);
  dome.position.set(0, 35.4, 4);
  dome.rotation.y = Math.PI / 4;
  dome.castShadow = true;
  group.add(dome);

  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.45, 3.0, 8), mat('#e5a93c', 0.4, 0.5));
  finial.position.set(0, 39.8, 4);
  group.add(finial);

  // Clock faces (south, north, east, west) with animated hands synced to in-game clock!
  const clockTex = makeClockFaceTexture();
  const clockFaceMat = new THREE.MeshBasicMaterial({ map: clockTex });
  const clockHands = [];

  const faces = [
    { pos: [0, 25.5, 10.12], rotY: 0 },
    { pos: [0, 25.5, -2.12], rotY: Math.PI },
    { pos: [6.12, 25.5, 4], rotY: Math.PI / 2 },
    { pos: [-6.12, 25.5, 4], rotY: -Math.PI / 2 },
  ];

  for (const f of faces) {
    const faceHolder = new THREE.Group();
    faceHolder.position.set(...f.pos);
    faceHolder.rotation.y = f.rotY;

    const dial = new THREE.Mesh(new THREE.CircleGeometry(3.4, 28), clockFaceMat);
    faceHolder.add(dial);

    const hourPivot = new THREE.Group();
    hourPivot.position.z = 0.08;
    const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.85, 0.08), mat('#1b2838'));
    hourHand.position.y = 0.78;
    hourPivot.add(hourHand);
    faceHolder.add(hourPivot);

    const minPivot = new THREE.Group();
    minPivot.position.z = 0.14;
    const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.6, 0.08), mat('#c45b38'));
    minHand.position.y = 1.1;
    minPivot.add(minHand);
    faceHolder.add(minPivot);

    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), mat('#e5a93c'));
    pin.position.z = 0.18;
    faceHolder.add(pin);

    clockHands.push({ hourPivot, minPivot });
    group.add(faceHolder);
  }

  // Front Courtyard Circular Fountain (south of Admin at doc Z = 40 => local Three.js Z = +30)
  const fountain = new THREE.Group();
  fountain.position.set(0, 0, 30);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 7.6, 1.1, 24), mat('#d5c6af'));
  rim.position.y = 0.55;
  rim.receiveShadow = true;
  rim.castShadow = true;
  fountain.add(rim);

  const waterMat = new THREE.MeshStandardMaterial({
    color: '#46a8cf',
    roughness: 0.15,
    metalness: 0.25,
    emissive: '#1e5b78',
    emissiveIntensity: 0.25,
  });
  const water = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, 0.9, 24), waterMat);
  water.position.y = 0.6;
  fountain.add(water);

  const centerPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 3.2, 12), mat('#e6d9c5'));
  centerPedestal.position.y = 1.8;
  fountain.add(centerPedestal);

  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(2.5, 0.9, 0.8, 16), mat('#e6d9c5'));
  bowl.position.y = 3.2;
  fountain.add(bowl);

  const rippleRing = new THREE.Mesh(
    new THREE.RingGeometry(1.4, 1.75, 24),
    new THREE.MeshBasicMaterial({ color: '#d9f4ff', transparent: true, opacity: 0.7, side: THREE.DoubleSide })
  );
  rippleRing.rotation.x = -Math.PI / 2;
  rippleRing.position.y = 1.09;
  fountain.add(rippleRing);

  const jet = new THREE.Mesh(
    new THREE.ConeGeometry(0.42, 2.2, 10),
    new THREE.MeshStandardMaterial({ color: '#c8f1ff', transparent: true, opacity: 0.75, emissive: '#88d8f5', emissiveIntensity: 0.4 })
  );
  jet.position.y = 4.6;
  fountain.add(jet);

  group.add(fountain);
  addBoxCollider(colliders, b.x, b.z - 30, 14.4, 14.4, 'Fountain');

  // Courtyard benches
  for (const bx of [-16, 16]) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.75, 1.2), mat('#8a5a3c'));
    bench.position.set(bx, 0.38, 28);
    bench.castShadow = true;
    group.add(bench);
    addBoxCollider(colliders, b.x + bx, b.z - 28, 4.4, 1.4, 'Bench');
  }

  addBoxCollider(colliders, b.x, b.z, b.w + 0.6, b.d + 0.6, b.name);
  addFloatingLabel(group, b.id, b.shortName, 'Clock Tower · Hub', 44.5, '#2c4a75', 19);

  return { group, clockHands, rippleRing, jet };
}

function buildLibrary(b, colliders) {
  const group = new THREE.Group();
  group.position.set(b.x, 0, tz(b.z));

  const winTex = makeWindowGrid(b.d, b.h, 8, 3, '#396794', '#f4e8d3');
  const winMat = new THREE.MeshStandardMaterial({ map: winTex, roughness: 0.42, metalness: 0.14 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), mat(b.color));
  body.position.y = b.h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Large east reading-room curtain window facing campus avenue
  const eastGlass = new THREE.Mesh(new THREE.PlaneGeometry(b.d - 4, b.h - 4), winMat);
  eastGlass.position.set(b.w / 2 + 0.08, b.h / 2 + 0.3, 0);
  eastGlass.rotation.y = Math.PI / 2;
  group.add(eastGlass);

  const parapet = new THREE.Mesh(new THREE.BoxGeometry(b.w + 1.4, 1.1, b.d + 1.4), mat(b.roofColor));
  parapet.position.y = b.h + 0.5;
  group.add(parapet);

  // Entrance canopy on east side
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.7, 11), mat('#2d4d77'));
  canopy.position.set(b.w / 2 + 2.6, 5.2, 0);
  canopy.castShadow = true;
  group.add(canopy);
  for (const cz of [-4.6, 4.6]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 5.0, 8), mat('#f4ead9'));
    col.position.set(b.w / 2 + 4.8, 2.5, cz);
    group.add(col);
  }

  // Stylized rooftop Open Book Emblem (matches blueprint icon!)
  const bookGroup = new THREE.Group();
  bookGroup.position.set(2, b.h + 3.0, 0);
  bookGroup.rotation.y = Math.PI / 2;
  const coverMat = mat('#2a5d9e', 0.5);
  const pageMat = mat('#fffaf0', 0.85);
  const leftPage = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.55, 6.2), pageMat);
  leftPage.position.set(-2.3, 0.4, 0);
  leftPage.rotation.z = 0.25;
  bookGroup.add(leftPage);
  const rightPage = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.55, 6.2), pageMat);
  rightPage.position.set(2.3, 0.4, 0);
  rightPage.rotation.z = -0.25;
  bookGroup.add(rightPage);
  const spine = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.45, 6.8), coverMat);
  spine.position.y = -0.2;
  bookGroup.add(spine);
  group.add(bookGroup);

  // Outdoor notice board
  const boardPostL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.0, 0.3), mat('#5c412c'));
  boardPostL.position.set(b.w / 2 + 5.8, 1.5, -7.8);
  group.add(boardPostL);
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.2, 4.0), mat('#2d4a6e'));
  board.position.set(b.w / 2 + 5.8, 2.4, -7.8);
  group.add(board);
  const cork = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.7, 3.5), mat('#c89c68'));
  cork.position.set(b.w / 2 + 5.8, 2.4, -7.8);
  group.add(cork);

  addBoxCollider(colliders, b.x, b.z, b.w + 0.6, b.d + 0.6, b.name);
  addFloatingLabel(group, b.id, b.shortName, 'Detailed Exterior', b.h + 8.5, '#2b558a', 15);
  return { group };
}

function buildCanteen(b, colliders) {
  const group = new THREE.Group();
  group.position.set(b.x, 0, tz(b.z));

  const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), mat(b.color));
  body.position.y = b.h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Warm terracotta roof & bright awning facing south patio (+Z in Three.js)
  const roof = new THREE.Mesh(new THREE.BoxGeometry(b.w + 2.2, 1.1, b.d + 2.2), mat(b.roofColor));
  roof.position.y = b.h + 0.55;
  roof.castShadow = true;
  group.add(roof);

  const awning = new THREE.Mesh(new THREE.BoxGeometry(b.w + 1, 0.45, 5.5), mat('#d96e3b'));
  awning.position.set(0, 4.7, b.d / 2 + 2.4);
  awning.rotation.x = -0.22;
  awning.castShadow = true;
  group.add(awning);

  // Serving counter windows
  const counter = new THREE.Mesh(new THREE.BoxGeometry(30, 1.3, 1.8), mat('#8a5233'));
  counter.position.set(0, 1.2, b.d / 2 + 0.6);
  group.add(counter);
  const darkOpening = new THREE.Mesh(new THREE.BoxGeometry(28, 3.2, 0.5), mat('#352923'));
  darkOpening.position.set(0, 3.2, b.d / 2 + 0.1);
  group.add(darkOpening);

  // Outdoor patio deck & umbrella tables
  const patio = new THREE.Mesh(new THREE.BoxGeometry(46, 0.16, 17), mat('#d9ccb5', 0.9));
  patio.position.set(0, 0.08, b.d / 2 + 9.0);
  patio.receiveShadow = true;
  group.add(patio);

  const umbrellaColors = ['#d96e3b', '#e5a93c', '#2e7d8a', '#c94f47'];
  const tableCoords = [
    [-16, 15], [-7, 15], [7, 15], [16, 15],
    [-16, 22], [-7, 22], [7, 22], [16, 22],
  ];
  tableCoords.forEach(([tx, tz], i) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 3.2, 6), mat('#59493f'));
    pole.position.set(tx, 1.6, tz);
    group.add(pole);

    const tabletop = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.16, 10), mat('#f2e6d0'));
    tabletop.position.set(tx, 1.15, tz);
    tabletop.castShadow = true;
    group.add(tabletop);

    const canopy = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.2, 8), mat(umbrellaColors[i % umbrellaColors.length]));
    canopy.position.set(tx, 3.3, tz);
    canopy.castShadow = true;
    group.add(canopy);
  });

  addBoxCollider(colliders, b.x, b.z, b.w + 0.6, b.d + 0.6, b.name);
  addFloatingLabel(group, b.id, b.shortName, 'Social Hub · Exterior', b.h + 5.8, '#b84f2c', 14.5);
  return { group };
}

function buildAiDs(b, colliders) {
  const group = new THREE.Group();
  group.position.set(b.x, 0, tz(b.z));

  const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), mat(b.color, 0.72, 0.08));
  body.position.y = b.h / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Modern blue glass facade facing west toward campus avenue
  const glassTex = makeWindowGrid(b.d, b.h, 8, 3, '#1e6ca8', '#cbe2f5');
  const glassMat = new THREE.MeshStandardMaterial({
    map: glassTex,
    roughness: 0.25,
    metalness: 0.35,
    emissive: '#0c2f4d',
    emissiveIntensity: 0.22,
  });
  const westGlass = new THREE.Mesh(new THREE.PlaneGeometry(b.d - 3, b.h - 3.5), glassMat);
  westGlass.position.set(-b.w / 2 - 0.08, b.h / 2 + 0.4, 0);
  westGlass.rotation.y = -Math.PI / 2;
  group.add(westGlass);

  // Glowing cyan accent stripe
  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(b.w + 0.5, 0.55, b.d + 0.5),
    new THREE.MeshStandardMaterial({ color: '#3bc4e8', emissive: '#1d9bc2', emissiveIntensity: 0.65 })
  );
  stripe.position.y = b.h - 0.6;
  group.add(stripe);

  const parapet = new THREE.Mesh(new THREE.BoxGeometry(b.w + 1.2, 1.0, b.d + 1.2), mat(b.roofColor));
  parapet.position.y = b.h + 0.5;
  group.add(parapet);

  // Stylized rooftop Neural / AI Node Emblem (matches blueprint brain icon!)
  const emblem = new THREE.Group();
  emblem.position.set(0, b.h + 3.6, 0);
  const coreMat = new THREE.MeshStandardMaterial({
    color: '#3492db',
    emissive: '#1d64a8',
    emissiveIntensity: 0.5,
    roughness: 0.3,
  });
  const nodeGeo = new THREE.IcosahedronGeometry(0.95, 0);
  const offsets = [
    [0, 0, 0], [-2.2, 0.7, 1.3], [2.2, 0.6, 1.2], [-2.1, -0.5, -1.4],
    [2.1, -0.4, -1.3], [0, 1.8, 0], [0, -1.1, 1.9],
  ];
  offsets.forEach(([ox, oy, oz], idx) => {
    const n = new THREE.Mesh(nodeGeo, coreMat);
    n.position.set(ox, oy, oz);
    if (idx === 0) n.scale.setScalar(1.35);
    emblem.add(n);
    if (idx > 0) {
      const dir = new THREE.Vector3(ox, oy, oz);
      const link = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, dir.length(), 6), mat('#8bd8ff'));
      link.position.set(ox / 2, oy / 2, oz / 2);
      link.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      emblem.add(link);
    }
  });
  group.add(emblem);

  // Tech entrance canopy facing west
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.55, 10), mat('#1f4e78', 0.4, 0.3));
  canopy.position.set(-b.w / 2 - 2.6, 4.9, 0);
  canopy.castShadow = true;
  group.add(canopy);

  addBoxCollider(colliders, b.x, b.z, b.w + 0.6, b.d + 0.6, b.name);
  addFloatingLabel(group, b.id, b.shortName, 'Detailed Exterior', b.h + 9.0, '#1c639c', 15);
  return { group, aiEmblem: emblem };
}

// ---------------------------------------------------------------------------
// Simple Labelled Boxes for the other 12 buildings (with crisp ground layouts for 16 & 17)
// ---------------------------------------------------------------------------
function buildPlayground(b) {
  const group = new THREE.Group();
  group.position.set(b.x, 0, tz(b.z));

  const track = new THREE.Mesh(new THREE.BoxGeometry(b.w + 4, 0.12, b.d + 4), mat('#bf6f4b', 0.92));
  track.position.y = 0.06;
  track.receiveShadow = true;
  group.add(track);

  const turf = new THREE.Mesh(new THREE.BoxGeometry(b.w - 4, 0.16, b.d - 4), mat('#55a34b', 0.92));
  turf.position.y = 0.08;
  turf.receiveShadow = true;
  group.add(turf);

  const lineMat = mat('#f5f3ea', 0.9);
  const midLine = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, b.d - 6), lineMat);
  midLine.position.y = 0.19;
  group.add(midLine);

  const circle = new THREE.Mesh(new THREE.RingGeometry(4.6, 5.0, 28), lineMat);
  circle.rotation.x = -Math.PI / 2;
  circle.position.y = 0.19;
  group.add(circle);

  // Simple goal posts
  for (const sx of [-(b.w - 8) / 2, (b.w - 8) / 2]) {
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 0.35), lineMat);
    postL.position.set(sx, 1.6, -4.5);
    group.add(postL);
    const postR = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 0.35), lineMat);
    postR.position.set(sx, 1.6, 4.5);
    group.add(postR);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 9.35), lineMat);
    cross.position.set(sx, 3.2, 0);
    group.add(cross);
  }

  addFloatingLabel(group, b.id, b.shortName, 'Open Field', 9.0, '#3a7a36', 14.5);
  return { group };
}

function buildBusParking(b, colliders) {
  const group = new THREE.Group();
  group.position.set(b.x, 0, tz(b.z));

  const lot = new THREE.Mesh(new THREE.BoxGeometry(b.w, 0.14, b.d), mat('#555d66', 0.92));
  lot.position.y = 0.07;
  lot.receiveShadow = true;
  group.add(lot);

  // Painted yellow bay stripes + 5 simple boxy yellow buses
  const busYellow = mat('#ebb42a', 0.55);
  const glass = mat('#2a3b4f', 0.3, 0.3);
  const wheel = mat('#222428', 0.9);
  for (let i = 0; i < 5; i++) {
    const bx = -18 + i * 9;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 14), mat('#f2cf5e'));
    stripe.position.set(bx - 4.5, 0.17, 1);
    group.add(stripe);

    const bus = new THREE.Group();
    bus.position.set(bx, 0, 1);
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.8, 3.6, 11.2), busYellow);
    body.position.y = 2.4;
    body.castShadow = true;
    bus.add(body);
    const band = new THREE.Mesh(new THREE.BoxGeometry(3.9, 1.0, 10.6), glass);
    band.position.y = 3.0;
    bus.add(band);
    for (const wz of [-3.4, 3.4]) {
      for (const wx of [-1.85, 1.85]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.45, 10), wheel);
        w.rotation.z = Math.PI / 2;
        w.position.set(wx, 0.65, wz);
        bus.add(w);
      }
    }
    group.add(bus);
    addBoxCollider(colliders, b.x + bx, b.z - 1, 4.0, 11.4, 'College Bus');
  }

  // Pedestrian shelter on north edge (-Z in Three.js)
  const shelterRoof = new THREE.Mesh(new THREE.BoxGeometry(20, 0.4, 4.2), mat('#2f6ca8'));
  shelterRoof.position.set(0, 3.8, -9.2);
  shelterRoof.castShadow = true;
  group.add(shelterRoof);
  for (const sx of [-9, 0, 9]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.8, 6), mat('#cfd7e0'));
    p.position.set(sx, 1.9, -9.2);
    group.add(p);
  }

  addFloatingLabel(group, b.id, b.shortName, 'Transport Bay', 9.5, '#b88318', 15);
  return { group };
}

function buildSimpleBoxBuilding(b, colliders) {
  const group = new THREE.Group();
  group.position.set(b.x, 0, tz(b.z));

  const box = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), mat(b.color, 0.86));
  box.position.y = b.h / 2;
  box.castShadow = true;
  box.receiveShadow = true;
  group.add(box);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.8, 0.9, b.d + 0.8), mat(b.roofColor, 0.78));
  roof.position.y = b.h + 0.45;
  group.add(roof);

  // Subtle recessed door plate on the face matching door.dir
  const doorMat = mat('#2c3c4f', 0.6);
  const doorW = 6;
  const doorH = 4.2;
  const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(doorW, doorH, 0.4), doorMat);
  if (b.door.dir === 'E') {
    doorMesh.rotation.y = Math.PI / 2;
    doorMesh.position.set(b.w / 2 + 0.1, doorH / 2, 0);
  } else if (b.door.dir === 'W') {
    doorMesh.rotation.y = Math.PI / 2;
    doorMesh.position.set(-b.w / 2 - 0.1, doorH / 2, 0);
  } else {
    doorMesh.position.set(0, doorH / 2, b.d / 2 + 0.1);
  }
  group.add(doorMesh);

  addBoxCollider(colliders, b.x, b.z, b.w + 0.4, b.d + 0.4, b.name);
  addFloatingLabel(group, b.id, b.shortName, b.code, b.h + 4.8, '#384c63', 14);
  return { group };
}

export function buildCampusScene(scene) {
  const colliders = [];
  const animated = {
    clockHands: [],
    rippleRing: null,
    jet: null,
    aiEmblem: null,
    markerRings: [],
    checkpointBeacons: [],
    doorPads: [],
    npcs: [], // Rigged CC0 GLB NPC instances with AnimationMixer
    walkers: [], // Ambient walking students patrolling sidewalks
    sky: null,
    clouds: null,
  };

  // Gradient sky dome & soft drifting low-poly clouds
  const sky = createSkyDome();
  scene.add(sky.mesh);
  animated.sky = sky;

  const clouds = createCloudsGroup();
  scene.add(clouds);
  animated.clouds = clouds;

  // Ground plane
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(520, 420), mat('#71a65c', 0.95));
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(18, 0, tz(108));
  ground.receiveShadow = true;
  scene.add(ground);

  // Roads (orthogonal grid matching 2D blueprint)
  const asphaltMat = mat('#40464f', 0.92);
  const sidewalkMat = mat('#d6ccb8', 0.9);
  const dashMat = mat('#f5eedc', 0.85);

  for (const r of ROADS) {
    // Sidewalk apron underneath slightly wider & thinner
    const walk = new THREE.Mesh(new THREE.BoxGeometry(r.w + 2.6, 0.04, r.d + 2.6), sidewalkMat);
    walk.position.set(r.x, 0.02, tz(r.z));
    walk.receiveShadow = true;
    scene.add(walk);

    const road = new THREE.Mesh(new THREE.BoxGeometry(r.w, 0.06, r.d), asphaltMat);
    road.position.set(r.x, 0.03, tz(r.z));
    road.receiveShadow = true;
    scene.add(road);

    // Center dashed lane markings
    const len = r.axis === 'x' ? r.w : r.d;
    const count = Math.floor(len / 12);
    for (let i = 0; i < count; i++) {
      const offset = -len / 2 + 6 + i * 12;
      const dash = new THREE.Mesh(
        new THREE.BoxGeometry(r.axis === 'x' ? 4.5 : 0.28, 0.03, r.axis === 'z' ? 4.5 : 0.28),
        dashMat
      );
      dash.position.set(r.axis === 'x' ? r.x + offset : r.x, 0.068, tz(r.axis === 'z' ? r.z + offset : r.z));
      scene.add(dash);
    }
  }

  // Central promenade from Main Gate (0, 0) to Admin Courtyard (0, 56) & North to Canteen (0, 134)
  const southProm = new THREE.Mesh(new THREE.BoxGeometry(10, 0.07, 56), mat('#e3d7c3', 0.9));
  southProm.position.set(0, 0.035, tz(29));
  southProm.receiveShadow = true;
  scene.add(southProm);

  const plaza = new THREE.Mesh(new THREE.BoxGeometry(46, 0.075, 28), mat('#e8dcc6', 0.9));
  plaza.position.set(0, 0.038, tz(41));
  plaza.receiveShadow = true;
  scene.add(plaza);

  const midWalk = new THREE.Mesh(new THREE.BoxGeometry(8, 0.07, 54), mat('#e3d7c3', 0.9));
  midWalk.position.set(0, 0.035, tz(110));
  midWalk.receiveShadow = true;
  scene.add(midWalk);

  // Safe crosswalks
  addZebraCrossing(scene, 0, -5, 9, 3.2, 0);
  addZebraCrossing(scene, 0, 15, 9, 3.2, Math.PI / 2);
  addZebraCrossing(scene, 0, 108, 7.5, 3.0, Math.PI / 2);
  addZebraCrossing(scene, -65, 75, 8.5, 3.0, 0);
  addZebraCrossing(scene, 65, 35, 8.5, 3.0, 0);
  addZebraCrossing(scene, 116, 15, 8.5, 3.0, 0);

  // Compound perimeter boundary wall
  const wallH = 3.2;
  const wallMat = mat('#e3d4bb', 0.88);
  const { minX, maxX, minZ, maxZ } = WORLD_BOUNDS;
  const spanX = maxX - minX;
  const spanZ = maxZ - minZ;

  // North, West, East full walls; South split around Main Gate
  const northWall = new THREE.Mesh(new THREE.BoxGeometry(spanX, wallH, 1.2), wallMat);
  northWall.position.set((minX + maxX) / 2, wallH / 2, tz(maxZ));
  scene.add(northWall);

  const westWall = new THREE.Mesh(new THREE.BoxGeometry(1.2, wallH, spanZ), wallMat);
  westWall.position.set(minX, wallH / 2, tz((minZ + maxZ) / 2));
  scene.add(westWall);

  const eastWall = new THREE.Mesh(new THREE.BoxGeometry(1.2, wallH, spanZ), wallMat);
  eastWall.position.set(maxX, wallH / 2, tz((minZ + maxZ) / 2));
  scene.add(eastWall);

  const southLeftW = -12 - minX;
  const southLeft = new THREE.Mesh(new THREE.BoxGeometry(southLeftW, wallH, 1.2), wallMat);
  southLeft.position.set(minX + southLeftW / 2, wallH / 2, tz(0));
  scene.add(southLeft);

  const southRightW = maxX - 18.8;
  const southRight = new THREE.Mesh(new THREE.BoxGeometry(southRightW, wallH, 1.2), wallMat);
  southRight.position.set(18.8 + southRightW / 2, wallH / 2, tz(0));
  scene.add(southRight);

  // Exterior road outside Main Gate for context
  const outerRoad = new THREE.Mesh(new THREE.BoxGeometry(440, 0.05, 14), asphaltMat);
  outerRoad.position.set(18, 0.025, tz(-10));
  scene.add(outerRoad);

  // Build all 17 locations
  for (const b of BUILDINGS) {
    let built;
    if (b.id === 1) built = buildMainGate(b, colliders);
    else if (b.id === 2) built = buildAdminBlock(b, colliders);
    else if (b.id === 4) built = buildLibrary(b, colliders);
    else if (b.id === 7) built = buildAiDs(b, colliders);
    else if (b.id === 14) built = buildCanteen(b, colliders);
    else if (b.id === 16) built = buildPlayground(b);
    else if (b.id === 17) built = buildBusParking(b, colliders);
    else built = buildSimpleBoxBuilding(b, colliders);

    scene.add(built.group);
    if (built.clockHands) animated.clockHands = built.clockHands;
    if (built.rippleRing) animated.rippleRing = built.rippleRing;
    if (built.jet) animated.jet = built.jet;
    if (built.aiEmblem) animated.aiEmblem = built.aiEmblem;

    // Exterior door trigger pad
    if (b.door) {
      const pad = new THREE.Mesh(
        new THREE.RingGeometry(1.5, 2.05, 24),
        new THREE.MeshBasicMaterial({
          color: b.detailed ? '#e08b36' : '#6f8ea8',
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.78,
        })
      );
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(b.door.x, 0.12, tz(b.door.z));
      scene.add(pad);
      animated.doorPads.push({ mesh: pad, building: b });
    }
  }

  // Save Checkpoints (CP01 – CP05)
  for (const cp of CHECKPOINTS) {
    const holder = new THREE.Group();
    holder.position.set(cp.x, 0, tz(cp.z));

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.6, 2.15, 24),
      new THREE.MeshBasicMaterial({ color: '#1da89c', side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.13;
    holder.add(ring);

    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.62, 0),
      new THREE.MeshStandardMaterial({
        color: '#2dd4c5',
        emissive: '#14857a',
        emissiveIntensity: 0.75,
        roughness: 0.2,
      })
    );
    crystal.position.y = 2.0;
    holder.add(crystal);

    const label = addFloatingLabel(holder, cp.id, 'Save Point', cp.name, 4.1, '#167a72', 8.5);
    label.scale.set(8.5, 2.1, 1);

    scene.add(holder);
    animated.checkpointBeacons.push({ cp, crystal, ring });
  }

  // Dynamic Active Story Mission Beacon (moves to current mission target across Years 1–4)
  const activeBeacon = new THREE.Group();
  activeBeacon.position.set(-78, 0, tz(35));

  const markerRing = new THREE.Mesh(
    new THREE.RingGeometry(1.9, 2.55, 28),
    new THREE.MeshBasicMaterial({ color: '#f0b129', side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
  );
  markerRing.rotation.x = -Math.PI / 2;
  markerRing.position.y = 0.16;
  activeBeacon.add(markerRing);

  const markerDiamond = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.85, 0),
    new THREE.MeshStandardMaterial({
      color: '#ffca47',
      emissive: '#c98208',
      emissiveIntensity: 0.9,
      roughness: 0.18,
    })
  );
  markerDiamond.position.y = 3.9;
  activeBeacon.add(markerDiamond);

  const pillarBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.95, 16, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: '#f2b838', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false })
  );
  pillarBeam.position.y = 8;
  activeBeacon.add(pillarBeam);

  scene.add(activeBeacon);
  animated.activeBeacon = activeBeacon;
  animated.markerRings.push({ ring: markerRing, diamond: markerDiamond });

  // Rigged CC0 GLB Cast NPCs placed naturally across campus with distinct outfits & animations
  // (All 6 cast members: Mathi, Prink, Keerthi, Ajitha, Gopal, Santa)
  const npcPlacements = [
    { id: 'ajitha', x: -11, z: 45, yaw: -0.35, anim: 'idle', isAmbient: false },   // Admin Courtyard
    { id: 'keerthi', x: -7, z: 130, yaw: 0.4, anim: 'sit', isAmbient: false },     // Canteen seating
    { id: 'gopal', x: -30, z: 189, yaw: 0.25, anim: 'talk', isAmbient: false },    // Hostel Mess
    { id: 'santa', x: 16, z: 10, yaw: -0.5, anim: 'idle', isAmbient: false },      // Main Gate / Bus side
    // Extra ambient chatting pairs (hidden automatically on Low graphics if desired)
    { id: 'mathi', x: 19, z: 42, yaw: 0.9, anim: 'talk', isAmbient: true },
    { id: 'prink', x: 20.8, z: 43.3, yaw: -2.2, anim: 'idle', isAmbient: true },
    { id: 'gopal', x: -12, z: 127.5, yaw: 1.0, anim: 'talk', isAmbient: true },
    { id: 'ajitha', x: -10.3, z: 128.6, yaw: -2.15, anim: 'idle', isAmbient: true },
  ];

  for (const spot of npcPlacements) {
    const holder = new THREE.Group();
    holder.position.set(spot.x, 0, tz(spot.z));
    holder.rotation.y = spot.yaw;
    scene.add(holder);

    loadRiggedCharacter(spot.id, spot.anim)
      .then((ch) => {
        holder.add(ch.group);
        animated.npcs.push({
          ...ch,
          holder,
          worldX: spot.x,
          worldZ: spot.z,
          isAmbient: spot.isAmbient,
        });
      })
      .catch((err) => {
        console.warn(`[VI Graduates] NPC GLB load failed for ${spot.id}, using fallback.`, err);
        holder.add(createGuideNPC(0, 0));
      });
  }

  // Two ambient strolling students along clear walkways (walk clip, smooth turns)
  const walkerDefs = [
    { id: 'santa', x1: 3.4, z1: 21, x2: 3.4, z2: 49, speed: 2.15 },
    { id: 'keerthi', x1: -71, z1: 44, x2: -71, z2: 96, speed: 2.05 },
  ];
  for (const w of walkerDefs) {
    const holder = new THREE.Group();
    holder.position.set(w.x1, 0, tz(w.z1));
    scene.add(holder);

    loadRiggedCharacter(w.id, 'walk')
      .then((ch) => {
        holder.add(ch.group);
        ch.mixer.timeScale = (w.speed / 2.65) * 1.333;
        animated.walkers.push({
          ...ch,
          holder,
          x: w.x1,
          z: w.z1,
          x1: w.x1, z1: w.z1,
          x2: w.x2, z2: w.z2,
          toEnd: true,
          speed: w.speed,
          yaw: 0,
        });
      })
      .catch((err) => {
        console.warn(`[VI Graduates] Walker GLB load failed for ${w.id}.`, err);
      });
  }

  // Campus benches along walkways, plazas, and building fronts
  const benchSpots = [
    [-4.2, 24, Math.PI / 2], [4.2, 24, -Math.PI / 2],
    [-4.2, 34, Math.PI / 2], [4.2, 34, -Math.PI / 2],
    [-19, 44, 0], [19, 48, Math.PI],
    [-75, 68, Math.PI / 2], [-75, 82, Math.PI / 2], // Library
    [75, 29, -Math.PI / 2], [75, 41, -Math.PI / 2], // AI & DS
    [-12, 121, 0], [12, 121, 0],                    // Canteen
    [122, 202, Math.PI / 2], [122, 210, Math.PI / 2], // Playground sideline
  ];
  for (const [bx, bz, rotY] of benchSpots) {
    scene.add(createBench(bx, bz, rotY, colliders));
  }

  // Reusable stylized trees & lamps along avenues & perimeter
  const treeSpots = [
    [-22, 26], [-28, 36], [-28, 48], [22, 26], [28, 36], [28, 48],
    [-40, 26], [40, 26], [-40, 88], [40, 88], [-40, 128], [40, 128],
    [-55, 42], [-55, 65], [-55, 95], [-55, 140], [-55, 170],
    [55, 42], [55, 65], [55, 95], [55, 140], [55, 170],
    [-136, 35], [-136, 80], [-136, 125], [-136, 165],
    [136, 40], [136, 85], [136, 130], [136, 165],
    [-80, 199], [-5, 199], [28, 199], [105, 199],
    [-35, 6], [-65, 6], [-100, 6], [45, 6], [80, 6],
    [-18, 92], [18, 92], [-26, 145], [26, 145],
    // Additional warm canopy trees around plazas, lawns, library, canteen & bus side
    [-14, 24], [14, 24], [-35, 58], [35, 58],
    [-77, 52], [-77, 94], [-77, 134],
    [77, 52], [77, 88], [77, 122], [77, 158],
    [-24, 124], [24, 124], [-42, 162], [42, 162],
    [116, 19], [176, 19], [184, 176],
  ];
  treeSpots.forEach(([tx, tz], i) => {
    scene.add(createTree(tx, tz, 0.88 + (i % 3) * 0.16, i));
  });

  const lampSpots = [
    [-5.5, 20], [5.5, 20], [-5.5, 36], [5.5, 36],
    [-59, 45], [-59, 95], [-59, 145],
    [59, 45], [59, 95], [59, 145],
    [-16, 114], [16, 114],
  ];
  lampSpots.forEach(([lx, lz]) => scene.add(createLamp(lx, lz)));

  return { colliders, animated };
}
