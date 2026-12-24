function addVisualBox(x, y, z, w, h, d, mat, rot = 0) {
  const m = new THREE.Mesh(boxGeo(w, h, d), mat);
  m.position.set(x, y + h / 2, z); m.rotation.y = rot; setShadow(m); worldGroup.add(m); return m;
}
function buildPlatform(x, z, w, d, h) {
  if (h <= 0.05) return;
  const base = new THREE.Mesh(boxGeo(w, h, d), MAT.stone);
  base.position.set(x, h / 2, z); setShadow(base); base.receiveShadow = true; worldGroup.add(base);
  const top = new THREE.Mesh(boxGeo(w + 0.15, 0.1, d + 0.15), MAT.stoneDark);
  top.position.set(x, h + 0.01, z); top.receiveShadow = true; worldGroup.add(top);
}
function buildStairRamp(x, z, w, d, axis, dir, h0, h1) {
  const len = axis === 'z' ? d : w;
  const steps = Math.max(4, Math.round(Math.abs(h1 - h0) / 0.25) + 4);
  const stepLen = len / steps;
  for (let i = 0; i < steps; i++) {
    let cx = x, cz = z, t;
    if (axis === 'z') {
      const z1 = z - d / 2;
      cz = z1 + (i + 0.5) * stepLen;
      t = (cz - z1) / d;
    } else {
      const x1 = x - w / 2;
      cx = x1 + (i + 0.5) * stepLen;
      t = (cx - x1) / w;
    }
    if (dir < 0) t = 1 - t;
    const sh = Math.max(0.08, h0 + (h1 - h0) * t);
    const geoW = axis === 'z' ? w : stepLen + 0.04;
    const geoD = axis === 'z' ? stepLen + 0.04 : d;
    const step = new THREE.Mesh(boxGeo(geoW, sh, geoD), MAT.stone);
    step.position.set(cx, sh / 2, cz);
    setShadow(step); step.receiveShadow = true; worldGroup.add(step);
  }
}
function makeElevated(x, z, w, d, h) {
  addPlat(x, z, w, d, h);
  buildPlatform(x, z, w, d, h);
}
function makeRamp(x, z, w, d, axis, dir, h0, h1) {
  addRamp(x, z, w, d, axis, dir, h0, h1);
  buildStairRamp(x, z, w, d, axis, dir, h0, h1);
}
function addWall(x, z, w, h, d, rot = 0, crenels = true) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(boxGeo(w, h, d), MAT.stone); m.position.y = h / 2; g.add(m);
  if (crenels) {
    const cnt = Math.max(3, Math.floor(w / 1.8)), step = w / cnt;
    for (let i = 0; i < cnt; i += 2) {
      const c = new THREE.Mesh(boxGeo(step * .55, .55, d * .9), MAT.stone);
      c.position.set(-w / 2 + (i + .5) * step, h + .27, 0); g.add(c);
    }
  }
  g.position.set(x, 0, z); g.rotation.y = rot; setShadow(g); worldGroup.add(g);
  const cw = Math.abs(Math.cos(rot)) * w + Math.abs(Math.sin(rot)) * d;
  const cd = Math.abs(Math.sin(rot)) * w + Math.abs(Math.cos(rot)) * d;
  addBoxCollider(x, z, cw, cd, h + 0.5);
}
function addHouse(x, z, w = 7, d = 6, h = 3.6, rot = 0) {
  const y0 = getTerrainHeight(x, z);
  const g = new THREE.Group();
  const base = new THREE.Mesh(boxGeo(w, h, d), MAT.stone); base.position.y = h / 2; g.add(base);
  [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach(([px, pz]) => {
    const post = new THREE.Mesh(boxGeo(.18, h + .3, .18), MAT.darkWood); post.position.set(px, (h + .3) / 2, pz); g.add(post);
  });
  const rl = new THREE.Mesh(boxGeo(w * .62, .12, d + .4), MAT.roof); rl.position.set(-w * .25, h + .6, 0); rl.rotation.z = .45;
  const rr = new THREE.Mesh(boxGeo(w * .62, .12, d + .4), MAT.roof); rr.position.set(w * .25, h + .6, 0); rr.rotation.z = -.45;
  const door = new THREE.Mesh(boxGeo(1.1, 2, .12), MAT.darkWood); door.position.set(0, 1, d / 2 + .06);
  const win1 = new THREE.Mesh(boxGeo(1.0, 1.0, .12), MAT.black); win1.position.set(-w * .3, 2.1, d / 2 + .06);
  const win2 = win1.clone(); win2.position.x = w * .3;
  g.add(rl, rr, door, win1, win2);
  g.position.set(x, y0, z); g.rotation.y = rot; setShadow(g); worldGroup.add(g);
  const cw = Math.abs(Math.cos(rot)) * w + Math.abs(Math.sin(rot)) * d;
  const cd = Math.abs(Math.sin(rot)) * w + Math.abs(Math.cos(rot)) * d;
  addBoxCollider(x, z, cw * 0.9, cd * 0.9, h + 0.8, y0);
}
function addCrate(x, z, size = 1.1, rot = .2) {
  const y0 = getTerrainHeight(x, z);
  const g = new THREE.Group();
  const body = new THREE.Mesh(boxGeo(size, size, size), MAT.wood); body.position.y = size / 2; g.add(body);
  const t = .08;
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const p = new THREE.Mesh(boxGeo(t, size, t), MAT.darkWood); p.position.set(sx * size / 2, size / 2, sz * size / 2); g.add(p);
  });
  g.position.set(x, y0, z); g.rotation.y = rot; setShadow(g); worldGroup.add(g);
  addBoxCollider(x, z, size * 0.92, size * 0.92, size, y0);
}
function addBarrel(x, z) {
  const y0 = getTerrainHeight(x, z);
  const g = new THREE.Group();
  const mid = new THREE.Mesh(cylGeo(.44, .44, .44, 12), MAT.wood); mid.position.y = .5;
  const top = new THREE.Mesh(cylGeo(.37, .43, .3, 12), MAT.wood); top.position.y = .87;
  const bot = new THREE.Mesh(cylGeo(.43, .37, .3, 12), MAT.wood); bot.position.y = .15;
  g.add(mid, top, bot);
  g.position.set(x, y0, z); setShadow(g); worldGroup.add(g);
  addCylCollider(x, z, .46, 1.05, y0);
}
function addBrazier(x, z) {
  const y0 = getTerrainHeight(x, z);
  const g = new THREE.Group();
  const base = new THREE.Mesh(cylGeo(.26, .32, .16, 8), MAT.darkSteel); base.position.y = .08;
  const stand = new THREE.Mesh(cylGeo(.09, .14, 1.05, 8), MAT.darkSteel); stand.position.y = .65;
  const bowl = new THREE.Mesh(cylGeo(.38, .22, .24, 10), MAT.darkSteel); bowl.position.y = 1.22;
  const flame = new THREE.Mesh(coneGeo(.18, .52, 6), MAT.fire); flame.position.y = 1.6;
  const core = new THREE.Mesh(coneGeo(.1, .34, 6), MAT.fireCore); core.position.y = 1.5;
  g.add(base, stand, bowl, flame, core); g.position.set(x, y0, z); setShadow(g); worldGroup.add(g);
  braziers.push({ flame, core, x, z, y: y0 });
  addCylCollider(x, z, .38, 1.2, y0);
}
function addFlag(x, z, poleH = 5.2) {
  const y0 = getTerrainHeight(x, z);
  const g = new THREE.Group();
  const pole = new THREE.Mesh(cylGeo(.06, .08, poleH, 8), MAT.darkWood); pole.position.y = poleH / 2;
  const finial = new THREE.Mesh(coneGeo(.09, .24, 6), MAT.brass); finial.position.y = poleH + .12;
  g.add(pole, finial); g.position.set(x, y0, z); setShadow(g); worldGroup.add(g);
}
function addDeadTree(x, z) {
  const y0 = getTerrainHeight(x, z);
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(cylGeo(.16, .32, 3.8, 7), MAT.darkWood); trunk.position.y = 1.9; g.add(trunk);
  g.position.set(x, y0, z); setShadow(g); worldGroup.add(g);
  addCylCollider(x, z, .35, 2.2, y0);
}
function addGrave(x, z, rot = 0, scale = 1) {
  const y0 = getTerrainHeight(x, z);
  const g = new THREE.Group();
  const stone = new THREE.Mesh(boxGeo(.62, .95, .16), MAT.stone); stone.position.y = .48;
  const top = new THREE.Mesh(cylGeo(.31, .31, .16, 8), MAT.stone); top.rotation.x = Math.PI / 2; top.position.y = .96;
  g.add(stone, top); g.position.set(x, y0, z); g.rotation.y = rot; g.scale.setScalar(scale); setShadow(g); worldGroup.add(g);
  addBoxCollider(x, z, .7, .45, 1.0, y0);
}
function addBarricadeDeco(x, z, rot = 0) {
  const y0 = getTerrainHeight(x, z);
  const g = new THREE.Group();
  const beam = new THREE.Mesh(boxGeo(2.6, .24, .24), MAT.wood); beam.position.y = .78; beam.rotation.z = .2; g.add(beam);
  [-1, 1].forEach(sx => {
    const l1 = new THREE.Mesh(boxGeo(.14, 1.25, .14), MAT.darkWood); l1.position.set(sx, .56, .34); l1.rotation.x = -.42;
    const l2 = new THREE.Mesh(boxGeo(.14, 1.25, .14), MAT.darkWood); l2.position.set(sx, .56, -.34); l2.rotation.x = .42;
    g.add(l1, l2);
  });
  g.position.set(x, y0, z); g.rotation.y = rot; setShadow(g); worldGroup.add(g);
  addBoxCollider(x, z, 2.4, .9, 1.2, y0);
}
function addCathedral(x, z) {
  const y0 = getTerrainHeight(x, z);
  const g = new THREE.Group();
  const facade = new THREE.Mesh(boxGeo(30, 13, 2.4), MAT.stone); facade.position.y = 6.5;
  const door = new THREE.Mesh(boxGeo(4.4, 6.4, .3), MAT.darkWood); door.position.set(0, 3.2, 1.32);
  const rose = new THREE.Mesh(cylGeo(1.9, 1.9, .25, 16), MAT.black); rose.rotation.x = Math.PI / 2; rose.position.set(0, 9.4, 1.3);
  g.add(facade, door, rose);
  for (const sx of [-11, 11]) {
    const tower = new THREE.Mesh(boxGeo(4.8, 16, 4.8), MAT.stone); tower.position.set(sx, 8, 0);
    const roof = new THREE.Mesh(coneGeo(3.5, 5, 4), MAT.roof); roof.position.set(sx, 18.5, 0); roof.rotation.y = Math.PI / 4;
    g.add(tower, roof);
  }
  g.position.set(x, y0, z); setShadow(g); worldGroup.add(g);
  addBoxCollider(x, z - 0.4, 30, 3.0, 14, y0);
}

