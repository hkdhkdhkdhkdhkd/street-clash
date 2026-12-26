/* ==========================================================
   STREET CLASH LIVE · 界面 / 输入 / 流程
   ========================================================== */
(function () {
  'use strict';

  var ROSTER = window.ROSTER || [];
  var Fight = window.Fight;
  var Renderer = window.Renderer;

  function $(id) { return document.getElementById(id); }

  var els = {
    screens: document.querySelectorAll('.screen'),
    grid: $('roster-grid'),
    filters: $('filters'),
    detail: $('detail'),
    picked: $('picked-info'),
    pickerChip: $('picker-chip'),
    lock: $('btn-lock'),
    stageWrap: $('stage-wrap'),
    canvas: $('game'),
    stageMsg: $('stage-msg'),
    overlay: $('overlay'),
    ovKicker: $('ov-kicker'),
    ovTitle: $('ov-title'),
    ovSub: $('ov-sub'),
    ovActions: $('ov-actions'),
    timer: $('timer'),
    roundLabel: $('round-label'),
    pips: $('pips')
  };
  var ctx = els.canvas.getContext('2d');

  var S = {
    screen: 'lock',
    mode: 'street',
    picks: [null, null],
    locked: [false, false],
    teamPicks: [[], []],
    bans: [],
    banMode: false,
    picker: 0,
    filter: '全部',
    summoners: ['flash', 'heal'],
    doubleJump: true,
    battle: null,
    paused: false,
    overlayOpen: false,
    endPending: false,
    endTimer: 0,
    lastPhase: '',
    lastMsg: '',
    hpShow: [100, 100],
    hudIds: ['', ''],
    hudAcc: 0,
    last: 0,
    acc: 0,
    online: false,
    onlineSide: 0,
    onlineNet: null,
    netFrame: 0,
    netDelay: 2,
    netLocalQ: {},
    netRemoteQ: {},
    netReady: false,
    netStarting: false,
    netWaitSince: 0,
    netResendAt: 0,
    profile: { name: '' },
    peerName: '',
    names: ['', ''],
    onlineTeamMode: false,
    roomCode: '',
    invite: null,
    afterName: null
  };

  var FILTERS = ['全部', '均衡', '速攻', '重装', '技巧', '远程'];

  /* ---------------- 临时昵称（只存本机，无需密码） ---------------- */
  var PROFILE_KEY = 'streetclash.profile.v1';

  function loadProfile() {
    try {
      var raw = localStorage.getItem(PROFILE_KEY);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o.name === 'string' && o.name.trim()) return { name: o.name.trim().slice(0, 12) };
      }
    } catch (e) { /* 隐私模式或禁用存储时忽略 */ }
    return { name: '' };
  }

  function saveProfile() {
    try { localStorage.setItem(PROFILE_KEY, JSON.stringify(S.profile)); } catch (e) { /* ignore */ }
  }

  function playerName() {
    return (S.profile && S.profile.name) || '游客';
  }

  function guestName() {
    return '游客' + Math.floor(100 + Math.random() * 900);
  }

  function setPlayerName(name) {
    S.profile = { name: String(name || '').trim().slice(0, 12) };
    saveProfile();
    renderPlayerName();
  }

  function renderPlayerName() {
    var titleEl = $('player-name');
    if (titleEl) titleEl.textContent = playerName();
    var onlineEl = $('online-me');
    if (onlineEl) onlineEl.textContent = playerName();
  }

  var nameModal = $('name-modal');

  function openNameModal(after) {
    S.afterName = after || null;
    if (!nameModal) { if (after) after(); return; }
    var input = $('name-input');
    if (input) input.value = S.profile.name || '';
    var msg = $('name-msg');
    if (msg) msg.textContent = '只保存在这台电脑，换电脑或清缓存后重新起名即可。';
    nameModal.hidden = false;
    setTimeout(function () { if (input) { input.focus(); input.select(); } }, 30);
  }

  function closeNameModal() {
    if (nameModal) nameModal.hidden = true;
    S.afterName = null;
  }

  function confirmName(useGuest) {
    var value = useGuest ? '' : (($('name-input') && $('name-input').value) || '');
    setPlayerName(value.trim() ? value : guestName());
    var next = S.afterName;
    if (nameModal) nameModal.hidden = true;
    S.afterName = null;
    if (next) next();
  }

  S.profile = loadProfile();

  /* ---------------- 密码锁 ---------------- */
  var LOCK_PWD = '122334';
  var lockInput = '';
  function renderLock() {
    var dots = document.querySelectorAll('#lock-dots span');
    dots.forEach(function (d, i) { d.classList.toggle('filled', i < lockInput.length); });
    $('lock-msg').textContent = '';
  }
  function pressKey(key) {
    if (lockInput.length >= LOCK_PWD.length) return;
    lockInput += key;
    renderLock();
    if (lockInput.length === LOCK_PWD.length) {
      if (lockInput === LOCK_PWD) {
        show('title');
      } else {
        $('lock-msg').textContent = '密码错误，请重新输入';
        lockInput = '';
        setTimeout(renderLock, 600);
      }
    }
  }
  function delKey() {
    lockInput = lockInput.slice(0, -1);
    renderLock();
  }
  window.addEventListener('keydown', function (e) {
    if (S.screen !== 'lock') return;
    if (/^Digit\d$/.test(e.code) || /^Numpad\d$/.test(e.code)) {
      pressKey(e.code.slice(-1));
    } else if (e.code === 'Backspace' || e.code === 'Delete') {
      delKey();
    }
  });

  /* ---------------- 键位 ---------------- */
  var P1MAP = {
    left: ['KeyA'], right: ['KeyD'], up: ['KeyW'], down: ['KeyS'],
    jump: ['KeyC'], crouch: ['KeyX'],
    light: ['KeyJ'], heavy: ['KeyK'], kick: ['KeyL'],
    impact: ['KeyE'], parry: ['KeyR'], rush: ['KeyF'], super: ['Space'], burst: ['KeyT'],
    summoner: ['KeyV'],
    skills: [['KeyU'], ['KeyI'], ['KeyO'], ['KeyP'], ['KeyQ']]
  };
  var P2MAP = {
    left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'],
    jump: ['Period'], crouch: ['Slash'],
    light: ['Digit1', 'Numpad1'], heavy: ['Digit2', 'Numpad2'], kick: ['Digit3', 'Numpad3'],
    impact: ['Digit4', 'Numpad4'], parry: ['Digit5', 'Numpad5'], rush: ['Digit6', 'Numpad6'],
    super: ['Enter', 'NumpadEnter'], burst: ['Equal', 'NumpadAdd'],
    summoner: ['Comma'],
    skills: [['Digit7', 'Numpad7'], ['Digit8', 'Numpad8'], ['Digit9', 'Numpad9'], ['Digit0', 'Numpad0'], ['Minus', 'NumpadSubtract']]
  };
  var GAME_KEYS = {};
  [P1MAP, P2MAP].forEach(function (m) {
    Object.keys(m).forEach(function (k) {
      if (k === 'skills') m.skills.forEach(function (arr) { arr.forEach(function (c) { GAME_KEYS[c] = 1; }); });
      else m[k].forEach(function (c) { GAME_KEYS[c] = 1; });
    });
  });
  GAME_KEYS.Escape = 1;

  var held = new Set();
  var pressed = new Set();

  window.addEventListener('keydown', function (e) {
    if (S.screen === 'battle' && GAME_KEYS[e.code]) e.preventDefault();
    if (e.repeat) return;
    held.add(e.code);
    pressed.add(e.code);
    if (e.code === 'Escape' && S.screen === 'battle' && S.battle) togglePause();
  });
  window.addEventListener('keyup', function (e) {
    held.delete(e.code);
  });
  window.addEventListener('blur', function () {
    held.clear();
    pressed.clear();
  });
  // 切到后台时清空按键并重置计时，回来不会因时间跳变而瞬移
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      held.clear();
      pressed.clear();
    }
    S.last = 0;
  });

  function isHeld(arr) { for (var i = 0; i < arr.length; i++) if (held.has(arr[i])) return true; return false; }
  function wasPressed(arr) { for (var i = 0; i < arr.length; i++) if (pressed.has(arr[i])) return true; return false; }

  function buildInput(map) {
    return {
      held: {
        left: isHeld(map.left), right: isHeld(map.right),
        up: isHeld(map.up), down: isHeld(map.down)
      },
      press: {
        up: wasPressed(map.up),
        light: wasPressed(map.light), heavy: wasPressed(map.heavy), kick: wasPressed(map.kick),
        impact: wasPressed(map.impact), parry: wasPressed(map.parry), rush: wasPressed(map.rush),
        super: wasPressed(map.super),
        burst: wasPressed(map.burst),
        summoner: wasPressed(map.summoner),
        skills: map.skills.map(wasPressed)
      }
    };
  }

  /* ---------------- 联机输入编码 ---------------- */
  var FIXED_DT = 1 / 60;

  function netInputBits(map) {
    var b = 0;
    if (isHeld(map.left)) b |= 1;
    if (isHeld(map.right)) b |= 2;
    if (isHeld(map.up)) b |= 4;
    if (isHeld(map.down)) b |= 8;
    if (wasPressed(map.up)) b |= 16;
    if (wasPressed(map.light)) b |= 32;
    if (wasPressed(map.heavy)) b |= 64;
    if (wasPressed(map.kick)) b |= 128;
    if (wasPressed(map.impact)) b |= 256;
    if (wasPressed(map.parry)) b |= 512;
    if (wasPressed(map.rush)) b |= 1024;
    if (wasPressed(map.super)) b |= 2048;
    if (wasPressed(map.burst)) b |= 4096;
    if (wasPressed(map.summoner)) b |= 8192;
    for (var i = 0; i < 5; i++) if (wasPressed(map.skills[i])) b |= 16384 << i;
    pressed.clear();
    return b;
  }

  function inputFromBits(b) {
    return {
      held: { left: !!(b & 1), right: !!(b & 2), up: !!(b & 4), down: !!(b & 8) },
      press: {
        up: !!(b & 16), light: !!(b & 32), heavy: !!(b & 64), kick: !!(b & 128),
        impact: !!(b & 256), parry: !!(b & 512), rush: !!(b & 1024),
        super: !!(b & 2048), burst: !!(b & 4096), summoner: !!(b & 8192),
        skills: [
          !!(b & 16384), !!(b & 32768), !!(b & 65536),
          !!(b & 131072), !!(b & 262144)
        ]
      }
    };
  }

  function onlineSend(msg) {
    if (S.onlineNet) S.onlineNet.send(msg);
  }

  function initNetFight(delay) {
    S.netFrame = 0;
    S.netLocalQ = {};
    S.netRemoteQ = {};
    S.netDelay = Math.max(2, Math.min(6, delay || 2));
    S.netReady = true;
    S.netStarting = true;
    S.netWaitSince = 0;
    S.netResendAt = 0;
    var map = S.onlineSide === 0 ? P1MAP : P2MAP;
    // 先把前几帧的输入排好并发出，避免开局互相等待
    for (var i = 0; i < S.netDelay; i++) {
      var bits = netInputBits(map);
      S.netLocalQ[i] = bits;
      onlineSend({ t: 'input', f: i, b: bits });
    }
  }

  function resendInputs(from, to) {
    for (var f = from; f <= to; f++) {
      if (S.netLocalQ[f] !== undefined) onlineSend({ t: 'input', f: f, b: S.netLocalQ[f] });
    }
  }

  function netStep() {
    if (!S.netReady) return false;
    var f = S.netFrame;
    var sched = f + S.netDelay;
    if (S.netLocalQ[sched] === undefined) {
      var map = S.onlineSide === 0 ? P1MAP : P2MAP;
      var bits = netInputBits(map);
      S.netLocalQ[sched] = bits;
      onlineSend({ t: 'input', f: sched, b: bits });
    }
    var lb = S.netLocalQ[f];
    var rb = S.netRemoteQ[f];
    if (lb === undefined || rb === undefined) {
      if (!S.netWaitSince) S.netWaitSince = performance.now();
      var now = performance.now();
      // 对端输入迟迟未到：主动重发最近几帧并请求补帧，避免一直卡在开局
      if (now - S.netResendAt > 250) {
        S.netResendAt = now;
        resendInputs(f, f + S.netDelay);
        onlineSend({ t: 'sync', f: f });
      }
      return false;
    }
    S.netWaitSince = 0;
    S.netResendAt = 0;
    var li = inputFromBits(lb);
    var ri = inputFromBits(rb);
    S.battle.update(FIXED_DT, S.onlineSide === 0 ? [li, ri] : [ri, li]);
    S.netFrame++;
    // 保留最近一小段输入用于补发，更早的丢掉
    if ((S.netFrame & 127) === 0) {
      var cut = S.netFrame - 300;
      Object.keys(S.netLocalQ).forEach(function (k) { if (+k < cut) delete S.netLocalQ[k]; });
      Object.keys(S.netRemoteQ).forEach(function (k) { if (+k < cut) delete S.netRemoteQ[k]; });
    }
    return true;
  }

  function resolveIds(ids) {
    return (ids || []).map(function (id) {
      return ROSTER.find(function (x) { return x.id === id; });
    }).filter(Boolean);
  }

  function teamIds(side) {
    return S.teamPicks[side].map(function (f) { return f.id; });
  }

  function applyOnlinePick(msg) {
    if (!S.online) return;
    var other = 1 - S.onlineSide;
    if (Array.isArray(msg.team) && msg.team.length) {
      S.teamPicks[other] = resolveIds(msg.team);
      S.picks[other] = S.mode === 'ninja' ? null : S.teamPicks[other][0] || null;
    } else if (msg.id) {
      var f = ROSTER.find(function (x) { return x.id === msg.id; });
      if (!f) return;
      S.picks[other] = f;
    }
    if (msg.sum) {
      S.summoners[other] = msg.sum;
      var sel = $('summoner-' + other);
      if (sel) { sel.value = msg.sum; sel.title = summonerDef(msg.sum).d; }
    }
    renderGrid();
    renderPicked();
  }

  function onlineSelectionReady() {
    if (S.mode === 'ninja') {
      return S.locked[0] && S.locked[1] &&
        S.teamPicks[0].length >= 3 && S.teamPicks[1].length >= 3;
    }
    return S.locked[0] && S.locked[1] && !!S.picks[0] && !!S.picks[1];
  }

  function maybeStartOnline() {
    if (!S.online || S.onlineSide !== 0 || S.netStarting) return;
    if (!onlineSelectionReady()) return;
    S.netStarting = true;
    var team0 = S.mode === 'ninja' ? teamIds(0) : [S.picks[0].id];
    var team1 = S.mode === 'ninja' ? teamIds(1) : [S.picks[1].id];
    S.names = [playerName(), S.peerName || '对手'];
    var cfg = {
      mode: S.mode,
      p1: team0[0],
      p2: team1[0],
      team: [team0, team1],
      sum: [S.summoners[0], S.summoners[1]],
      dj: S.doubleJump,
      bans: S.bans.slice(),
      names: S.names.slice(),
      delay: S.onlineNet ? S.onlineNet.inputDelay() : 2
    };
    startBattle(true);
    onlineSend({ t: 'start', cfg: cfg });
    initNetFight(cfg.delay);
  }

  function applyOnlineStart(cfg) {
    if (!cfg) return;
    var ids0 = cfg.team && cfg.team[0] && cfg.team[0].length ? cfg.team[0] : [cfg.p1];
    var ids1 = cfg.team && cfg.team[1] && cfg.team[1].length ? cfg.team[1] : [cfg.p2];
    var a = resolveIds(ids0);
    var b = resolveIds(ids1);
    if (!a.length || !b.length) return;
    S.onlineTeamMode = cfg.mode === 'ninja';
    S.mode = S.onlineTeamMode ? 'ninja' : 'street';
    S.bans = (cfg.bans || []).slice();
    S.picks = [a[0], b[0]];
    if (S.mode === 'ninja') S.teamPicks = [a, b];
    else S.teamPicks = [[], []];
    S.summoners = [cfg.sum[0] || 'flash', cfg.sum[1] || 'heal'];
    S.doubleJump = !!cfg.dj;
    S.names = (cfg.names && cfg.names.length === 2)
      ? cfg.names.slice(0, 2)
      : [S.peerName || '对手', playerName()];
    renderDoubleJump();
    S.netStarting = true;
    startBattle(true);
    initNetFight(cfg.delay);
    closeOnlineModal();
  }

  function advanceOnlineRound() {
    var b = S.battle;
    if (!b || b.phase !== 'roundOver') return;
    closeOverlay();
    b.nextRound();
    S.endPending = false;
    S.lastPhase = 'intro';
    S.lastMsg = '';
    S.acc = 0;
    updateHUD(0);
    showMsg('ROUND ' + b.round);
  }

  function handleHello(msg) {
    S.peerName = String(msg.name || '对手').slice(0, 12);
    if (S.onlineSide === 1 && msg.host) {
      var want = msg.mode === 'ninja';
      if (want !== S.onlineTeamMode) {
        S.onlineTeamMode = want;
        S.mode = want ? 'ninja' : 'street';
        if (S.screen === 'select') {
          resetSelect();
          syncSummonerLocks();
          renderDoubleJump();
        }
      }
    }
    updatePeerLabel();
  }

  function updatePeerLabel() {
    var box = $('online-peer');
    if (!box || !S.peerName) return;
    box.hidden = false;
    var nm = $('online-peer-name');
    var md = $('online-peer-mode');
    if (nm) nm.textContent = S.peerName;
    if (md) md.textContent = S.onlineTeamMode ? '3v3 火影' : '1v1 街霸';
  }

  function sendBans() {
    if (S.online) onlineSend({ t: 'bans', list: S.bans.slice() });
  }

  function clearBannedSelections() {
    for (var p = 0; p < 2; p++) {
      if (S.picks[p] && isBanned(S.picks[p])) S.picks[p] = null;
      S.teamPicks[p] = S.teamPicks[p].filter(function (f) { return !isBanned(f); });
    }
  }

  function applyBanList(list) {
    S.bans = (list || []).slice();
    clearBannedSelections();
    renderGrid();
    renderDetail(S.picks[S.online ? S.onlineSide : S.picker]);
    renderPicked();
  }

  function handleNetMessage(msg) {
    if (!msg || !msg.t) return;
    if (msg.t === 'hello') { handleHello(msg); return; }
    if (msg.t === 'bans') {
      // 任意一方锁定后不再接受新的禁用，避免把已锁定的队伍改乱
      if (!S.locked[0] && !S.locked[1] && !S.netStarting) applyBanList(msg.list);
      return;
    }
    if (msg.t === 'pick') { applyOnlinePick(msg); return; }
    if (msg.t === 'sum') {
      var other = 1 - S.onlineSide;
      if (S.locked[other]) return;
      S.summoners[other] = msg.sum;
      var sel = $('summoner-' + other);
      if (sel) { sel.value = msg.sum; sel.title = summonerDef(msg.sum).d; }
      return;
    }
    if (msg.t === 'lock') {
      applyOnlinePick(msg);
      S.locked[1 - S.onlineSide] = true;
      S.banMode = false;
      renderGrid();
      renderPicked();
      maybeStartOnline();
      return;
    }
    if (msg.t === 'start') { applyOnlineStart(msg.cfg); return; }
    if (msg.t === 'input') {
      if (S.online) S.netRemoteQ[msg.f] = msg.b;
      return;
    }
    if (msg.t === 'sync') {
      resendInputs(msg.f, msg.f + S.netDelay);
      return;
    }
    if (msg.t === 'nextRoundReq') {
      if (S.onlineSide === 0) {
        advanceOnlineRound();
        onlineSend({ t: 'nextRound' });
      }
      return;
    }
    if (msg.t === 'nextRound') { advanceOnlineRound(); return; }
    if (msg.t === 'backSelect') {
      onlineBackToSelect(false);
      return;
    }
    if (msg.t === 'pause') {
      S.paused = !!msg.on;
      S.acc = 0;
      if (msg.on) {
        showMsg('对手已暂停');
      } else if (S.overlayOpen) {
        closeOverlay();
      }
      return;
    }
  }

  function handleNetClose(reason) {
    if (!S.online) {
      setOnlineStatus(reason || '连接已断开');
      return;
    }
    S.netReady = false;
    if (S.screen === 'battle') {
      S.paused = true;
      openOverlay('ONLINE', '连接已断开', reason || '对手已离开对局', [{
        label: '返回标题',
        primary: true,
        fn: function () {
          closeOverlay();
          leaveOnline();
          show('title');
        }
      }]);
    } else {
      setOnlineStatus(reason || '连接已断开');
      S.online = false;
      S.onlineSide = 0;
      show('title');
    }
  }

  /* ---------------- 屏幕 ---------------- */
  function show(name) {
    S.screen = name;
    els.screens.forEach(function (s) {
      s.classList.toggle('active', s.id === 'screen-' + name);
    });
    if (name === 'battle') requestAnimationFrame(fitCanvas);
    if (name === 'title' && S.invite) setTimeout(showInvite, 80);
  }

  function fitCanvas() {
    var r = els.stageWrap.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var scale = Math.min(r.width / 1280, r.height / 720);
    var cw = Math.round(1280 * scale);
    var ch = Math.round(720 * scale);
    els.canvas.style.width = cw + 'px';
    els.canvas.style.height = ch + 'px';
  }
  window.addEventListener('resize', fitCanvas);

  /* ---------------- 选人 ---------------- */
  function buildFilters() {
    els.filters.innerHTML = FILTERS.map(function (f) {
      return '<button class="chip' + (f === S.filter ? ' active' : '') + '" data-f="' + f + '">' + f + '</button>';
    }).join('');
  }

  function rosterList() {
    return ROSTER.filter(function (f) { return S.filter === '全部' || f.tag === S.filter; });
  }

  function cardHTML(f) {
    var cls = 'card';
    if (f.id === 'haokedong') cls += ' is-king';
    var team0 = S.teamPicks[0].indexOf(f);
    var team1 = S.teamPicks[1].indexOf(f);
    var inTeam = team0 >= 0 || team1 >= 0;
    if (S.picks[0] === f || team0 >= 0) cls += ' is-p1';
    if (S.picks[1] === f || team1 >= 0) cls += ' is-p2';
    if (isBanned(f)) cls += ' is-banned';
    var badge;
    if (inTeam) badge = 'P' + (team0 >= 0 ? 1 : 2);
    else if (S.mode === 'ninja') badge = (S.picks[0] === f || S.picks[1] === f) ? '待定' : '';
    else if (S.picks[1] === f && S.picks[0] === f) badge = 'P1/2';
    else if (S.picks[0] === f) badge = 'P1';
    else if (S.picks[1] === f) badge = 'P2';
    else badge = '';
    return '<button class="' + cls + '" style="--h:' + f.hue + '" data-id="' + f.id + '">' +
      '<span class="card-art"><span class="card-kanji">' + f.kanji + '</span></span>' +
      (f.id === 'haokedong' ? '<span class="card-king">T0</span>' : '') +
      '<span class="card-tag">' + f.tag + '</span>' +
      '<span class="card-badge">' + badge + '</span>' +
      '<span class="card-name"><b>' + f.name + '</b><small>' + f.en + '</small></span>' +
      '</button>';
  }

  function renderGrid() {
    els.grid.innerHTML = rosterList().map(cardHTML).join('');
  }

  function renderPicked() {
    if (S.mode === 'ninja') {
      var html = '';
      for (var p = 0; p < 2; p++) {
        var tag;
        if (S.online) {
          var pn = S.names[p] || (p === S.onlineSide ? playerName() : (S.peerName || '对手'));
          tag = (p === S.onlineSide ? '你' : '对手') + (pn ? ' · ' + pn : '');
        } else {
          tag = 'P' + (p + 1);
        }
        html += '<span class="pick ' + (p ? 'p2' : 'p1') + '"><b>' + tag + '</b> ';
        for (var k = 0; k < 3; k++) {
          var tf = S.teamPicks[p][k];
          html += tf
            ? '<i class="slot filled" style="--h:' + tf.hue + '">' + tf.name + '</i>'
            : '<i class="slot">第 ' + (k + 1) + ' 位</i>';
        }
        html += '</span>';
      }
      els.picked.innerHTML = html;
      var cur = S.picker;
      var slotNo = Math.min(3, S.teamPicks[cur].length + 1);
      var done = S.locked[cur] || S.teamPicks[cur].length >= 3;
      if (S.online) {
        els.pickerChip.textContent = done
          ? '联机 3v3 · 你已锁定，等待对手'
          : '联机 3v3 · 你是 P' + (cur + 1) + ' · 第 ' + slotNo + ' / 3 位';
      } else {
        els.pickerChip.textContent = '火影 3v3 · P' + (cur + 1) + ' 第 ' + slotNo + ' / 3 位';
      }
      els.pickerChip.classList.toggle('p2', cur === 1);
      els.lock.textContent = done
        ? (S.online ? '等待对手' : 'P' + (cur + 1) + ' 已选满')
        : 'P' + (cur + 1) + ' 锁定第 ' + slotNo + ' 位';
      els.lock.disabled = !S.picks[cur] || (S.online && (S.locked[cur] || S.netStarting));
      renderBanRow();
      return;
    }
    var a = S.picks[0], b = S.picks[1];
    var txt = '';
    var label0 = S.online ? ' · ' + (S.onlineSide === 0 ? '你' : '对手') + (S.names[0] ? ' · ' + S.names[0] : '') : '';
    var label1 = S.online ? ' · ' + (S.onlineSide === 1 ? '你' : '对手') + (S.names[1] ? ' · ' + S.names[1] : '') : '';
    if (a) txt += '<span class="pick p1"><b>' + a.name + '</b> ' + a.style + label0 + '</span>';
    else txt += '<span class="pick p1 muted">' + (S.online && S.onlineSide === 0 ? '你 · 待选择' : 'P1 待选择') + '</span>';
    if (b) txt += '<span class="pick p2"><b>' + b.name + '</b> ' + b.style + label1 + '</span>';
    else txt += '<span class="pick p2 muted">' + (S.online && S.onlineSide === 1 ? '你 · 待选择' : 'P2 待选择') + '</span>';
    els.picked.innerHTML = txt;

    if (S.online) {
      var me = S.onlineSide;
      var peer = S.peerName ? ' · 对手 ' + S.peerName : '';
      els.pickerChip.textContent = S.locked[me]
        ? '联机 · P' + (me + 1) + ' 已锁定，等待对手' + peer
        : '联机 · 你是 P' + (me + 1) + peer;
      els.pickerChip.classList.toggle('p2', me === 1);
      els.lock.textContent = S.locked[me] ? '等待对手' : '锁定角色';
      els.lock.disabled = S.locked[me] || !S.picks[me];
      var mySel = $('summoner-' + me);
      if (mySel) mySel.disabled = S.locked[me];
      renderBanRow();
      return;
    }

    els.pickerChip.textContent = S.picker === 0 ? 'P1 选择中' : 'P2 选择中';
    els.pickerChip.classList.toggle('p2', S.picker === 1);
    els.lock.textContent = S.picker === 0 ? 'P1 锁定' : 'P2 锁定';
    els.lock.disabled = !S.picks[S.picker];
    renderBanRow();
  }

  function statBar(label, val, max) {
    var pct = Math.round(Math.min(100, val / max * 100));
    return '<div class="stat"><span class="stat-label">' + label + '</span>' +
      '<span class="stat-track"><i style="width:' + pct + '%"></i></span>' +
      '<span class="stat-num">' + val + '</span></div>';
  }

  function renderDetail(f) {
    if (!f) {
      els.detail.innerHTML = '<div class="detail-empty">选择一名角色查看详情</div>';
      return;
    }
    var keys = S.picker === 0 ? ['U', 'I', 'O', 'P', 'Q'] : ['7', '8', '9', '0', '-'];
    var skills = f.skills.map(function (s, i) {
      return '<div class="skill-item">' +
        '<span class="sk-key">' + keys[i] + '</span>' +
        '<div class="sk-body"><div class="sk-head"><b>' + s.n + '</b>' +
        '<span class="sk-cost">' + (s.c ? '驱动 ' + s.c : '无消耗') + (s.cd ? ' · 冷却 ' + s.cd + 's' : '') + '</span></div>' +
        '<p>' + s.d + '</p></div></div>';
    }).join('');
    els.detail.innerHTML =
      '<div class="detail-hero" style="--h:' + f.hue + '">' +
        '<div class="detail-emblem"><span>' + f.kanji + '</span></div>' +
        '<div class="detail-id"><h2>' + f.name + '</h2>' +
        '<div class="detail-en">' + f.en + '</div>' +
        '<div class="detail-meta">' + f.style + ' · <em>' + f.tag + '</em></div></div>' +
      '</div>' +
      '<div class="stats">' +
        statBar('体力', f.hp, 116) + statBar('攻击', f.atk, 14) +
        statBar('防御', f.def, 13) + statBar('速度', f.spd, 14) +
      '</div>' +
      '<div class="skill-title">专属技能 <span>SPECIALS</span></div>' +
      '<div class="skill-list">' + skills + '</div>' +
      '<div class="super-card" style="--h:' + f.hue + '">' +
        '<div class="super-head"><span>超必杀</span><b>' + f.super.n + '</b></div>' +
        '<p>' + f.super.d + '</p>' +
      '</div>';
  }

  // ---------------- 禁选 ----------------
  var BAN_PWD = '20120910';
  var pwdTarget = null;

  function isBanned(f) {
    return S.bans.indexOf(f.id) >= 0;
  }
  function flashNotice(msg) {
    els.pickerChip.textContent = msg;
    els.pickerChip.classList.add('shake');
    setTimeout(function () {
      els.pickerChip.classList.remove('shake');
      renderPicked();
    }, 900);
  }
  function renderBanRow() {
    var s = $('ban-status');
    if (!s) return;
    var btn = $('btn-ban-mode');
    var n = S.bans.length;
    if (S.online) {
      var frozen = S.locked[0] || S.locked[1] || S.netStarting;
      s.innerHTML = '联机共享禁用 · 已禁用 <span class="' + (n ? 'on' : '') + '">' + n + '</span> 名' +
        (S.banMode ? ' · 点击角色切换禁用' : (frozen ? ' · 已锁定，不可再改' : ' · 双方同步生效'));
      if (!btn) return;
      btn.classList.toggle('active', S.banMode);
      btn.textContent = S.banMode ? '退出禁用' : '进入禁用';
      btn.disabled = frozen;
      return;
    }
    s.innerHTML = '已禁用 <span class="' + (n ? 'on' : '') + '">' + n + '</span> 名 · 数量不限' +
      (S.banMode ? ' · 点击角色切换禁用' : '');
    if (!btn) return;
    btn.classList.toggle('active', S.banMode);
    btn.textContent = S.banMode ? '退出禁用' : '进入禁用';
    btn.disabled = !S.banMode && S.locked[S.picker];
  }
  function toggleBanMode() {
    if (S.online ? (S.locked[0] || S.locked[1] || S.netStarting) : S.locked[S.picker]) {
      flashNotice(S.online ? '已锁定，无法再改禁用' : '已锁定，无法禁用');
      return;
    }
    S.banMode = !S.banMode;
    renderBanRow();
  }
  function applyBan(f) {
    if (isBanned(f)) return;
    S.bans.push(f.id);
    clearBannedSelections();
    sendBans();
    renderDetail(S.picks[S.online ? S.onlineSide : S.picker]);
    renderGrid();
    renderPicked();
  }
  function toggleBan(f) {
    if (S.online && (S.locked[0] || S.locked[1] || S.netStarting)) {
      flashNotice('已锁定，无法再改禁用');
      return;
    }
    var i = S.bans.indexOf(f.id);
    if (i >= 0) {
      S.bans.splice(i, 1);
      sendBans();
      renderGrid();
      renderPicked();
      return;
    }
    if (f.id === 'haokedong') { openBanPwd(f); return; }
    applyBan(f);
  }

  /* 禁用受保护角色时的密码弹层 */
  var banPwdEl = $('ban-pwd');
  var banPwdInput = $('ban-pwd-input');
  var banPwdMsg = $('ban-pwd-msg');

  function openBanPwd(f) {
    if (!banPwdEl) return;
    pwdTarget = f;
    $('ban-pwd-title').textContent = '禁用 ' + f.name;
    banPwdInput.value = '';
    banPwdMsg.textContent = '';
    banPwdEl.hidden = false;
    setTimeout(function () { banPwdInput.focus(); }, 30);
  }
  function closeBanPwd() {
    pwdTarget = null;
    if (banPwdEl) banPwdEl.hidden = true;
  }
  function confirmBanPwd() {
    if (!pwdTarget) return;
    if (banPwdInput.value.trim() !== BAN_PWD) {
      banPwdMsg.textContent = '密码错误，无法禁用';
      banPwdInput.value = '';
      banPwdInput.focus();
      return;
    }
    var f = pwdTarget;
    closeBanPwd();
    applyBan(f);
  }
  if (banPwdEl) {
    $('ban-pwd-ok').addEventListener('click', confirmBanPwd);
    $('ban-pwd-cancel').addEventListener('click', closeBanPwd);
    banPwdEl.addEventListener('click', function (e) { if (e.target === banPwdEl) closeBanPwd(); });
    banPwdInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); confirmBanPwd(); }
      else if (e.key === 'Escape') { e.preventDefault(); closeBanPwd(); }
      e.stopPropagation();
    });
  }

  function pick(f) {
    if (S.online && S.picker !== S.onlineSide) return;
    if (S.locked[S.picker]) return;
    if (isBanned(f)) { flashNotice('该角色已被禁用'); return; }
    if (S.mode === 'ninja') {
      if (S.teamPicks[0].indexOf(f) >= 0 || S.teamPicks[1].indexOf(f) >= 0) { flashNotice('该角色已在队伍中'); return; }
      if (S.picks[1 - S.picker] === f) { flashNotice('该角色正被对手选中'); return; }
    }
    S.picks[S.picker] = f;
    if (S.online && S.mode === 'street') {
      onlineSend({ t: 'pick', id: f.id, sum: S.summoners[S.onlineSide] });
    }
    renderGrid();
    renderDetail(f);
    renderPicked();
  }

  function lockPick() {
    if (S.online) {
      var me = S.onlineSide;
      if (S.locked[me] || S.netStarting) return;
      if (!S.picks[me]) {
        els.pickerChip.classList.add('shake');
        setTimeout(function () { els.pickerChip.classList.remove('shake'); }, 400);
        return;
      }
      S.banMode = false;
      if (S.mode === 'ninja') {
        S.teamPicks[me].push(S.picks[me]);
        S.picks[me] = null;
        if (S.teamPicks[me].length >= 3) S.locked[me] = true;
        onlineSend({ t: 'lock', team: teamIds(me), sum: S.summoners[me], mode: 'ninja' });
        renderGrid();
        renderDetail(null);
        renderPicked();
        els.pickerChip.classList.add('flash');
        setTimeout(function () { els.pickerChip.classList.remove('flash'); }, 500);
        maybeStartOnline();
        return;
      }
      S.locked[me] = true;
      onlineSend({ t: 'lock', id: S.picks[me].id, sum: S.summoners[me], mode: 'street' });
      renderGrid();
      renderPicked();
      maybeStartOnline();
      return;
    }
    if (S.locked[S.picker]) return;
    if (!S.picks[S.picker]) {
      els.pickerChip.classList.add('shake');
      setTimeout(function () { els.pickerChip.classList.remove('shake'); }, 400);
      return;
    }
    if (S.mode === 'ninja') {
      var p = S.picker;
      S.teamPicks[p].push(S.picks[p]);
      S.picks[p] = null;
      S.banMode = false;
      if (S.teamPicks[p].length >= 3) {
        S.locked[p] = true;
        if (p === 0) {
          S.picker = 1;
          renderGrid();
          renderDetail(null);
          renderPicked();
          els.pickerChip.classList.add('flash');
          setTimeout(function () { els.pickerChip.classList.remove('flash'); }, 500);
        } else {
          startBattle();
        }
      } else {
        renderGrid();
        renderDetail(null);
        renderPicked();
        els.pickerChip.classList.add('flash');
        setTimeout(function () { els.pickerChip.classList.remove('flash'); }, 500);
      }
      return;
    }
    S.locked[S.picker] = true;
    S.banMode = false;
    if (S.picker === 0) {
      S.picker = 1;
      renderGrid();
      renderDetail(S.picks[1]);
      renderPicked();
      els.pickerChip.classList.add('flash');
      setTimeout(function () { els.pickerChip.classList.remove('flash'); }, 500);
    } else {
      startBattle();
    }
  }

  function resetSelect() {
    S.picks = [null, null];
    S.locked = [false, false];
    S.teamPicks = [[], []];
    S.picker = S.online ? S.onlineSide : 0;
    S.filter = '全部';
    S.bans = [];
    S.banMode = false;
    S.netStarting = false;
    S.netReady = false;
    S.netFrame = 0;
    S.netLocalQ = {};
    S.netRemoteQ = {};
    S.netWaitSince = 0;
    S.netResendAt = 0;
    S.acc = 0;
    S.hudIds = ['', ''];
    closeBanPwd();
    buildFilters();
    renderGrid();
    renderDetail(null);
    renderPicked();
  }

  els.filters.addEventListener('click', function (e) {
    var b = e.target.closest('.chip');
    if (!b) return;
    S.filter = b.dataset.f;
    buildFilters();
    renderGrid();
  });

  els.grid.addEventListener('click', function (e) {
    var card = e.target.closest('.card');
    if (!card) return;
    var f = ROSTER.find(function (x) { return x.id === card.dataset.id; });
    if (f) { if (S.banMode) toggleBan(f); else pick(f); }
  });

  $('btn-lock').addEventListener('click', lockPick);
  $('btn-random').addEventListener('click', function () {
    if (S.locked[S.picker]) return;
    var pool = rosterList().filter(function (f) {
      if (isBanned(f)) return false;
      if (S.mode === 'ninja' && (S.teamPicks[0].indexOf(f) >= 0 || S.teamPicks[1].indexOf(f) >= 0 || S.picks[1 - S.picker] === f)) return false;
      return true;
    });
    if (!pool.length) return;
    pick(pool[Math.floor(Math.random() * pool.length)]);
  });
  $('btn-reset').addEventListener('click', function () {
    if (S.online) { flashNotice('联机模式直接点其他角色改选'); return; }
    resetSelect();
  });
  $('btn-ban-mode').addEventListener('click', toggleBanMode);
  $('btn-start').addEventListener('click', function () {
    if (S.online) leaveOnline();
    S.mode = 'street';
    resetSelect();
    syncSummonerLocks();
    show('select');
  });
  var ninjaStart = $('btn-start-ninja');
  if (ninjaStart) ninjaStart.addEventListener('click', function () {
    if (S.online) leaveOnline();
    S.mode = 'ninja';
    resetSelect();
    syncSummonerLocks();
    show('select');
  });
  $('btn-back-title').addEventListener('click', function () {
    if (S.online) leaveOnline();
    show('title');
  });

  // 二段跳开关（选人页）
  var djBtn = $('btn-dj');
  function renderDoubleJump() {
    if (!djBtn) return;
    djBtn.classList.toggle('on', S.doubleJump);
    djBtn.querySelector('b').textContent = S.doubleJump ? '开' : '关';
    djBtn.disabled = S.online && S.onlineSide !== 0;
  }
  if (djBtn) {
    djBtn.addEventListener('click', function () {
      S.doubleJump = !S.doubleJump;
      renderDoubleJump();
    });
  }
  renderDoubleJump();
  $('btn-rules').addEventListener('click', function () { $('rules-modal').classList.add('show'); });
  $('btn-close-rules').addEventListener('click', function () { $('rules-modal').classList.remove('show'); });
  $('rules-modal').addEventListener('click', function (e) {
    if (e.target === $('rules-modal')) $('rules-modal').classList.remove('show');
  });

  /* ---------------- 战斗 HUD ---------------- */
  var SKILL_KEYS = [['U', 'I', 'O', 'P', 'Q'], ['7', '8', '9', '0', '−']];

  function buildSkillChips(i) {
    var f = S.battle.f[i];
    var html = '';
    f.def.skills.forEach(function (sk, idx) {
      html += '<div class="sk" data-i="' + idx + '">' +
        '<kbd>' + SKILL_KEYS[i][idx] + '</kbd>' +
        '<span class="sk-n">' + sk.n + '</span>' +
        '<span class="sk-s">就绪</span>' +
        '<i class="sk-bar"></i></div>';
    });
    $('skills-' + i).innerHTML = html;
  }

  function updateSkillChips(i) {
    var f = S.battle.f[i];
    var chips = $('skills-' + i).children;
    for (var c = 0; c < chips.length; c++) {
      var sk = f.def.skills[c];
      if (!sk) { chips[c].style.display = 'none'; continue; }
      var cd = f.cds[c] || 0;
      var total = 1.1 + (sk.cd || 0) * 1.6;
      var cost = sk.c || 0;
      var chip = chips[c];
      var ready = cd <= 0 && f.drive >= cost;
      chip.classList.toggle('ready', ready);
      chip.classList.toggle('cool', cd > 0);
      chip.classList.toggle('nodrive', cd <= 0 && f.drive < cost);
      chip.querySelector('.sk-s').textContent =
        cd > 0 ? cd.toFixed(1) + 's' : (f.drive < cost ? '驱动不足' : '就绪');
      chip.querySelector('.sk-bar').style.width =
        cd > 0 ? ((1 - cd / total) * 100) + '%' : '100%';
    }
  }

  var KEYGUIDE = {
    0: { left: 'A', right: 'D', up: 'W', down: 'S', light: 'J', heavy: 'K', kick: 'L', impact: 'E', parry: 'R', rush: 'F', super: '空格', burst: 'T', summoner: 'V', skills: ['U', 'I', 'O', 'P', 'Q'] },
    1: { left: '←', right: '→', up: '↑', down: '↓', light: '1', heavy: '2', kick: '3', impact: '4', parry: '5', rush: '6', super: '回车', burst: '=', summoner: ',', skills: ['7', '8', '9', '0', '-'] }
  };

  function summonerDef(id) {
    var list = window.SUMMONERS || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return list[0];
  }

  function buildSummonerChip(i) {
    var s = summonerDef(S.battle.summoners[i]);
    var slot = $('summoner-slot-' + i);
    if (!slot || !s) return;
    slot.innerHTML = '<div class="sk summoner-sk" id="summoner-chip-' + i + '">' +
      '<kbd>' + KEYGUIDE[i].summoner + '</kbd>' +
      '<span class="sk-n">' + s.name + '</span>' +
      '<span class="sk-s">就绪</span>' +
      '<i class="sk-bar"></i></div>';
  }

  function updateSummonerChip(i) {
    var chip = $('summoner-chip-' + i);
    if (!chip) return;
    var s = summonerDef(S.battle.summoners[i]);
    var cd = S.battle.sumCd[i] || 0;
    chip.classList.toggle('ready', cd <= 0);
    chip.classList.toggle('cool', cd > 0);
    chip.querySelector('.sk-s').textContent = cd > 0 ? Math.ceil(cd) + 's' : '就绪';
    chip.querySelector('.sk-bar').style.width = cd > 0 ? ((1 - cd / s.cd) * 100) + '%' : '100%';
  }

  function skillNameFor(f, idx) {
    if (idx === 4 && f.burstT > 0) {
      if (f.def.id === 'haokedong') return '瞬影过肩摔';
      if (f.def.id === 'jamie') return '醉龙过肩摔';
    }
    return f.def.skills[idx] ? f.def.skills[idx].n : '';
  }

  // 键位提示：按当前角色实时生成（含技能名、爆发形态）
  function buildCtrl(i) {
    var f = S.battle.f[i], k = KEYGUIDE[i];
    var list = f.def.skills.map(function (sk, idx) { return k.skills[idx] + ' ' + skillNameFor(f, idx); }).join(' · ');
    var moveTxt = '移动 ' + k.left + '/' + k.right + ' · 跳 ' + k.up + ' · 蹲 ' + k.down;
    var burstTxt = '';
    if (f.def.burst) {
      var st = f.burstT > 0 ? '爆发中 ' + f.burstT.toFixed(1) + 's' : f.meter >= 100 ? '爆发形态 ' + k.burst + ' 就绪' : '爆发形态 ' + k.burst + ' ' + f.def.burst.n;
      burstTxt = ' · <em class="kg-burst' + (f.burstT > 0 ? ' on' : f.meter >= 100 ? ' ready' : '') + '">' + st + '</em>';
    }
    document.getElementById('ctrl-' + i).innerHTML =
      '<b>P' + (i + 1) + ' ' + f.def.name + '</b>' +
      '<span>' + moveTxt + '</span>' +
      '<span>轻拳 ' + k.light + ' · 重拳 ' + k.heavy + ' · 踢 ' + k.kick + ' · 驱动爆发 ' + k.impact + '</span>' +
      '<span>技能 ' + list + '</span>' +
      '<span>超必杀 ' + k.super + ' ' + f.def.super.n + ' · 招架 ' + k.parry + ' · 冲刺 ' + k.rush + burstTxt + '</span>' +
      '<span>召唤师技能 ' + k.summoner + ' ' + summonerDef(S.battle.summoners[i]).name + '</span>';
  }

  function setupBattleHUD() {
    var b = S.battle;
    S.ctrlSig = {};
    for (var i = 0; i < 2; i++) {
      var f = b.f[i];
      S.hudIds[i] = f.def.id;
      $('name-' + i).textContent = f.def.name;
      $('style-' + i).textContent = f.def.style;
      var pn = $('player-' + i);
      if (pn) {
        pn.hidden = !S.online;
        pn.textContent = S.online
          ? (i === S.onlineSide ? '你 · ' : '对手 · ') + (S.names[i] || (i === 0 ? 'P1' : 'P2'))
          : '';
      }
      $('hp-fill-' + i).style.width = '100%';
      $('hp-trail-' + i).style.width = '100%';
      $('hp-text-' + i).textContent = Math.ceil(f.hp);
      $('meter-fill-' + i).style.width = '0%';
      S.hpShow[i] = 100;
      var dr = $('drive-' + i);
      var html = '';
      for (var d = 0; d < Fight.MAX_DRIVE; d++) html += '<i><b></b></i>';
      dr.innerHTML = html;
      buildSkillChips(i);
      buildSummonerChip(i);
      buildCtrl(i);
    }
    var pipCount = b.teams ? 3 : 2;
    var pipsHtml = '';
    for (var p = 0; p < 2; p++) {
      if (p === 1) pipsHtml += '<span class="psep"></span>';
      for (var n = 0; n < pipCount; n++) pipsHtml += '<span class="pip" data-p="' + p + '"></span>';
    }
    els.pips.innerHTML = pipsHtml;
    els.overlay.classList.remove('show');
  }

  function updateHUD(dt) {
    var b = S.battle;
    var ns = $('net-status');
    if (ns) {
      if (S.online && S.onlineNet) {
        ns.hidden = false;
        var waitMs = S.netWaitSince ? performance.now() - S.netWaitSince : 0;
        ns.textContent = waitMs > 1200
          ? '等待对手 · 请保持对方窗口可见'
          : 'PING ' + (S.onlineNet.rtt || 0) + 'ms · ' + S.netDelay + 'F';
      } else {
        ns.hidden = true;
      }
    }
    for (var i = 0; i < 2; i++) {
      var f = b.f[i];
      // 3v3 换人后：姓名 / 技能 / 键位提示全部刷新
      if (S.hudIds[i] !== f.def.id) {
        S.hudIds[i] = f.def.id;
        $('name-' + i).textContent = f.def.name;
        $('style-' + i).textContent = f.def.style;
        S.hpShow[i] = 100;
        if (S.ctrlSig) S.ctrlSig[i] = null;
        buildSkillChips(i);
        buildCtrl(i);
      }
      var pct = Math.max(0, f.hp / f.maxHp * 100);
      $('hp-fill-' + i).style.width = pct + '%';
      // 低血量警告
      $('hp-fill-' + i).classList.toggle('low', pct <= 25);
      S.hpShow[i] = Math.max(pct, S.hpShow[i] - dt * 42);
      $('hp-trail-' + i).style.width = S.hpShow[i] + '%';
      $('hp-text-' + i).textContent = Math.max(0, Math.ceil(f.hp));
      var pips = $('drive-' + i).children;
      for (var d = 0; d < pips.length; d++) {
        var v = Math.max(0, Math.min(1, f.drive - d));
        pips[d].firstChild.style.width = (v * 100) + '%';
      }
      $('drive-' + i).classList.toggle('burning', f.burned > 0);
      $('meter-fill-' + i).style.width = Math.min(100, f.meter) + '%';
      // 键位提示：爆发状态或能量满时刷新（技能名会随爆发形态变化）
      var sig = (f.burstT > 0 ? 'b' : '') + (f.meter >= 100 ? 'm' : '');
      S.ctrlSig = S.ctrlSig || {};
      if (S.ctrlSig[i] !== sig) { S.ctrlSig[i] = sig; buildCtrl(i); }
      $('meter-fill-' + i).parentElement.classList.toggle('full', f.meter >= 100);
      updateSkillChips(i);
      updateSummonerChip(i);
    }
    var t = Math.ceil(b.time);
    els.timer.textContent = t < 10 ? '0' + t : String(t);
    els.timer.classList.toggle('low', b.time <= 10);
    var pipsEls = els.pips.querySelectorAll('.pip');
    if (b.teams) {
      els.roundLabel.textContent = 'TEAM ' + (Math.max(b.teamIdx[0], b.teamIdx[1]) + 1) + ' / ' + b.teams[0].length;
      var alive = [b.teamAlive(0), b.teamAlive(1)];
      var seen = [0, 0];
      for (var pk = 0; pk < pipsEls.length; pk++) {
        var pp = +pipsEls[pk].dataset.p;
        var order = seen[pp]++;
        pipsEls[pk].classList.toggle('on', order < alive[pp]);
      }
      return;
    }
    els.roundLabel.textContent = 'ROUND ' + b.round;
    var c0 = 0, c1 = 0;
    for (var k = 0; k < pipsEls.length; k++) {
      var p = +pipsEls[k].dataset.p;
      var need = p === 0 ? b.score[0] : b.score[1];
      var idx = p === 0 ? (c0++) : (c1++);
      pipsEls[k].classList.toggle('on', idx < need);
    }
  }

  function startBattle(skipNet) {
    // 非联机开局强制回到本地状态，避免上一次联机残留让本地对局等不到远端输入
    if (!skipNet) {
      S.online = false;
      S.onlineSide = 0;
      S.netReady = false;
      S.netStarting = false;
      S.netWaitSince = 0;
      S.netResendAt = 0;
      if (S.onlineNet) { S.onlineNet.close(true); S.onlineNet = null; }
    }
    var opts = { doubleJump: S.doubleJump, summoners: S.summoners.slice(0, 2) };
    if (S.mode === 'ninja') {
      opts.teamMode = true;
      S.battle = Fight.createBattle(S.teamPicks[0].slice(), S.teamPicks[1].slice(), opts);
    } else {
      S.battle = Fight.createBattle(S.picks[0], S.picks[1], opts);
    }
    S.paused = false;
    S.overlayOpen = false;
    S.endPending = false;
    S.lastPhase = 'intro';
    S.lastMsg = '';
    S.hudAcc = 0;
    S.last = 0;
    S.acc = 0;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    setupBattleHUD();
    updateHUD(0);
    show('battle');
    showMsg(S.mode === 'ninja' ? '3v3 TEAM BATTLE' : 'ROUND 1');
    if (S.online && !skipNet) initNetFight(S.onlineNet ? S.onlineNet.inputDelay() : 2);
  }

  /* ---------------- 舞台文字 ---------------- */
  var msgTimer = null;
  function showMsg(text, cls) {
    els.stageMsg.textContent = text;
    els.stageMsg.className = 'stage-msg show ' + (cls || '');
    if (msgTimer) clearTimeout(msgTimer);
    msgTimer = setTimeout(function () {
      els.stageMsg.className = 'stage-msg ' + (cls || '');
    }, 900);
  }

  /* ---------------- 覆盖层 ---------------- */
  function openOverlay(kicker, title, sub, actions) {
    els.ovKicker.textContent = kicker;
    els.ovTitle.textContent = title;
    els.ovSub.innerHTML = sub || '';
    els.ovActions.innerHTML = '';
    actions.forEach(function (a) {
      var btn = document.createElement('button');
      btn.className = 'btn ' + (a.primary ? 'btn-hero' : 'btn-ghost');
      btn.textContent = a.label;
      btn.addEventListener('click', function () { btn.blur(); a.fn(); });
      els.ovActions.appendChild(btn);
    });
    els.overlay.classList.add('show');
    S.overlayOpen = true;
  }

  function closeOverlay() {
    els.overlay.classList.remove('show');
    S.overlayOpen = false;
  }

  function showRoundEnd() {
    var b = S.battle;
    var r = b.lastRound || { kind: 'ko', winner: 0 };
    var title = r.kind === 'time' ? 'TIME UP' : 'K.O.';
    if (r.winner == null) title = 'DRAW';
    var sub = r.winner == null
      ? '本回合平局，比分不变<br><span class="ov-score">' + b.score[0] + ' : ' + b.score[1] + '</span>'
      : '<b>' + b.f[r.winner].def.name + '</b>' +
        (S.online && S.names[r.winner] ? ' · ' + S.names[r.winner] : '') +
        ' 拿下第 ' + b.round + ' 回合<br><span class="ov-score">' + b.score[0] + ' : ' + b.score[1] + '</span>';
    openOverlay('ROUND ' + b.round, title, sub, [{
      label: '下一回合 →',
      primary: true,
      fn: function () {
        if (S.online) {
          if (S.onlineSide === 0) {
            advanceOnlineRound();
            onlineSend({ t: 'nextRound' });
          } else {
            onlineSend({ t: 'nextRoundReq' });
          }
          return;
        }
        closeOverlay();
        b.nextRound();
        S.endPending = false;
        S.lastPhase = 'intro';
        S.lastMsg = '';
        updateHUD(0);
        showMsg('ROUND ' + b.round);
      }
    }]);
  }

  function showMatchEnd() {
    var b = S.battle;
    var w = b.matchWinner;
    var kicker = b.teams ? 'TEAM BATTLE RESULT' : 'MATCH RESULT';
    var title = w == null ? 'DRAW' : 'WINNER';
    var sub;
    if (w == null) {
      sub = '双方同时全队倒下<br><span class="ov-score">不分胜负</span>';
    } else if (b.teams) {
      var members = b.teams[w].map(function (d) { return d.name; }).join(' / ');
      sub = '<b>P' + (w + 1) + (S.online && S.names[w] ? ' · ' + S.names[w] : '') + ' 队伍获胜</b><br><span class="ov-score">' + members + '</span>';
    } else if (S.online) {
      sub = '<b>' + (w === S.onlineSide ? '你' : '对手') + ' · ' + (S.names[w] || '') + '</b><br>' +
        '<span class="ov-score">' + b.f[w].def.name + ' · 最终比分 ' + b.score[0] + ' : ' + b.score[1] + '</span>';
    } else {
      sub = '<b>P' + (w + 1) + ' · ' + b.f[w].def.name + '</b><br><span class="ov-score">最终比分 ' + b.score[0] + ' : ' + b.score[1] + '</span>';
    }
    openOverlay(kicker, title, sub,
      S.online ? [
        { label: '返回选人', primary: true, fn: function () { onlineBackToSelect(true); } },
        { label: '退出联机', fn: function () { closeOverlay(); leaveOnline(); show('title'); } }
      ] : [
        { label: '再战一场', primary: true, fn: function () { closeOverlay(); startBattle(); } },
        { label: '更换角色', fn: function () { closeOverlay(); resetSelect(); show('select'); } },
        { label: '返回标题', fn: function () { closeOverlay(); show('title'); } }
      ]);
  }

  function resumeOnline() {
    S.paused = false;
    S.acc = 0;
    closeOverlay();
    onlineSend({ t: 'pause', on: false });
  }

  function togglePause() {
    if (S.online) {
      if (S.overlayOpen) {
        if (S.paused) resumeOnline();
        return;
      }
      S.paused = true;
      S.acc = 0;
      onlineSend({ t: 'pause', on: true });
      openOverlay('ONLINE', '已暂停', '联机对局会同步暂停', [
        { label: '继续', primary: true, fn: function () { resumeOnline(); } },
        { label: '退出联机', fn: function () { closeOverlay(); leaveOnline(); show('title'); } }
      ]);
      return;
    }
    if (S.overlayOpen) {
      if (S.paused) { closeOverlay(); S.paused = false; }
      return;
    }
    S.paused = !S.paused;
    if (S.paused) {
      openOverlay('PAUSED', '暂停', '按 ESC 继续',
        [
          { label: '继续', primary: true, fn: function () { closeOverlay(); S.paused = false; } },
          { label: '重新开始', fn: function () { closeOverlay(); startBattle(); } },
          { label: '返回标题', fn: function () { closeOverlay(); show('title'); } }
        ]);
    }
  }

  /* ---------------- 主循环 ---------------- */
  function afterBattleFrame(dt) {
    var b = S.battle;
    // HUD 以约 30Hz 刷新，减少每帧 DOM 写入
    S.hudAcc += dt;
    if (S.hudAcc >= 0.033) {
      updateHUD(S.hudAcc);
      S.hudAcc = 0;
    }

    if (b.phase === 'intro' && b.msg !== S.lastMsg) {
      S.lastMsg = b.msg;
      showMsg(b.msg);
    }
    if (b.phase === 'swap' && b.msg !== S.lastMsg) {
      S.lastMsg = b.msg;
      showMsg(b.msg, 'ko');
    }
    if (S.lastPhase === 'intro' && b.phase === 'fight') {
      showMsg('FIGHT!', 'fight');
      S.lastPhase = 'fight';
    } else if (b.phase === 'intro') {
      S.lastPhase = 'intro';
    } else if (b.phase === 'fight') {
      S.lastPhase = 'fight';
    }

    if ((b.phase === 'roundOver' || b.phase === 'matchOver') && !S.endPending) {
      S.endPending = true;
      S.endTimer = 0.85;
      showMsg(b.lastRound && b.lastRound.kind === 'time' ? 'TIME UP' : 'K.O.', 'ko');
    }
    if (S.endPending) {
      S.endTimer -= dt;
      if (S.endTimer <= 0 && !S.overlayOpen) {
        if (b.phase === 'matchOver') showMatchEnd();
        else showRoundEnd();
      }
    }
  }

  function loop(ts) {
    requestAnimationFrame(loop);
    var dt = S.last ? Math.min(0.1, (ts - S.last) / 1000) : FIXED_DT;
    S.last = ts;

    if (S.screen === 'battle' && S.battle) {
      var b = S.battle;

      if (!S.paused && !S.overlayOpen) {
        if (S.online) {
          S.acc += dt;
          var netSteps = 0;
          if (b.phase === 'roundOver' || b.phase === 'matchOver') {
            S.acc = 0;
          } else {
            while (S.acc >= FIXED_DT && netSteps < 4) {
              if (!netStep()) { S.acc = Math.min(S.acc, FIXED_DT); break; }
              S.acc -= FIXED_DT;
              netSteps++;
              if (b.phase === 'roundOver' || b.phase === 'matchOver') { S.acc = 0; break; }
            }
          }
        } else {
          S.acc += dt;
          var steps = 0;
          while (S.acc >= FIXED_DT && steps < 6) {
            b.update(FIXED_DT, [buildInput(P1MAP), buildInput(P2MAP)]);
            pressed.clear();
            S.acc -= FIXED_DT;
            steps++;
          }
        }
        afterBattleFrame(dt);
      } else if (!S.overlayOpen) {
        updateHUD(dt);
      }

      Renderer.draw(ctx, b, performance.now() / 1000);
    }

    if (S.screen !== 'battle' || S.paused || S.overlayOpen) pressed.clear();
  }

  function buildSummonerSelects() {
    var list = window.SUMMONERS || [];
    for (var p = 0; p < 2; p++) {
      (function (side) {
        var sel = $('summoner-' + side);
        if (!sel) return;
        sel.innerHTML = list.map(function (s) { return '<option value="' + s.id + '">' + s.name + '</option>'; }).join('');
        sel.value = S.summoners[side];
        sel.title = summonerDef(S.summoners[side]).d;
        sel.disabled = S.online && side !== S.onlineSide;
        sel.addEventListener('change', function () {
          if (S.online && side !== S.onlineSide) return;
          S.summoners[side] = sel.value;
          sel.title = summonerDef(sel.value).d;
          if (S.online) onlineSend({ t: 'sum', sum: sel.value });
        });
      })(p);
    }
  }

  /* ---------------- 联机大厅 ---------------- */
  var onlineModal = $('online-modal');
  var manualMode = '';

  function setOnlineStatus(text) {
    var el = $('online-status');
    if (el) el.textContent = text || '';
  }
  function setManualStatus(text) {
    var el = $('manual-status');
    if (el) el.textContent = text || '';
  }
  function showOnlinePanel(name) {
    ['home', 'wait', 'manual'].forEach(function (k) {
      var el = $('online-' + k);
      if (el) el.hidden = k !== name;
    });
  }
  function showCopyInvite(on) {
    var el = $('online-copy');
    if (el) el.hidden = !on;
  }
  function showPeerLabel(on) {
    var el = $('online-peer');
    if (el) el.hidden = !on;
  }
  function openOnlineModal(after) {
    if (!S.profile.name) {
      openNameModal(function () { openOnlineModal(after); });
      return;
    }
    if (!onlineModal) { if (after) after(); return; }
    onlineModal.hidden = false;
    showOnlinePanel('home');
    setOnlineStatus('');
    setManualStatus('');
    renderPlayerName();
    renderOnlineModes();
    if (after) after();
  }
  function closeOnlineModal() {
    if (onlineModal) onlineModal.hidden = true;
  }
  function renderOnlineModes() {
    var list = document.querySelectorAll('#online-modes .online-mode');
    for (var i = 0; i < list.length; i++) {
      var on = (list[i].dataset.mode === 'ninja') === S.onlineTeamMode;
      list[i].classList.toggle('active', on);
    }
    var label = $('online-mode-label');
    if (label) label.textContent = S.onlineTeamMode ? '3v3' : '1v1';
  }
  function syncSummonerLocks() {
    for (var i = 0; i < 2; i++) {
      var sel = $('summoner-' + i);
      if (sel) sel.disabled = S.online && i !== S.onlineSide;
    }
  }
  function newOnlineNet() {
    if (S.onlineNet) S.onlineNet.close(true);
    var n = new window.NetSession();
    S.onlineNet = n;
    n.onStatus = function (text) {
      setOnlineStatus(text);
      setManualStatus(text);
    };
    n.onOpen = function () { startOnlineSelect(); };
    n.onMessage = handleNetMessage;
    n.onClose = handleNetClose;
    n.onError = function (err) {
      if (err && err.type === 'peer-unavailable') setOnlineStatus('找不到该房间，请检查房间码');
    };
    return n;
  }
  function startOnlineSelect() {
    S.online = true;
    S.onlineSide = S.onlineNet ? S.onlineNet.side : 0;
    S.mode = S.onlineTeamMode ? 'ninja' : 'street';
    S.summoners = ['flash', 'heal'];
    S.bans = [];
    S.names = ['', ''];
    for (var i = 0; i < 2; i++) {
      var sel = $('summoner-' + i);
      if (sel) { sel.value = S.summoners[i]; sel.title = summonerDef(S.summoners[i]).d; }
    }
    resetSelect();
    syncSummonerLocks();
    renderDoubleJump();
    renderPlayerName();
    renderOnlineModes();
    updatePeerLabel();
    onlineSend({ t: 'hello', name: playerName(), mode: S.onlineTeamMode ? 'ninja' : 'street', host: S.onlineSide === 0 });
    closeOnlineModal();
    show('select');
  }
  function leaveOnline() {
    if (S.onlineNet) { S.onlineNet.close(true); S.onlineNet = null; }
    S.online = false;
    S.onlineSide = 0;
    S.peerName = '';
    S.names = ['', ''];
    S.netReady = false;
    S.netStarting = false;
    S.paused = false;
    S.battle = null;
    S.acc = 0;
    syncSummonerLocks();
    renderDoubleJump();
  }
  function onlineBackToSelect(notify) {
    if (notify) onlineSend({ t: 'backSelect' });
    closeOverlay();
    S.battle = null;
    S.paused = false;
    S.endPending = false;
    S.overlayOpen = false;
    resetSelect();
    syncSummonerLocks();
    show('select');
  }
  function makeRoomCode() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var out = '';
    for (var i = 0; i < 6; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
    return out;
  }

  function buildInviteLink(code) {
    var base = location.origin + location.pathname;
    return base + '?room=' + encodeURIComponent(code) + '&host=' + encodeURIComponent(playerName());
  }

  function copyText(text) {
    return new Promise(function (resolve, reject) {
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        document.body.removeChild(ta);
        if (ok) resolve(); else reject(new Error('copy failed'));
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(resolve, fallback);
      } else {
        fallback();
      }
    });
  }

  function applyInvite(inv) {
    var input = $('online-code');
    if (input) input.value = inv.room;
    setOnlineStatus((inv.host ? '收到 ' + inv.host + ' 的邀请' : '收到联机邀请') +
      ' · 房间码 ' + inv.room + '，点击「加入」即可');
  }

  function showInvite() {
    if (!S.invite) return;
    var inv = S.invite;
    S.invite = null;
    openOnlineModal(function () { applyInvite(inv); });
    try { history.replaceState(null, '', location.pathname); } catch (e) { /* ignore */ }
  }

  function readInvite() {
    try {
      if (typeof URLSearchParams === 'undefined') return;
      var q = new URLSearchParams(location.search || '');
      var room = String(q.get('room') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
      if (room.length === 6) {
        S.invite = { room: room, host: String(q.get('host') || '').slice(0, 12) };
      }
    } catch (e) { /* ignore */ }
  }

  function bindOnlineUI() {
    var onlineBtn = $('btn-online');
    if (onlineBtn) onlineBtn.addEventListener('click', function () { openOnlineModal(); });
    var renameBtn = $('online-rename');
    if (renameBtn) renameBtn.addEventListener('click', function () { openNameModal(); });
    var titleNameBtn = $('btn-player-name');
    if (titleNameBtn) titleNameBtn.addEventListener('click', function () { openNameModal(); });

    var modeBox = $('online-modes');
    if (modeBox) modeBox.addEventListener('click', function (e) {
      var b = e.target.closest('.online-mode');
      if (!b) return;
      S.onlineTeamMode = b.dataset.mode === 'ninja';
      renderOnlineModes();
    });

    var closeBtn = $('online-close');
    if (closeBtn) closeBtn.addEventListener('click', function () {
      if (S.onlineNet && !S.online) { S.onlineNet.close(true); S.onlineNet = null; }
      closeOnlineModal();
    });
    if (onlineModal) onlineModal.addEventListener('click', function (e) {
      if (e.target === onlineModal) closeOnlineModal();
    });

    var createBtn = $('online-create');
    if (createBtn) createBtn.addEventListener('click', function () {
      var n = newOnlineNet();
      var code = makeRoomCode();
      S.roomCode = code;
      S.peerName = '';
      $('online-room-code').textContent = code;
      showOnlinePanel('wait');
      showCopyInvite(true);
      showPeerLabel(false);
      setOnlineStatus('正在创建房间...');
      var tries = 0;
      n.onError = function (err) {
        if (err && err.type === 'unavailable-id' && tries < 3) {
          tries++;
          code = makeRoomCode();
          S.roomCode = code;
          $('online-room-code').textContent = code;
          n.hostRoom(code);
          return;
        }
        if (err && err.type === 'peer-unavailable') setOnlineStatus('找不到该房间，请检查房间码');
      };
      n.hostRoom(code);
    });

    var joinBtn = $('online-join');
    if (joinBtn) joinBtn.addEventListener('click', function () {
      var code = ($('online-code').value || '').trim().toUpperCase();
      if (code.length !== 6) { setOnlineStatus('请输入 6 位房间码'); return; }
      var n = newOnlineNet();
      S.roomCode = code;
      S.peerName = '';
      $('online-room-code').textContent = code;
      showOnlinePanel('wait');
      showCopyInvite(false);
      showPeerLabel(false);
      setOnlineStatus('正在连接房主...');
      n.joinRoom(code);
    });

    var copyBtn = $('online-copy');
    if (copyBtn) copyBtn.addEventListener('click', function () {
      if (!S.roomCode) return;
      var link = buildInviteLink(S.roomCode);
      copyText(link).then(function () {
        setOnlineStatus('邀请链接已复制，发给同学就能直接加入');
      }, function () {
        setOnlineStatus('复制失败，请手动复制：' + link);
      });
    });

    var cancelBtn = $('online-cancel');
    if (cancelBtn) cancelBtn.addEventListener('click', function () {
      if (S.onlineNet) { S.onlineNet.close(true); S.onlineNet = null; }
      S.roomCode = '';
      S.peerName = '';
      showCopyInvite(false);
      showPeerLabel(false);
      showOnlinePanel('home');
      setOnlineStatus('');
    });

    var manualBtn = $('online-manual-btn');
    if (manualBtn) manualBtn.addEventListener('click', function () {
      manualMode = '';
      showOnlinePanel('manual');
      $('manual-actions').hidden = false;
      $('manual-input-wrap').hidden = true;
      $('manual-output-wrap').hidden = true;
      $('manual-gen').hidden = true;
      $('manual-apply').hidden = true;
      $('manual-in').value = '';
      $('manual-out').value = '';
      setManualStatus('');
    });

    var backBtn = $('manual-back');
    if (backBtn) backBtn.addEventListener('click', function () {
      if (S.onlineNet) { S.onlineNet.close(true); S.onlineNet = null; }
      showOnlinePanel('home');
    });

    var hostBtn = $('manual-host');
    if (hostBtn) hostBtn.addEventListener('click', function () {
      manualMode = 'host';
      var n = newOnlineNet();
      $('manual-actions').hidden = true;
      $('manual-input-wrap').hidden = true;
      $('manual-output-wrap').hidden = true;
      $('manual-gen').hidden = true;
      $('manual-apply').hidden = true;
      $('manual-in').value = '';
      $('manual-out').value = '';
      setManualStatus('正在生成邀请码...');
      n.createManualOffer().then(function (code) {
        $('manual-output-wrap').hidden = false;
        $('manual-out').value = code;
        $('manual-input-wrap').hidden = false;
        $('manual-input-label').textContent = '粘贴对方发回的回复码';
        $('manual-apply').hidden = false;
        setManualStatus('把上面的邀请码发给对方，等对方回传回复码。');
        $('manual-out').focus();
        $('manual-out').select();
      }).catch(function (e) {
        setManualStatus('生成失败：' + (e && e.message || e));
      });
    });

    var guestBtn = $('manual-guest');
    if (guestBtn) guestBtn.addEventListener('click', function () {
      manualMode = 'guest';
      newOnlineNet();
      $('manual-actions').hidden = true;
      $('manual-input-wrap').hidden = false;
      $('manual-input-label').textContent = '粘贴房主发来的邀请码';
      $('manual-output-wrap').hidden = true;
      $('manual-gen').hidden = false;
      $('manual-gen').textContent = '生成回复码';
      $('manual-apply').hidden = true;
      $('manual-in').value = '';
      $('manual-out').value = '';
      setManualStatus('');
      $('manual-in').focus();
    });

    var genBtn = $('manual-gen');
    if (genBtn) genBtn.addEventListener('click', function () {
      if (manualMode !== 'guest' || !S.onlineNet) return;
      var code = ($('manual-in').value || '').trim();
      if (!code) { setManualStatus('请先粘贴房主的邀请码'); return; }
      setManualStatus('正在生成回复码...');
      S.onlineNet.acceptManualOffer(code).then(function (answer) {
        $('manual-output-wrap').hidden = false;
        $('manual-out').value = answer;
        $('manual-gen').hidden = true;
        setManualStatus('把上面的回复码发给房主，等待房主完成连接。');
        $('manual-out').focus();
        $('manual-out').select();
      }).catch(function (e) {
        setManualStatus('生成失败：' + (e && e.message || e));
      });
    });

    var applyBtn = $('manual-apply');
    if (applyBtn) applyBtn.addEventListener('click', function () {
      if (manualMode !== 'host' || !S.onlineNet) return;
      var code = ($('manual-in').value || '').trim();
      if (!code) { setManualStatus('请先粘贴对方的回复码'); return; }
      setManualStatus('正在建立连接...');
      S.onlineNet.acceptManualAnswer(code).then(function () {
        setManualStatus('正在建立连接...');
      }).catch(function (e) {
        setManualStatus('连接失败：' + (e && e.message || e));
      });
    });
  }

  /* ---------------- 初始化 ---------------- */
  if (nameModal) {
    var nameInput = $('name-input');
    if ($('name-save')) $('name-save').addEventListener('click', function () { confirmName(false); });
    if ($('name-guest')) $('name-guest').addEventListener('click', function () { confirmName(true); });
    if ($('name-cancel')) $('name-cancel').addEventListener('click', closeNameModal);
    nameModal.addEventListener('click', function (e) { if (e.target === nameModal) closeNameModal(); });
    if (nameInput) nameInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); confirmName(false); }
      else if (e.key === 'Escape') { e.preventDefault(); closeNameModal(); }
      e.stopPropagation();
    });
  }
  readInvite();
  renderPlayerName();
  renderOnlineModes();
  bindOnlineUI();
  buildSummonerSelects();
  buildFilters();
  renderGrid();
  renderPicked();
  requestAnimationFrame(loop);
})();
