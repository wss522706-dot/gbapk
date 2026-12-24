const keys = { w: false, a: false, s: false, d: false, g: false, space: false };
const joy = { x: 0, y: 0, active: false };
let enemies = [];
let allies = [];
let projectiles = [];
let particles = [];
let particleCount = 0;
let fireZones = [];
let pickups = [];
let currentMode = 'campaign';
let currentWave = 1;
let waveTimer = 0;
let spawnTimer = 0;
let gameRunning = false;
let kills = 0;
let currentInteract = null;
let player = null;

function createPlayer() {
  player = {
    x: 0, y: getTerrainHeight(0, 9), z: 9, vy: 0, yaw: 0, pitch: 0,
    hp: 100, maxHp: 100, weapon: 'musket', med: 3,
    ammo: { musket: 1, musketMax: 1, pistol: 2, pistolMax: 2 },
    cooldown: 0, reload: 0, reloadTime: 0.9, grounded: true,
    isZombie: false, mesh: null
  };
  safeState.x = player.x; safeState.z = player.z; safeState.y = player.y; safeState.has = true;
  syncPlayerUI();
}

function spawnEnemy(x, z, type = 'walker') {
  if (!gameRunning) return;
  if (enemies.length > 42) return;
  const y0 = getTerrainHeight(x, z);
  const g = new THREE.Group();
  const torso = new THREE.Mesh(boxGeo(.62, .82, .36), MAT.zombieCloth); torso.position.y = 1.12;
  const head = new THREE.Mesh(sphGeo(.24, 8, 6), MAT.zombieSkin); head.position.y = 1.76;
  const legs = new THREE.Mesh(boxGeo(.46, .72, .32), MAT.zombieDark); legs.position.y = .38;
  const armL = new THREE.Mesh(boxGeo(.14, .62, .14), MAT.zombieSkin); armL.position.set(-.42, 1.16, 0);
  const armR = armL.clone(); armR.position.x = .42;
  g.add(torso, head, legs, armL, armR);
  g.position.set(x, y0, z);
  setShadow(g);
  scene.add(g);
  const hpBase = type === 'boss' ? 420 : (type === 'runner' ? 45 : 70);
  const e = {
    x, y: y0, z, vy: 0, hp: hpBase, maxHp: hpBase, speed: type === 'runner' ? 4.3 : (type === 'boss' ? 1.6 : 2.1),
    attackCd: 0, isZombie: true, isBoss: type === 'boss', type,
    mesh: g, attract: null
  };
  enemies.push(e);
}

function removeEnemyAt(i) {
  const e = enemies[i];
  if (!e) return;
  if (e.mesh) scene.remove(e.mesh);
  enemies.splice(i, 1);
}

function triggerBell(x, z) {
  Sound.bell();
  for (const e of enemies) e.attract = { x, z, t: 8 };
}

function rescueNpcSpawn(name, x, z) {
  const y0 = getTerrainHeight(x, z);
  const g = new THREE.Group();
  const torso = new THREE.Mesh(boxGeo(.55, .78, .34), MAT.greenCoat); torso.position.y = 1.05;
  const head = new THREE.Mesh(sphGeo(.22, 8, 6), MAT.skin); head.position.y = 1.66;
  const legs = new THREE.Mesh(boxGeo(.42, .68, .3), MAT.navy); legs.position.y = .34;
  g.add(torso, head, legs); g.position.set(x, y0, z); setShadow(g); scene.add(g);
  allies.push({ name, x, z, y: y0, vy: 0, mesh: g, speed: 3.0, isZombie: false });
  updateAllyHud();
}

function updateAllyHud() {
  const el = document.getElementById('hudAllies');
  if (el) el.textContent = `${1 + allies.length}/${3 + allies.length}`;
}

