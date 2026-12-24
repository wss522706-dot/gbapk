function buildGroundAndWalls(xMin, xMax, zMin, zMax) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), MAT.ground);
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, -78); ground.receiveShadow = true; worldGroup.add(ground);
  worldBound.xMin = xMin + 1.5; worldBound.xMax = xMax - 1.5; worldBound.zMin = zMin + 1.5; worldBound.zMax = zMax - 1.5;
  for (let z = zMax; z >= zMin; z -= 18) {
    addWall(xMin, Math.max(zMin + 9, z - 9), 1.5, 5.2, 18, 0, true);
    addWall(xMax, Math.max(zMin + 9, z - 9), 1.5, 5.2, 18, 0, true);
  }
  addWall(0, zMax + 1.5, xMax - xMin, 5.6, 1.8, 0, true);
  addWall(0, zMin - 1.5, xMax - xMin, 5.6, 1.8, 0, true);
}
function addInvisibleRail(x, z, w, d) {
  addBoxCollider(x, z, w, d, 2.4, getTerrainHeight(x, z));
}

const MAPS = {
  plague_front: {
    mode: 'campaign', name: '瘟疫战线（坡道高台）',
    build() {
      buildGroundAndWalls(-42, 42, -166, 12);

      makeElevated(0, -17, 32, 14, 2.0);
      makeRamp(0, -6, 10, 8, 'z', -1, 0, 2.0);
      makeRamp(0, -28, 10, 8, 'z', -1, 2.0, 0);

      makeElevated(0, -56, 9, 8, 1.2);
      makeRamp(0, -50, 8, 4, 'z', -1, 0, 1.2);
      makeRamp(0, -62, 8, 4, 'z', -1, 1.2, 0);

      makeElevated(0, -84, 44, 24, 1.0);
      makeRamp(0, -70, 10, 4, 'z', -1, 0, 1.0);
      makeRamp(0, -98, 10, 4, 'z', -1, 1.0, 0);

      makeElevated(-32, -88, 8, 8, 4.2);
      makeRamp(-24, -88, 8, 4, 'x', 1, 4.2, 0);

      makeElevated(0, -117, 48, 26, 2.0);
      makeRamp(0, -101, 10, 6, 'z', -1, 0, 2.0);
      makeRamp(0, -133, 10, 6, 'z', -1, 2.0, 0);

      makeElevated(0, -157, 40, 14, 1.5);
      makeRamp(0, -147, 10, 6, 'z', -1, 0, 1.5);

      for (let z = 11; z >= -143; z -= 4.2) {
        const slab = new THREE.Mesh(boxGeo(4.6, .05, 3.8), MAT.stoneDark);
        slab.position.set(0, getTerrainHeight(0, z) + .03, z); slab.receiveShadow = true; worldGroup.add(slab);
      }

      addHouse(-15, -16, 6, 5, 3.4, .1);
      addHouse(15, -16, 6, 5, 3.4, -.1);
      addHouse(-16, -116, 6, 5, 3.4, .1);
      addHouse(16, -116, 6, 5, 3.4, -.1);
      addHouse(-18, -84, 5, 4, 3.0, .1);
      addHouse(18, -84, 5, 4, 3.0, -.1);
      addCathedral(0, -168);

      // 钟楼只保留交互物，避免重复底座穿插
      addInteractable('bell_graveyard', 'bell', -32, -88, '敲钟引开尸潮', () => {
        triggerBell(-32, -88);
        showToast('大钟敲响！尸潮被钟声吸引！');
      }, 1.8, 3.2);

      createBarricade(0, -33, 22, 240, 'gate1', 44);
      const bridgeBar = createBarricade(0, -56, 8, 380, 'bridge', 16);
      createBarricade(0, -105, 22, 420, 'campgate', 48);

      // 感染源移到屋外空地
      createNest(-10, -21, 240, 'v0');
      createNest(10, -21, 240, 'v1');
      createNest(-9, -86, 280, 'g0');
      createNest(9, -86, 280, 'g1');
      createNest(-8, -122, 300, 'c0');
      createNest(8, -122, 300, 'c1');
      createNest(0, -158, 360, 'final');

      addInteractable('gen_start', 'repair', 6, 1, '修理前哨发电机', () => {
        const b = campBars.find(x => x.tag === 'gate1');
        destroyBarricade(b);
        showToast('发电机修好，村庄入口路障开启！');
      }, 2.2);
      addInteractable('npc_village', 'rescue', -12, -21, '救出被困平民', () => {
        rescueNpcSpawn('平民', -12, -21);
        showToast('救出平民，他会跟随你！');
      }, 1.2);
      addInteractable('winch_bridge', 'repair', 7, -46, '修理石桥绞盘', () => {
        destroyBarricade(bridgeBar);
        showToast('绞盘修复，桥障已移除！');
      }, 2.4);
      addInteractable('npc_grave', 'rescue', 15, -78, '救出被困民兵', () => {
        rescueNpcSpawn('民兵', 15, -78);
        showToast('救出民兵，获得协助！');
      }, 1.2);
      addInteractable('gate_camp', 'gate', -8, -108, '摇开军营大门', () => {
        const b = campBars.find(x => x.tag === 'campgate');
        destroyBarricade(b);
        showToast('军营大门已打开！');
      }, 2.6);
      addInteractable('gen_church', 'repair', 9, -141, '修理教堂防线发电机', () => {
        showToast('教堂防线恢复，准备迎战主教！');
      }, 2.2);

      [[0, 10], [-20, 9], [20, 9], [0, -40], [-26, -40], [26, -40], [0, -68], [-24, -70], [24, -70], [0, -106], [-26, -106], [26, -106], [-8, -144], [8, -144]].forEach(([x, z]) => addSupply(x, z));

      [[-7, 10], [7, 10], [-8, -14], [8, -14], [-7, -40], [7, -40], [-10, -68], [10, -68], [-10, -80], [10, -80], [-12, -106], [12, -106], [-9, -140], [9, -140]].forEach(([x, z]) => addBrazier(x, z));
      addFlag(-7, 11); addFlag(7, 11);
      createCannon(-16, 5, 0); createCannon(16, 5, 0);

      [[-9, 5], [9.5, 4.5], [-27, 4], [27, 3.5], [-13, -34], [13.5, -34], [-32, -78], [32, -78], [-8, -152], [8, -152]].forEach(([x, z]) => addCrate(x, z, 1.1, .2));
      [[-4, 8], [4, 8.4], [-24, 7], [24, 7], [-16, -24], [16, -26], [-12, -64], [12, -64], [-13, -104], [13, -104]].forEach(([x, z]) => addBarrel(x, z));
      [[-18, -36, .2], [18, -38, -.2], [-18, -66, .2], [18, -66, -.2], [-18, -136, .2], [18, -138, -.2]].forEach(([x, z, r]) => addBarricadeDeco(x, z, r));
      [[-18, -12], [18, -14], [-36, -12], [36, -14], [-18, -44], [18, -44], [-18, -64], [18, -64], [-18, -138], [18, -138]].forEach(([x, z]) => addDeadTree(x, z));
      for (let ix = -18; ix <= 18; ix += 4.5) {
        if (Math.abs(ix) < 3.5) continue;
        for (let iz = -78; iz >= -94; iz -= 4.5) {
          if (Math.abs(ix + 9) < 2.5 && Math.abs(iz + 86) < 2.5) continue;
          if (Math.abs(ix - 9) < 2.5 && Math.abs(iz + 86) < 2.5) continue;
          addGrave(ix + (Math.random() - .5) * .6, iz + (Math.random() - .5) * .6, 0, .9);
        }
      }
    }
  },

  mountain_road: {
    mode: 'campaign', name: '山路突围（连续高台）',
    build() {
      buildGroundAndWalls(-40, 40, -164, 12);

      makeRamp(0, -15, 14, 10, 'z', -1, 0, 3.0);
      makeElevated(0, -28, 28, 16, 3.0);
      makeRamp(0, -41, 12, 10, 'z', -1, 3.0, 6.0);
      makeElevated(0, -55, 32, 18, 6.0);
      makeRamp(0, -71, 12, 14, 'z', -1, 6.0, 2.0);
      makeElevated(0, -93, 36, 30, 2.0);
      makeElevated(28, -94, 8, 8, 5.0);
      makeRamp(20, -94, 8, 4, 'x', 1, 2.0, 5.0);
      makeRamp(0, -114, 12, 12, 'z', -1, 2.0, 7.0);
      makeElevated(0, -140, 40, 40, 7.0);

      // 高台两侧隐形护栏，防止掉进大空隙
      addInvisibleRail(-14, -28, 1.0, 16);
      addInvisibleRail(14, -28, 1.0, 16);
      addInvisibleRail(-16, -55, 1.0, 18);
      addInvisibleRail(16, -55, 1.0, 18);
      addInvisibleRail(-18, -93, 1.0, 30);
      addInvisibleRail(18, -93, 1.0, 30);
      addInvisibleRail(-20, -140, 1.0, 40);
      addInvisibleRail(20, -140, 1.0, 40);

      for (let z = 10; z >= -118; z -= 4.4) {
        if (isOnRamp(0, z)) continue;
        const slab = new THREE.Mesh(boxGeo(4.4, .05, 3.6), MAT.stoneDark);
        slab.position.set(0, getTerrainHeight(0, z) + .03, z); slab.receiveShadow = true; worldGroup.add(slab);
      }

      addHouse(-16, -26, 6, 5, 3.4, .1);
      addHouse(16, -26, 6, 5, 3.4, -.1);
      addHouse(-14, -88, 6, 5, 3.2, .1);
      addHouse(14, -88, 6, 5, 3.2, -.1);
      addHouse(-14, -142, 6, 5, 3.6, .1);
      addHouse(14, -142, 6, 5, 3.6, -.1);

      addInteractable('bell_mountain', 'bell', 28, -94, '敲响山腰钟楼', () => {
        triggerBell(28, -94);
        showToast('钟声回荡山谷，尸潮被引开！');
      }, 1.8, 3.0);

      createBarricade(0, -34, 14, 280, 'b1', 28);
      const bridgeBar = createBarricade(0, -62, 12, 360, 'bridge', 32);
      createBarricade(0, -106, 18, 420, 'b2', 36);

      createNest(-10, -28, 280, 'm0');
      createNest(10, -55, 300, 'm1');
      createNest(-12, -88, 300, 'm2');
      createNest(12, -98, 300, 'm3');
      createNest(0, -148, 380, 'final');

      addInteractable('gen_mountain', 'repair', 6, 6, '修理山路发电机', () => {
        showToast('发电机修好，山路前门开启');
      }, 2.2);
      addInteractable('npc_mountain', 'rescue', -12, -22, '救出迷路旅人', () => {
        rescueNpcSpawn('旅人', -12, -22);
        showToast('救出旅人，他跟随你前进');
      }, 1.2);
      addInteractable('winch_mountain', 'repair', 7, -58, '修复吊桥绞盘', () => {
        destroyBarricade(bridgeBar);
        showToast('吊桥路障已清除！');
      }, 2.4);

      [[0, 10], [-16, 8], [16, 8], [0, -28], [-20, -28], [20, -28], [0, -55], [-20, -55], [20, -55], [0, -93], [-22, -93], [22, -93], [0, -140], [-18, -140], [18, -140]].forEach(([x, z]) => addSupply(x, z));
      [[-8, 9], [8, 9], [-10, -24], [10, -24], [-10, -52], [10, -52], [-10, -88], [10, -88], [-10, -138], [10, -138]].forEach(([x, z]) => addBrazier(x, z));
      [[-8, 5], [8, 5], [-12, -30], [12, -30], [-12, -60], [12, -60], [-14, -96], [14, -96], [-14, -146], [14, -146]].forEach(([x, z]) => addCrate(x, z, 1.1, .2));
      [[-5, 7], [5, 7], [-8, -36], [8, -36], [-8, -66], [8, -66], [-8, -104], [8, -104]].forEach(([x, z]) => addBarrel(x, z));
    }
  }
};