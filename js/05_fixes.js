function stepEntityPhysics(e, dt, radius) {
  const ground = getTerrainHeight(e.x, e.z);

  e.vy = (e.vy || 0) - 26 * dt;
  e.y += e.vy * dt;

  if (e.y <= ground) {
    e.y = ground;
    e.vy = 0;
    e.grounded = true;
  } else {
    e.grounded = false;
  }

  // 僵尸强制贴地，防止飘天
  if (e.isZombie && !e.jumping) {
    if (Math.abs(e.y - ground) < 0.45) {
      e.y = ground;
      e.vy = 0;
    }
    if (e.y > ground + 0.8 && !e.isBoss) {
      e.y = ground;
      e.vy = 0;
    }
  }

  const res = resolveCircleCollision({ x: e.x, z: e.z }, radius, e.y);
  e.x = res.x;
  e.z = res.z;

  if (e.mesh && e.mesh.position) e.mesh.position.set(e.x, e.y, e.z);
}

function handleHammerBarricade(barricade, amount) {
  if (!barricade || !barricade.active) return;
  const isDefense = (typeof currentMode !== 'undefined' && (currentMode === 'defense' || currentMode === 'horde'));
  if (isDefense) {
    barricade.hp = Math.min(barricade.maxHp, barricade.hp + (amount || 40));
    Sound.hammer();
    if (typeof showToast === 'function') showToast(`修理路障 ${Math.round(barricade.hp)}/${barricade.maxHp}`);
  } else {
    barricade.hp = Math.max(0, barricade.hp - (amount || 35));
    Sound.hitWood();
    if (barricade.hp <= 0) destroyBarricade(barricade);
  }
}