function syncPlayerUI() {
  if (!player) return;
  const hpBar = document.getElementById('hpBar');
  const hpText = document.getElementById('hpText');
  const med = document.getElementById('btnMed');
  if (hpBar) hpBar.style.width = Math.max(0, player.hp) + '%';
  if (hpText) hpText.textContent = Math.max(0, Math.round(player.hp));
  if (med) med.textContent = '包扎 x' + player.med;
  const a1 = document.getElementById('ammoMusket');
  const a2 = document.getElementById('ammoPistol');
  if (a1) a1.textContent = player.ammo.musket + '/' + player.ammo.musketMax;
  if (a2) a2.textContent = player.ammo.pistol + '/' + player.ammo.pistolMax;
  document.querySelectorAll('.weapon').forEach(w => w.classList.remove('active'));
  const map = { saber: 'w1', musket: 'w2', pistol: 'w3', hammer: 'w4' };
  const cur = document.getElementById(map[player.weapon]);
  if (cur) cur.classList.add('active');
}

function switchWeapon(w) {
  if (!player) return;
  player.weapon = w;
  Sound.switchW();
  syncPlayerUI();
}

function fireWeapon() {
  if (!player || !gameRunning || player.cooldown > 0 || player.reload > 0) return;

  if (player.weapon === 'musket' || player.weapon === 'pistol') {
    const isMusket = player.weapon === 'musket';
    const ammoKey = isMusket ? 'musket' : 'pistol';
    if (player.ammo[ammoKey] <= 0) {
      player.reload = isMusket ? 1.15 : 0.8;
      player.reloadTime = player.reload;
      const rl = document.getElementById('reloadLabel');
      if (rl) rl.textContent = '装填中...';
      return;
    }
    player.ammo[ammoKey]--;
    player.cooldown = isMusket ? 0.85 : 0.32;
    if (isMusket) Sound.musketShot(); else Sound.pistolShot();

    const dir = new THREE.Vector3(0, 0, -1).applyEuler(camera.rotation);
    let best = null, bestD = 60;
    for (const e of enemies) {
      const ex = e.x - player.x, ey = (e.y + 1.1) - (player.y + 1.5), ez = e.z - player.z;
      const d = Math.hypot(ex, ey, ez);
      if (d > bestD || d < 0.5) continue;
      const dot = (ex * dir.x + ey * dir.y + ez * dir.z) / d;
      if (dot > 0.93) { bestD = d; best = e; }
    }
    if (best) {
      const dmg = isMusket ? 95 : 45;
      best.hp -= dmg;
      Sound.hitFlesh();
      hitMarker(best.hp <= 0);
      if (best.hp <= 0) {
        kills++;
        const idx = enemies.indexOf(best);
        if (idx >= 0) removeEnemyAt(idx);
      }
    }
    syncPlayerUI();
  } else if (player.weapon === 'saber') {
    player.cooldown = 0.36;
    Sound.slash();
    let best = null, bestD = 2.6;
    for (const e of enemies) {
      const d = Math.hypot(e.x - player.x, e.z - player.z);
      if (d < bestD) { bestD = d; best = e; }
    }
    if (best) {
      best.hp -= 55;
      Sound.hitFlesh();
      if (best.hp <= 0) {
        kills++;
        const idx = enemies.indexOf(best);
        if (idx >= 0) removeEnemyAt(idx);
      }
    }
  } else if (player.weapon === 'hammer') {
    player.cooldown = 0.45;
    Sound.hammer();
    let bestBar = null, bestD = 3.0;
    for (const b of campBars) {
      if (!b.active) continue;
      const d = Math.hypot(b.x - player.x, b.z - player.z);
      if (d < bestD) { bestD = d; bestBar = b; }
    }
    if (bestBar) {
      handleHammerBarricade(bestBar, 45);
    } else {
      let bestNest = null; bestD = 3.0;
      for (const n of nests) {
        if (!n.active) continue;
        const d = Math.hypot(n.x - player.x, n.z - player.z);
        if (d < bestD) { bestD = d; bestNest = n; }
      }
      if (bestNest) {
        bestNest.hp -= 40;
        Sound.hitWood();
        if (bestNest.hp <= 0) {
          bestNest.active = false;
          bestNest.group.visible = false;
        }
      }
    }
  }
}

