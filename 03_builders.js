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
function createBarricade(x, z, width, hpMax, modeTag, spanWidth = 0) {
  const y0 = getTerrainHeight(x, z);
  const g = new THREE.Group();
  const cnt = Math.max(2, Math.round(width / 1.8)), step = width / cnt;
  for (let i = 0; i <= cnt; i++) {
    const post = new THREE.Mesh(boxGeo(.18, 1.7, .18), MAT.darkWood);
    post.position.set(-width / 2 + i * step, .85, 0); g.add(post);
    if (i < cnt) {
      const r1 = new THREE.Mesh(boxGeo(step * .96, .15, .13), MAT.barricadeWood);
      r1.position.set(-width / 2 + (i + .5) * step, 1.25, .08); g.add(r1);
      const r2 = new THREE.Mesh(boxGeo(step * .96, .15, .13), MAT.barricadeWood);
      r2.position.set(-width / 2 + (i + .5) * step, .72, .08); g.add(r2);
    }
  }
  g.position.set(x, y0, z); setShadow(g); worldGroup.add(g);

  const blockW = spanWidth > 0 ? spanWidth : width + 8; // 向两侧延伸，堵住绕路空隙
  const blocker = addBoxCollider(x, z, blockW, 1.1, 2.0, y0);

  const b = {
    id: campBars.length, group: g, x, z, y: y0, width,
    hp: hpMax, maxHp: hpMax, active: true, tag: modeTag || 'camp',
    collider: blocker
  };
  campBars.push(b);
  return b;
}

function destroyBarricade(b) {
  if (!b || !b.active) return;
  b.active = false;
  b.group.visible = false;
  if (b.collider) b.collider.disabled = true;
}