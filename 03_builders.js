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