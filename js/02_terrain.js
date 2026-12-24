let terrainPlats = [];
let terrainRamps = [];
let colliders = [];
const worldBound = { xMin: -42, xMax: 42, zMin: -165, zMax: 14 };
let currentMapId = 'plague_front';
let braziers = [], flags = [], nests = [], campBars = [], supplyPoints = [], cannons = [], interactables = [], rescueNpcs = [];
let defenseBarricade = null;

const safeState = { x: 0, z: 10, y: 0, has: false };

function addPlat(x, z, w, d, h) {
  terrainPlats.push({ x1: x - w / 2, x2: x + w / 2, z1: z - d / 2, z2: z + d / 2, h });
}
function addRamp(x, z, w, d, axis, dir, h0, h1) {
  terrainRamps.push({ x1: x - w / 2, x2: x + w / 2, z1: z - d / 2, z2: z + d / 2, axis, dir, h0, h1 });
}
function getTerrainHeight(x, z) {
  let h = 0;
  for (const p of terrainPlats) if (x >= p.x1 && x <= p.x2 && z >= p.z1 && z <= p.z2) h = Math.max(h, p.h);
  for (const r of terrainRamps) {
    if (x >= r.x1 && x <= r.x2 && z >= r.z1 && z <= r.z2) {
      let t;
      if (r.axis === 'z') { t = (z - r.z1) / (r.z2 - r.z1); }
      else { t = (x - r.x1) / (r.x2 - r.x1); }
      if (r.dir < 0) t = 1 - t;
      t = Math.max(0, Math.min(1, t));
      h = Math.max(h, r.h0 + (r.h1 - r.h0) * t);
    }
  }
  return h;
}
function isOnRamp(x, z) {
  for (const r of terrainRamps) if (x >= r.x1 && x <= r.x2 && z >= r.z1 && z <= r.z2) return true;
  return false;
}
function addBoxCollider(x, z, w, d, h, y0 = 0) {
  const c = { type: 'box', x, z, hw: w / 2, hd: d / 2, h, y0, top: y0 + h, disabled: false };
  colliders.push(c);
  return c;
}
function addCylCollider(x, z, r, h, y0 = 0) {
  const c = { type: 'cyl', x, z, r, h, y0, top: y0 + h, disabled: false };
  colliders.push(c);
  return c;
}
function resolveCircleCollision(pos, radius, footY) {
  let x = pos.x, z = pos.z, hit = false;
  for (const c of colliders) {
    if (c.disabled) continue;
    if (footY >= c.top - 0.3) continue;
    if (c.type === 'box') {
      const dx = x - c.x, dz = z - c.z;
      const ox = c.hw + radius - Math.abs(dx);
      const oz = c.hd + radius - Math.abs(dz);
      if (ox > 0 && oz > 0) {
        hit = true;
        if (ox < oz) x = c.x + Math.sign(dx || 1) * (c.hw + radius);
        else z = c.z + Math.sign(dz || 1) * (c.hd + radius);
      }
    } else if (c.type === 'cyl') {
      const dx = x - c.x, dz = z - c.z;
      const d = Math.hypot(dx, dz);
      const minD = c.r + radius;
      if (d < minD) {
        hit = true;
        const nx = d > 0.0001 ? dx / d : 1, nz = d > 0.0001 ? dz / d : 0;
        x = c.x + nx * minD;
        z = c.z + nz * minD;
      }
    }
  }
  return { x, z, hit };
}

function updateSafeCheckpoint(entity) {
  const gh = getTerrainHeight(entity.x, entity.z);
  const onSolid = Math.abs(entity.y - gh) < 0.25 && !isOnRamp(entity.x, entity.z);
  if (onSolid && entity.y >= 0 && entity.x > worldBound.xMin && entity.x < worldBound.xMax && entity.z > worldBound.zMin && entity.z < worldBound.zMax) {
    safeState.x = entity.x;
    safeState.z = entity.z;
    safeState.y = gh;
    safeState.has = true;
  }
}
function checkFallRecovery(entity, isPlayer) {
  const gh = getTerrainHeight(entity.x, entity.z);
  const outOfMap = entity.x < worldBound.xMin - 2 || entity.x > worldBound.xMax + 2 ||
                   entity.z < worldBound.zMin - 2 || entity.z > worldBound.zMax + 2;
  const fellThrough = entity.y < gh - 4 || entity.y < -3;
  if (fellThrough || outOfMap) {
    if (safeState.has) {
      entity.x = safeState.x;
      entity.z = safeState.z;
      entity.y = safeState.y + 0.2;
    } else {
      entity.x = 0; entity.z = 10; entity.y = getTerrainHeight(0, 10) + 0.2;
    }
    entity.vy = 0;
    if (entity.mesh && entity.mesh.position) entity.mesh.position.set(entity.x, entity.y, entity.z);
    if (isPlayer && typeof showToast === 'function') showToast('已回到最近安全点');
    return true;
  }
  return false;
}