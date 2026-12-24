const $ = id => document.getElementById(id);
let toastTimer = null;
function showToast(text) {
  const el = $('toast');
  if (!el) return;
  el.textContent = text;
  el.style.opacity = 1;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.style.opacity = 0; }, 1800);
}

let running = false;
let lastTime = 0;
let ws = null;

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

function startGame(mode, mapId) {
  currentMode = mode || 'campaign';
  currentMapId = mapId || 'plague_front';
  clearWorld();
  MAPS[currentMapId].build();
  createPlayer();
  kills = 0;
  currentWave = 1;
  waveTimer = 0;
  spawnTimer = 0.8;
  gameRunning = true;
  running = true;
  $('mainMenu').style.display = 'none';
  $('lobbyPanel').style.display = 'none';
  $('lanPanel').style.display = 'none';
  $('hud').style.display = 'block';
  $('gameOver').style.display = 'none';
  showToast('准备战斗');
  updateAllyHud();
  syncPlayerUI();
  lastTime = performance.now();
  requestAnimationFrame(loop);
}

function gameOver(title, win) {
  gameRunning = false;
  running = false;
  $('hud').style.display = 'none';
  $('gameOver').style.display = 'flex';
  $('goTitle').textContent = title || '防线失守';
  $('goStats').innerHTML = `击杀：${kills}<br>波次：${currentWave}<br>${win ? '任务完成' : '再接再厉'}`;
}

function loop(now) {
  if (!running) return;
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;
  updateGame(dt);
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

/* ===== 输入 ===== */
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'w') keys.w = true;
  if (k === 'a') keys.a = true;
  if (k === 's') keys.s = true;
  if (k === 'd') keys.d = true;
  if (k === 'g') keys.g = true;
  if (k === ' ') { keys.space = true; e.preventDefault(); }
  if (k === '1') switchWeapon('saber');
  if (k === '2') switchWeapon('musket');
  if (k === '3') switchWeapon('pistol');
  if (k === '4') switchWeapon('hammer');
  if (k === 'r') { if (player && player.reload <= 0) { player.reload = 0.8; player.reloadTime = 0.8; } }
});
window.addEventListener('keyup', e => {
  const k = e.key.toLowerCase();
  if (k === 'w') keys.w = false;
  if (k === 'a') keys.a = false;
  if (k === 's') keys.s = false;
  if (k === 'd') keys.d = false;
  if (k === 'g') keys.g = false;
  if (k === ' ') keys.space = false;
});

/* 触摸视角 */
let lookId = null, lastLookX = 0, lastLookY = 0;
canvas.addEventListener('pointerdown', e => {
  if (e.clientX < window.innerWidth * 0.45) return;
  if (e.clientY < window.innerHeight * 0.4) return;
  lookId = e.pointerId; lastLookX = e.clientX; lastLookY = e.clientY;
});
canvas.addEventListener('pointermove', e => {
  if (e.pointerId !== lookId || !player) return;
  const dx = e.clientX - lastLookX, dy = e.clientY - lastLookY;
  lastLookX = e.clientX; lastLookY = e.clientY;
  player.yaw -= dx * 0.004;
  player.pitch = Math.max(-1.2, Math.min(1.2, player.pitch - dy * 0.004));
});
canvas.addEventListener('pointerup', e => { if (e.pointerId === lookId) lookId = null; });
canvas.addEventListener('pointercancel', e => { if (e.pointerId === lookId) lookId = null; });

/* 摇杆 */
const joyBase = $('joyBase'), joyKnob = $('joyKnob');
let joyTouchId = null;
function joyStart(e) {
  const rect = joyBase.getBoundingClientRect();
  joyTouchId = e.pointerId;
  joy.active = true;
  joyMove(e, rect);
}
function joyMove(e, rect) {
  if (e.pointerId !== joyTouchId) return;
  const r = rect || joyBase.getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2);
  const len = Math.hypot(dx, dy);
  if (len > 1) { dx /= len; dy /= len; }
  joy.x = dx; joy.y = dy;
  joyKnob.style.transform = `translate(${dx * 28}px,${dy * 28}px)`;
}
function joyEnd(e) {
  if (e.pointerId !== joyTouchId) return;
  joyTouchId = null; joy.active = false; joy.x = 0; joy.y = 0;
  joyKnob.style.transform = '';
}
joyBase.addEventListener('pointerdown', joyStart);
window.addEventListener('pointermove', e => { if (joy.active) joyMove(e); });
window.addEventListener('pointerup', joyEnd);
window.addEventListener('pointercancel', joyEnd);