function hitMarker(kill) {
  const hm = document.getElementById('hitMarker');
  if (!hm) return;
  hm.style.opacity = 1;
  setTimeout(() => { hm.style.opacity = 0; }, 90);
}

function useMed() {
  if (!player || player.med <= 0 || player.hp >= player.maxHp) return;
  player.med--;
  player.hp = Math.min(player.maxHp, player.hp + 45);
  Sound.heal();
  syncPlayerUI();
}

function tryInteract(dt) {
  if (!player) return;
  let nearest = null, nd = 999;
  for (const it of interactables) {
    if (it.done) continue;
    const d = Math.hypot(it.x - player.x, it.z - player.z);
    if (d < it.r && d < nd) { nd = d; nearest = it; }
  }
  const btn = document.getElementById('btnInteract');
  if (nearest) {
    if (btn) { btn.style.display = 'flex'; btn.textContent = '互动'; }
    if (keys.g) {
      nearest.progress += dt;
      if (nearest.progress >= nearest.needTime) {
        nearest.done = true;
        nearest.beam.visible = false;
        if (typeof nearest.onComplete === 'function') nearest.onComplete();
        if (btn) btn.style.display = 'none';
      }
    }
  } else {
    if (btn) btn.style.display = 'none';
  }
}

function damagePlayer(amount) {
  if (!player || player.hp <= 0) return;
  player.hp -= amount;
  Sound.hurt();
  const flash = document.getElementById('hurtFlash');
  if (flash) { flash.style.opacity = 1; setTimeout(() => flash.style.opacity = 0, 120); }
  syncPlayerUI();
  if (player.hp <= 0) gameOver('你已倒下');
}

function updateEnemies(dt) {
  if (!player) return;
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    let tx = player.x, tz = player.z;
    if (e.attract && e.attract.t > 0) {
      e.attract.t -= dt;
      tx = e.attract.x; tz = e.attract.z;
    }
    const dx = tx - e.x, dz = tz - e.z;
    const d = Math.hypot(dx, dz) || 1;
    if (d > 1.15) {
      const sp = e.speed * dt;
      e.x += dx / d * sp;
      e.z += dz / d * sp;
    } else if (e.attract && e.attract.t > 0) {
      // 被钟声吸引，原地徘徊
    } else {
      e.attackCd -= dt;
      if (e.attackCd <= 0) {
        e.attackCd = 1.1;
        damagePlayer(e.isBoss ? 18 : 8);
      }
    }
    stepEntityPhysics(e, dt, 0.42);
    checkFallRecovery(e, false);
    if (e.mesh && e.mesh.position) {
      e.mesh.position.set(e.x, e.y, e.z);
      e.mesh.lookAt(player.x, e.y + 1, player.z);
    }
  }
  if (enemies.length === 0 && currentMode !== 'defense') {
    // 简单推进：继续刷
  }
}

function updateAllies(dt) {
  if (!player) return;
  for (const a of allies) {
    const dx = player.x - a.x, dz = player.z - a.z;
    const d = Math.hypot(dx, dz);
    if (d > 3.2) {
      const sp = a.speed * dt;
      a.x += dx / d * sp;
      a.z += dz / d * sp;
    }
    stepEntityPhysics(a, dt, 0.4);
    if (a.mesh && a.mesh.position) a.mesh.position.set(a.x, a.y, a.z);
  }
}

