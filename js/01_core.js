let qualityLevel = 'high';
const canvas = document.getElementById('gameCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;

const scene = new THREE.Scene();
function makeSkyTexture() {
  const c = document.createElement('canvas'); c.width = 16; c.height = 256; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#0d1628'); gr.addColorStop(.4, '#243756'); gr.addColorStop(.67, '#805947'); gr.addColorStop(1, '#1d1715');
  g.fillStyle = gr; g.fillRect(0, 0, 16, 256);
  const t = new THREE.CanvasTexture(c); if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding; return t;
}
scene.background = makeSkyTexture();
scene.fog = new THREE.Fog(0x343c46, 50, 145);

const camera = new THREE.PerspectiveCamera(68, 1, .04, 320);
camera.rotation.order = 'YXZ';
scene.add(camera);

scene.add(new THREE.HemisphereLight(0xaac2dc, 0x33261d, .58));
const sun = new THREE.DirectionalLight(0xffd6a2, 1.0);
sun.position.set(20, 30, 18); sun.castShadow = true;
sun.shadow.camera.near = 2; sun.shadow.camera.far = 110;
sun.shadow.camera.left = -36; sun.shadow.camera.right = 36; sun.shadow.camera.top = 36; sun.shadow.camera.bottom = -36;
sun.shadow.bias = -.0008; scene.add(sun, sun.target);
const rim = new THREE.DirectionalLight(0x7da2d6, .32); rim.position.set(-18, 12, -16); scene.add(rim);

function applyQuality() {
  if (qualityLevel === 'high') { renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7)); renderer.shadowMap.enabled = true; sun.shadow.mapSize.set(1024, 1024); }
  else if (qualityLevel === 'medium') { renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25)); renderer.shadowMap.enabled = true; sun.shadow.mapSize.set(512, 512); }
  else { renderer.setPixelRatio(1); renderer.shadowMap.enabled = false; }
  if (sun.shadow.map && sun.shadow.map.dispose) sun.shadow.map.dispose();
  sun.shadow.map = null;
}