function createBarricade(x, z, width, hpMax, modeTag, spanWidth = 0) {
  const y0 = getTerrainHeight(x, z);
  const g = new THREE.Group();
  const cnt = Math.max(2, Math.round(width / 1.8)), step = width / cnt;
  for (let i = 0; i <= cnt; i++) {
    const post = new THREE.Mesh(boxGeo(.18, 1.7, .18), MAT.darkWood); post.position.set(-width / 2 + i * step, .85, 0); g.add(post);
    if (i < cnt) {
      const r1 = new THREE.Mesh(boxGeo(step * .96, .15, .13), MAT.barricadeWood); r1.position.set(-width / 2 + (i + .5) * step, 1.25, .08); g.add(r1);
      const r2 = new THREE.Mesh(boxGeo(step * .96, .15, .13), MAT.barricadeWood); r2.position.set(-width / 2 + (i + .5) * step, .72, .08); g.add(r2);
    }
  }
  g.position.set(x, y0, z); setShadow(g); worldGroup.add(g);
  const blockW = spanWidth > 0 ? spanWidth : width + 8;
  const blocker = addBoxCollider(x, z, blockW, 1.1, 2.0, y0);
  const b = { id: campBars.length, group: g, x, z, y: y0, width, hp: hpMax, maxHp: hpMax, active: true, tag: modeTag || 'camp', collider: blocker };
  campBars.push(b);
  return b;
}
function destroyBarricade(b) {
  if (!b || !b.active) return;
  b.active = false;
  b.group.visible = false;
  if (b.collider) b.collider.disabled = true;
}