function updateSpawner(dt) {
  if (!gameRunning) return;
  if (currentMode === 'defense' || currentMode === 'horde') {
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnTimer = Math.max(0.55, 1.7 - currentWave * 0.06);
      const count = currentMode === 'horde' ? 2 : 1;
      for (let i = 0; i < count; i++) {
        const sx = (Math.random() - 0.5) * 50;
        const sz = -150 + Math.random() * 20;
        spawnEnemy(sx, sz, Math.random() < 0.18 ? 'runner' : 'walker');
      }
      if (currentMode === 'defense') {
        waveTimer += dt;
        if (waveTimer > 18) { waveTimer = 0; currentWave++; if (currentWave > 12) gameOver('守住了 12 波尸潮！', true); }
      }
    }
  } else {
    spawnTimer -= dt;
    if (spawnTimer <= 0 && enemies.length < 18) {
      spawnTimer = 2.2;
      const ang = Math.random() * Math.PI * 2;
      const dist = 18 + Math.random() * 16;
      const sx = Math.max(worldBound.xMin + 3, Math.min(worldBound.xMax - 3, player.x + Math.cos(ang) * dist));
      const sz = Math.max(worldBound.zMin + 3, Math.min(worldBound.zMax - 3, player.z + Math.sin(ang) * dist));
      spawnEnemy(sx, sz, Math.random() < 0.2 ? 'runner' : 'walker');
    }
  }
}

function updatePlayer(dt) {
  if (!player || !gameRunning) return;
  if (player.cooldown > 0) player.cooldown -= dt;

  if (player.reload > 0) {
    player.reload -= dt;
    const fill = document.getElementById('reloadFill');
    if (fill) fill.style.width = Math.max(0, (1 - player.reload / player.reloadTime) * 100) + '%';
    if (player.reload <= 0) {
      player.ammo.musket = player.ammo.musketMax;
      player.ammo.pistol = player.ammo.pistolMax;
      const rl = document.getElementById('reloadLabel');
      if (rl) rl.textContent = '就绪';
      if (fill) fill.style.width = '100%';
      Sound.reloadDone();
      syncPlayerUI();
    }
  }

  let strafe = (keys.d ? 1 : 0) - (keys.a ? 1 : 0) + joy.x;
  let fwd = (keys.w ? 1 : 0) - (keys.s ? 1 : 0) - joy.y;
  if (Math.abs(strafe) < 0.08) strafe = 0;
  if (Math.abs(fwd) < 0.08) fwd = 0;

  const speed = 5.0;
  const len = Math.hypot(strafe, fwd) || 1;
  if (strafe || fwd) {
    strafe /= len; fwd /= len;
    const sin = Math.sin(player.yaw), cos = Math.cos(player.yaw);
    const dx = (cos * strafe - sin * fwd) * speed * dt;
    const dz = (-sin * strafe - cos * fwd) * speed * dt;
    player.x += dx;
    player.z += dz;
  }

  if (keys.space && player.grounded) {
    player.vy = 7.2;
    player.grounded = false;
    Sound.jump();
  }

  player.isZombie = false;
  stepEntityPhysics(player, dt, 0.42);
  checkFallRecovery(player, true);
  updateSafeCheckpoint(player);

  camera.position.set(player.x, player.y + 1.62, player.z);
  camera.rotation.y = player.yaw;
  camera.rotation.x = player.pitch;
}

function updateGame(dt) {
  if (!gameRunning || !player) return;
  updatePlayer(dt);
  updateEnemies(dt);
  updateAllies(dt);
  tryInteract(dt);
  updateSpawner(dt);

  for (const b of braziers) {
    if (b.flame) {
      const s = 0.85 + Math.sin(performance.now() * 0.008 + b.x) * 0.18;
      b.flame.scale.set(s, s * 1.1, s);
    }
  }

  const hp = document.getElementById('hudEnemies');
  if (hp) hp.textContent = enemies.length;
  const k = document.getElementById('hudKills');
  if (k) k.textContent = kills;
  const wb = document.getElementById('waveBanner');
  if (wb) wb.textContent = currentMode === 'defense' ? `防守波次 ${currentWave}/12` : (currentMode === 'horde' ? `无尽尸潮 第${currentWave}波` : '战役推进');
  const sb = document.getElementById('subBanner');
  if (sb) sb.textContent = currentInteract ? currentInteract.label : '寻找并修复发光设备';
}