const safeState = { x: 0, z: 10, y: 0, has: false };

function updateSafeCheckpoint(entity) {
  const gh = getTerrainHeight(entity.x, entity.z);
  const onSolid = Math.abs(entity.y - gh) < 0.25 && !isOnRamp(entity.x, entity.z);
  if (onSolid && entity.y >= 0 && entity.x > worldBound.xMin && entity.x < worldBound.xMax) {
    safeState.x = entity.x;
    safeState.z = entity.z;
    safeState.y = gh;
    safeState.has = true;
  }
}

function checkFallRecovery(entity, isPlayer) {
  const gh = getTerrainHeight(entity.x, entity.z);
  const outOfMap = entity.x < worldBound.xMin - 2 || entity.x > worldBound.xMax + 2 ||
                   entity.z < worldBound.zMin - 2 || entity.z > worldBound.zMax +2;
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
    if (entity.mesh && entity.mesh.position) {
      entity.mesh.position.set(entity.x, entity.y, entity.z);
    }
    if (isPlayer) showToast('已回到最近安全点');
    return true;
  }
  return false;
}
// 防止从高台侧边掉进大空隙：平台两侧加不可见边界墙
function addInvisibleRail(x, z, w, d) {
  addBoxCollider(x, z, w, d, 2.4, getTerrainHeight(x, z));
}
// 平台2/3/4/山顶两侧
addInvisibleRail(-14, -28, 1.0, 16);
addInvisibleRail( 14, -28, 1.0, 16);
addInvisibleRail(-16, -55, 1.0, 18);
addInvisibleRail( 16, -55, 1.0, 18);
addInvisibleRail(-18, -93, 1.0, 30);
addInvisibleRail( 18, -93, 1.0, 30);
addInvisibleRail(-20, -140, 1.0, 40);
addInvisibleRail( 20, -140, 1.0, 40);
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
for (const c of colliders) {
  if (c.disabled) continue;
  ...
}