function createNest(x, z, hp = 240, tag = 'n') {
  const y0 = getTerrainHeight(x, z);
  const g = new THREE.Group();
  const base = new THREE.Mesh(cylGeo(.85, 1.05, .35, 12), MAT.darkSteel); base.position.y = .175;
  const barrel = new THREE.Mesh(cylGeo(.55, .62, 1.15, 12), MAT.darkWood); barrel.position.y = .85;
  const glow = new THREE.Mesh(sphGeo(.36, 10, 8), MAT.fire); glow.position.y = 1.45;
  const core = new THREE.Mesh(sphGeo(.2, 8, 6), MAT.fireCore); core.position.y = 1.5;
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.65, 20), MAT.nestGlow); ring.rotation.x = -Math.PI / 2; ring.position.y = .04;
  g.add(base, barrel, glow, core, ring); g.position.set(x, y0, z); setShadow(g); worldGroup.add(g);
  const n = { id: nests.length, group: g, x, z, y: y0, hp, maxHp: hp, active: true, tag, glow, core, ring };
  nests.push(n); addCylCollider(x, z, .7, 1.6, y0); return n;
}
function addSupply(x, z) {
  const y0 = getTerrainHeight(x, z);
  const g = new THREE.Group();
  const box = new THREE.Mesh(boxGeo(1.5, .85, 1.05), MAT.wood); box.position.y = .43;
  const lid = new THREE.Mesh(boxGeo(1.58, .14, 1.12), MAT.darkWood); lid.position.y = .88;
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.55, 1.85, 24), MAT.supplyGlow); ring.rotation.x = -Math.PI / 2; ring.position.y = .05;
  g.add(box, lid, ring); g.position.set(x, y0, z); setShadow(g); worldGroup.add(g);
  supplyPoints.push({ x, z, y: y0, radius: 2.7 });
  addBoxCollider(x, z, 1.5, 1.1, .95, y0);
}
function createCannon(x, z, rot = 0) {
  const y0 = getTerrainHeight(x, z);
  const g = new THREE.Group();
  const carriage = new THREE.Mesh(boxGeo(1.1, .55, 1.5), MAT.wood); carriage.position.y = .5;
  const wg = cylGeo(.45, .45, .14, 12);
  [-.68, .68].forEach(sx => {
    const w = new THREE.Mesh(wg, MAT.darkWood); w.rotation.z = Math.PI / 2; w.position.set(sx, .45, 0); g.add(w);
  });
  const pivot = new THREE.Group(); pivot.position.set(0, 0.85, 0.15);
  const barrel = new THREE.Mesh(cylGeo(.2, .32, 2.1, 14), MAT.darkSteel); barrel.rotation.x = Math.PI / 2; barrel.position.set(0, 0, -0.85);
  pivot.add(barrel);
  g.add(carriage, pivot);
  g.position.set(x, y0, z); g.rotation.y = rot; setShadow(g); worldGroup.add(g);
  cannons.push({ group: g, pivot, x, z, y: y0, cooldown: 2, rot });
  addBoxCollider(x, z, 1.4, 1.8, 1.0, y0);
}