function makeGroundTexture() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#655f57'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2400; i++) { const v = 76 + Math.floor(Math.random() * 48); g.fillStyle = `rgba(${v},${v - 5},${v - 11},.24)`; g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, 2 + Math.random() * 6, 0, Math.PI * 2); g.fill(); }
  g.strokeStyle = 'rgba(32,28,24,.48)'; g.lineWidth = 3;
  for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(512, i * 128); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(46, 46);
  if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding; return t;
}
function makeWoodTexture(base) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = base || '#744722'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 80; i++) { g.strokeStyle = `rgba(${40 + Math.random() * 32},${22 + Math.random() * 16},8,${.2 + Math.random() * .2})`; g.lineWidth = 1 + Math.random() * 2; const y = Math.random() * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(70, y + (Math.random() - .5) * 12, 180, y + (Math.random() - .5) * 12, 256, y); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding; return t;
}
function makeStoneTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#6c7278'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { const v = 78 + Math.floor(Math.random() * 55); g.fillStyle = `rgba(${v},${v + 3},${v + 6},.22)`; g.fillRect(Math.random() * 256, Math.random() * 256, 3 + Math.random() * 6, 2 + Math.random() * 5); }
  g.strokeStyle = 'rgba(28,30,34,.56)'; g.lineWidth = 3;
  for (let y = 0; y < 4; y++) { g.beginPath(); g.moveTo(0, y * 64); g.lineTo(256, y * 64); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (THREE.sRGBEncoding) t.encoding = THREE.sRGBEncoding; return t;
}
const woodTex = makeWoodTexture('#744722'), darkWoodTex = makeWoodTexture('#4c2d16'), stoneTex = makeStoneTexture();
const MAT = {
  ground: new THREE.MeshStandardMaterial({ map: makeGroundTexture(), roughness: .94, metalness: .02 }),
  skin: new THREE.MeshStandardMaterial({ color: 0xe6b98f, roughness: .7 }),
  redCoat: new THREE.MeshStandardMaterial({ color: 0xa3221a, roughness: .78 }),
  greenCoat: new THREE.MeshStandardMaterial({ color: 0x2f5a3c, roughness: .8 }),
  navy: new THREE.MeshStandardMaterial({ color: 0x223149, roughness: .82 }),
  black: new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: .5 }),
  white: new THREE.MeshStandardMaterial({ color: 0xece6da, roughness: .72 }),
  brass: new THREE.MeshStandardMaterial({ color: 0xd4a23c, roughness: .3, metalness: .82 }),
  steel: new THREE.MeshStandardMaterial({ color: 0xc2ccd6, roughness: .26, metalness: .86 }),
  darkSteel: new THREE.MeshStandardMaterial({ color: 0x48515c, roughness: .38, metalness: .78 }),
  wood: new THREE.MeshStandardMaterial({ map: woodTex, roughness: .74, metalness: .02 }),
  darkWood: new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: .78, metalness: .02 }),
  stone: new THREE.MeshStandardMaterial({ map: stoneTex, roughness: .9, metalness: .04 }),
  stoneDark: new THREE.MeshStandardMaterial({ color: 0x555c63, roughness: .92 }),
  roof: new THREE.MeshStandardMaterial({ color: 0x5a241c, roughness: .85 }),
  tent: new THREE.MeshStandardMaterial({ color: 0xbfb18f, roughness: .9, side: THREE.DoubleSide }),
  zombieSkin: new THREE.MeshStandardMaterial({ color: 0x7ca066, roughness: .86 }),
  zombieDark: new THREE.MeshStandardMaterial({ color: 0x4f6b40, roughness: .86 }),
  zombieCloth: new THREE.MeshStandardMaterial({ color: 0x3f4739, roughness: .92 }),
  fire: new THREE.MeshBasicMaterial({ color: 0xff8a2b }),
  fireCore: new THREE.MeshBasicMaterial({ color: 0xffe896 }),
  barricadeWood: new THREE.MeshStandardMaterial({ color: 0x805228, roughness: .78 }),
  supplyGlow: new THREE.MeshBasicMaterial({ color: 0x7dffb0, transparent: true, opacity: .3, side: THREE.DoubleSide }),
  nestGlow: new THREE.MeshBasicMaterial({ color: 0xff4a2a, transparent: true, opacity: .45, side: THREE.DoubleSide }),
  interactGlow: new THREE.MeshBasicMaterial({ color: 0x7fe4ff, transparent: true, opacity: .45, side: THREE.DoubleSide })
};
const geoCache = {};
function boxGeo(w, h, d) { const k = 'b' + w + '_' + h + '_' + d; return geoCache[k] || (geoCache[k] = new THREE.BoxGeometry(w, h, d)); }
function cylGeo(rt, rb, h, s = 10) { const k = 'c' + rt + '_' + rb + '_' + h + '_' + s; return geoCache[k] || (geoCache[k] = new THREE.CylinderGeometry(rt, rb, h, s)); }
function sphGeo(r, ws = 10, hs = 8) { const k = 's' + r + '_' + ws + '_' + hs; return geoCache[k] || (geoCache[k] = new THREE.SphereGeometry(r, ws, hs)); }
function coneGeo(r, h, s = 8) { const k = 'k' + r + '_' + h + '_' + s; return geoCache[k] || (geoCache[k] = new THREE.ConeGeometry(r, h, s)); }
function setShadow(o) { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); }

const worldGroup = new THREE.Group();
scene.add(worldGroup);

function clearWorld() {
  while (worldGroup.children.length) worldGroup.remove(worldGroup.children[0]);
  terrainPlats = []; terrainRamps = []; colliders = [];
  braziers = []; flags = []; nests = []; campBars = []; supplyPoints = []; cannons = []; interactables = []; rescueNpcs = [];
  defenseBarricade = null;
  if (typeof enemies !== 'undefined') {
    for (let i = enemies.length - 1; i >= 0; i--) removeEnemyAt(i);
  }
  if (typeof allies !== 'undefined') {
    for (const a of allies) scene.remove(a.mesh.group);
    allies.length = 0;
  }
  if (typeof projectiles !== 'undefined') {
    for (const p of projectiles) scene.remove(p.mesh);
    projectiles.length = 0;
  }
  if (typeof particles !== 'undefined') {
    for (const p of particles) scene.remove(p.mesh);
    particles.length = 0; particleCount = 0;
  }
  if (typeof fireZones !== 'undefined') {
    for (const f of fireZones) scene.remove(f.group);
    fireZones.length = 0;
  }
  if (typeof pickups !== 'undefined') {
    for (const p of pickups) scene.remove(p.group);
    pickups.length = 0;
  }
}