/* 按钮 */
$('btnStartCampaign').onclick = () => startGame('campaign', 'plague_front');
$('btnStartDefense').onclick = () => startGame('defense', 'plague_front');
$('btnHelp').onclick = () => { $('helpPanel').style.display = 'flex'; };
$('btnCloseHelp').onclick = () => { $('helpPanel').style.display = 'none'; };
$('btnLanMenu').onclick = () => { $('lanPanel').style.display = 'flex'; };
$('lanCloseBtn').onclick = () => { $('lanPanel').style.display = 'none'; };
$('btnBackMenu').onclick = () => { $('gameOver').style.display = 'none'; $('mainMenu').style.display = 'flex'; };
$('btnRetry').onclick = () => startGame(currentMode, currentMapId);
$('attackBtn').onclick = fireWeapon;
$('btnJump').onclick = () => { if (player && player.grounded) { player.vy = 7.2; player.grounded = false; Sound.jump(); } };
$('btnInteract').onclick = () => { keys.g = true; setTimeout(() => keys.g = false, 120); };
$('btnMed').onclick = useMed;
$('w1').onclick = () => switchWeapon('saber');
$('w2').onclick = () => switchWeapon('musket');
$('w3').onclick = () => switchWeapon('pistol');
$('w4').onclick = () => switchWeapon('hammer');
$('btnSound').onclick = () => { const m = Sound.toggleMute(); $('btnSound').textContent = m ? '🔇' : '🔊'; };
$('btnFullscreen').onclick = () => {
  const el = document.documentElement;
  if (!document.fullscreenElement) el.requestFullscreen && el.requestFullscreen();
  else document.exitFullscreen && document.exitFullscreen();
};
$('btnTopMenu').onclick = () => { gameRunning = false; running = false; $('hud').style.display = 'none'; $('mainMenu').style.display = 'flex'; };

/* ===== 联机简化入口 ===== */
function updateLobbyPlayers(players) {
  const box = $('lobbyPlayers');
  if (!box) return;
  box.innerHTML = '';
  (players || []).forEach(p => {
    const d = document.createElement('div');
    d.className = 'lobby-player';
    d.textContent = `${p.name || p.id} ${p.isHost ? '房主' : ''} ${p.ready ? '已准备' : '等待'}`;
    box.appendChild(d);
  });
  const count = $('lobbyCount');
  if (count) count.textContent = `${(players || []).length}/10`;
}

function connectLan(addr) {
  try {
    if (ws) { ws.close(); ws = null; }
    ws = new WebSocket(addr);
    ws.onopen = () => {
      $('lanStatus').textContent = '已连接房间';
      $('lanPanel').style.display = 'none';
      $('lobbyPanel').style.display = 'flex';
      ws.send(JSON.stringify({ type: 'hello', name: $('lanName').value || '民兵' }));
    };
    ws.onmessage = ev => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.type === 'players') updateLobbyPlayers(msg.players);
        if (msg.type === 'startGame') startGame(msg.mode || 'campaign', msg.map || 'plague_front');
        if (msg.type === 'forceMenu') { gameRunning = false; running = false; $('hud').style.display = 'none'; $('mainMenu').style.display = 'flex'; }
        if (msg.type === 'chat') {
          const list = $('lobbyChatList');
          if (list) { const d = document.createElement('div'); d.className = 'chat-msg'; d.textContent = `${msg.name || msg.from}: ${msg.text}`; list.appendChild(d); list.scrollTop = list.scrollHeight; }
        }
      } catch (e) {}
    };
    ws.onerror = () => { $('lanStatus').textContent = '连接失败'; };
    ws.onclose = () => { $('lanStatus').textContent = '已断开'; };
  } catch (e) { $('lanStatus').textContent = '地址无效'; }
}

$('lanHostBtn').onclick = () => {
  try {
    if (window.Android && Android.startLanServer) {
      const res = JSON.parse(Android.startLanServer());
      if (res.ok) {
        const addr = 'ws://' + res.ip + ':' + res.port;
        $('lanStatus').textContent = '房间已开：' + addr;
        $('lobbyAddr').textContent = '房间地址：' + addr;
        $('lobbyPanel').style.display = 'flex';
        connectLan(addr);
      } else $('lanStatus').textContent = '开房失败';
    } else {
      $('lanStatus').textContent = '仅 APK 内支持本机开房';
    }
  } catch (e) { $('lanStatus').textContent = '开房异常'; }
};
$('lanJoinBtn').onclick = () => {
  let addr = $('lanAddr').value.trim();
  if (!addr.startsWith('ws://') && !addr.startsWith('wss://')) addr = 'ws://' + addr + ':8080';
  connectLan(addr);
};
$('lobbyStartBtn').onclick = () => {
  const mode = $('lobbyMode').value, map = $('lobbyMap').value;
  if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'startGame', mode, map }));
  startGame(mode, map);
};
$('lobbyReadyBtn').onclick = () => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'ready' })); };
$('lobbyLeaveBtn').onclick = () => {
  if (ws) { try { ws.close(); } catch (e) {} ws = null; }
  $('lobbyPanel').style.display = 'none';
  $('lanPanel').style.display = 'flex';
};
$('lobbyChatSend').onclick = () => {
  const inp = $('lobbyChatInput');
  if (!inp || !ws || ws.readyState !== 1) return;
  ws.send(JSON.stringify({ type: 'chat', text: inp.value }));
  inp.value = '';
};

/* 初始化 */
resize();
applyQuality();
camera.position.set(0, 2, 9);
renderer.render(scene, camera);