function addInteractable(id, type, x, z, label, onComplete, needTime = 2.2, r = 2.6) {
  const y0 = getTerrainHeight(x, z);
  const g = new THREE.Group();
  let mesh;
  if (type === 'bell') {
    const postL = new THREE.Mesh(boxGeo(.22, 2.4, .22), MAT.darkWood); postL.position.set(-.75, 1.2, 0);
    const postR = postL.clone(); postR.position.x = .75;
    const beam = new THREE.Mesh(boxGeo(1.9, .22, .22), MAT.darkWood); beam.position.set(0, 2.3, 0);
    mesh = new THREE.Mesh(cylGeo(.42, .62, .85, 14), MAT.brass); mesh.position.y = 1.55;
    g.add(postL, postR, beam, mesh);
  } else if (type === 'rescue') {
    const torso = new THREE.Mesh(boxGeo(.7, .85, .4), MAT.greenCoat); torso.position.y = 1.35;
    const head = new THREE.Mesh(sphGeo(.25, 8, 6), MAT.skin); head.position.y = 2.0;
    const legs = new THREE.Mesh(boxGeo(.5, .8, .35), MAT.navy); legs.position.y = .55;
    g.add(torso, head, legs); mesh = head;
  } else if (type === 'gate') {
    const frameL = new THREE.Mesh(boxGeo(.3, 3.0, .3), MAT.stone); frameL.position.set(-1.4, 1.5, 0);
    const frameR = frameL.clone(); frameR.position.x = 1.4;
    const gate = new THREE.Mesh(boxGeo(2.5, 2.6, .18), MAT.darkSteel); gate.position.y = 1.3;
    g.add(frameL, frameR, gate); mesh = gate;
  } else {
    const base = new THREE.Mesh(boxGeo(1.5, .8, 1.0), MAT.darkSteel); base.position.y = .4;
    const box = new THREE.Mesh(boxGeo(1.1, 1.0, .8), MAT.wood); box.position.y = 1.2;
    g.add(base, box); mesh = box;
  }
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.45, .45, 5, 12, 1, true), MAT.interactGlow);
  beam.position.y = 2.5 + (type === 'bell' ? 2.2 : 0);
  g.add(beam);
  g.position.set(x, y0, z); setShadow(g); worldGroup.add(g);
  addCylCollider(x, z, type === 'bell' ? .8 : .9, 2.0, y0);
  const it = { id, type, x, z, y: y0, group: g, label, onComplete, needTime, r, progress: 0, done: false, beam, mesh };
  interactables.push(it);
  return it;
}