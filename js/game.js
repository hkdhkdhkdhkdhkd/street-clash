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
    view: '2d',
    picks: [null, null],
    locked: [false, false],
    teamPicks: [[], []],
    bans: [],
    banMode: false,
    picker: 0,
    filter: '全部',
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
    vhold: [{ up: false, down: false }, { up: false, down: false }],
    vpress: [{ up: false, down: false }, { up: false, down: false }],
    last: 0
  };

  var FILTERS = ['全部', '均衡', '速攻', '重装', '技巧', '远程'];

  /* ---------------- 密码锁 ---------------- */
  var LOCK_PWD = '20130411';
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
    skills: [['KeyU'], ['KeyI'], ['KeyO'], ['KeyP'], ['KeyQ']]
  };
  var P2MAP = {
    left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'],
    jump: ['Period'], crouch: ['Slash'],
    light: ['Digit1', 'Numpad1'], heavy: ['Digit2', 'Numpad2'], kick: ['Digit3', 'Numpad3'],
    impact: ['Digit4', 'Numpad4'], parry: ['Digit5', 'Numpad5'], rush: ['Digit6', 'Numpad6'],
    super: ['Enter', 'NumpadEnter'], burst: ['Equal', 'NumpadAdd'],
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
    releaseAllVpad();
  });

  function isHeld(arr) { for (var i = 0; i < arr.length; i++) if (held.has(arr[i])) return true; return false; }
  function wasPressed(arr) { for (var i = 0; i < arr.length; i++) if (pressed.has(arr[i])) return true; return false; }

  function buildInput(map, p) {
    var vh = S.vhold[p], vp = S.vpress[p];
    var is3d = S.view === '3d';
    var jumpKeys = is3d ? map.jump : map.up;
    var crouchKeys = is3d ? map.crouch : map.down;
    var upHeld = isHeld(jumpKeys) || vh.up;
    var downHeld = isHeld(crouchKeys) || vh.down;
    var upPress = wasPressed(jumpKeys) || vp.up;
    vp.up = false; vp.down = false;
    return {
      held: {
        left: isHeld(map.left), right: isHeld(map.right),
        up: upHeld, down: downHeld,
        forward: is3d ? isHeld(map.up) : false,
        back: is3d ? isHeld(map.down) : false
      },
      press: {
        up: upPress,
        light: wasPressed(map.light), heavy: wasPressed(map.heavy), kick: wasPressed(map.kick),
        impact: wasPressed(map.impact), parry: wasPressed(map.parry), rush: wasPressed(map.rush),
        super: wasPressed(map.super),
        burst: wasPressed(map.burst),
        skills: map.skills.map(wasPressed)
      }
    };
  }

  /* ---------------- 屏幕 ---------------- */
  function show(name) {
    S.screen = name;
    els.screens.forEach(function (s) {
      s.classList.toggle('active', s.id === 'screen-' + name);
    });
    if (name === 'battle') requestAnimationFrame(fitCanvas);
  }

  function fitCanvas() {
    var r = els.stageWrap.getBoundingClientRect();
    if (!r.width || !r.height) return;
    var scale = Math.min(r.width / 1280, r.height / 720);
    var cw = Math.round(1280 * scale);
    var ch = Math.round(720 * scale);
    els.canvas.style.width = cw + 'px';
    els.canvas.style.height = ch + 'px';
    // 跳/蹲按钮跟随实际画布位置，避免留黑边时偏离各自半屏
    var pad0 = document.getElementById('vpad-0');
    var pad1 = document.getElementById('vpad-1');
    if (pad0 && pad1) {
      var left = (r.width - cw) / 2;
      var bottom = Math.max(12, (r.height - ch) / 2 + 14);
      pad0.style.left = (left + cw * 0.25) + 'px';
      pad1.style.left = (left + cw * 0.75) + 'px';
      pad0.style.bottom = bottom + 'px';
      pad1.style.bottom = bottom + 'px';
    }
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
    else badge = (S.picks[1] === f && S.picks[0] !== f ? 'P2' : (S.picks[0] === f && S.picks[1] === f ? 'P1/2' : (S.picks[0] === f ? 'P1' : 'P2')));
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
        html += '<span class="pick ' + (p ? 'p2' : 'p1') + '"><b>P' + (p + 1) + '</b> ';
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
      els.pickerChip.textContent = '火影 3v3 · P' + (cur + 1) + ' 第 ' + slotNo + ' / 3 位';
      els.pickerChip.classList.toggle('p2', cur === 1);
      els.lock.textContent = 'P' + (cur + 1) + ' 锁定第 ' + slotNo + ' 位';
      els.lock.disabled = !S.picks[cur];
      renderBanRow();
      return;
    }
    var a = S.picks[0], b = S.picks[1];
    var txt = '';
    if (a) txt += '<span class="pick p1"><b>' + a.name + '</b> ' + a.style + '</span>';
    else txt += '<span class="pick p1 muted">P1 待选择</span>';
    if (b) txt += '<span class="pick p2"><b>' + b.name + '</b> ' + b.style + '</span>';
    else txt += '<span class="pick p2 muted">P2 待选择</span>';
    els.picked.innerHTML = txt;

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
    var n = S.bans.length;
    s.innerHTML = '已禁用 <span class="' + (n ? 'on' : '') + '">' + n + '</span> 名 · 数量不限' +
      (S.banMode ? ' · 点击角色切换禁用' : '');
    var btn = $('btn-ban-mode');
    if (!btn) return;
    btn.classList.toggle('active', S.banMode);
    btn.textContent = S.banMode ? '退出禁用' : '进入禁用';
    btn.disabled = !S.banMode && S.locked[S.picker];
  }
  function toggleBanMode() {
    if (S.locked[S.picker]) { flashNotice('已锁定，无法禁用'); return; }
    S.banMode = !S.banMode;
    renderBanRow();
  }
  function applyBan(f) {
    if (isBanned(f)) return;
    S.bans.push(f.id);
    if (S.picks[0] === f) S.picks[0] = null;
    if (S.picks[1] === f) S.picks[1] = null;
    for (var p = 0; p < 2; p++) {
      var ti = S.teamPicks[p].indexOf(f);
      if (ti >= 0) S.teamPicks[p].splice(ti, 1);
    }
    renderDetail(S.picks[S.picker]);
    renderGrid();
    renderPicked();
  }
  function toggleBan(f) {
    var i = S.bans.indexOf(f.id);
    if (i >= 0) {
      S.bans.splice(i, 1);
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
    if (S.locked[S.picker]) return;
    if (isBanned(f)) { flashNotice('该角色已被禁用'); return; }
    if (S.mode === 'ninja') {
      if (S.teamPicks[0].indexOf(f) >= 0 || S.teamPicks[1].indexOf(f) >= 0) { flashNotice('该角色已在队伍中'); return; }
      if (S.picks[1 - S.picker] === f) { flashNotice('该角色正被对手选中'); return; }
    }
    S.picks[S.picker] = f;
    renderGrid();
    renderDetail(f);
    renderPicked();
  }

  function lockPick() {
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
    S.picker = 0;
    S.filter = '全部';
    S.bans = [];
    S.banMode = false;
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
  $('btn-reset').addEventListener('click', resetSelect);
  $('btn-ban-mode').addEventListener('click', toggleBanMode);
  $('btn-start').addEventListener('click', function () { S.mode = 'street'; resetSelect(); show('select'); });
  var ninjaStart = $('btn-start-ninja');
  if (ninjaStart) ninjaStart.addEventListener('click', function () { S.mode = 'ninja'; resetSelect(); show('select'); });
  $('btn-back-title').addEventListener('click', function () { show('title'); });

  /* ---------------- 视角选择（2D 横版 / 3D 分屏） ---------------- */
  var viewBtns = document.querySelectorAll('.view-btn');
  function renderViewChoice() {
    viewBtns.forEach(function (b) {
      b.classList.toggle('on', b.dataset.view === S.view);
    });
  }
  viewBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      S.view = b.dataset.view === '3d' ? '3d' : '2d';
      renderViewChoice();
      b.blur();
    });
  });
  renderViewChoice();

  /* ---------------- 3D 分屏：跳 / 蹲按钮 ---------------- */
  function releaseAllVpad() {
    for (var i = 0; i < 2; i++) {
      S.vhold[i].up = false; S.vhold[i].down = false;
      S.vpress[i].up = false; S.vpress[i].down = false;
    }
    document.querySelectorAll('.vbtn.on').forEach(function (b) { b.classList.remove('on'); });
  }
  document.querySelectorAll('.vpad .vbtn').forEach(function (btn) {
    var p = +btn.dataset.p;
    var act = btn.dataset.act;
    btn.tabIndex = -1;
    function down(e) {
      e.preventDefault();
      S.vhold[p][act] = true;
      if (act === 'up') S.vpress[p].up = true;
      btn.classList.add('on');
      if (btn.setPointerCapture && e.pointerId != null) {
        try { btn.setPointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
      }
    }
    function up(e) {
      e.preventDefault();
      S.vhold[p][act] = false;
      btn.classList.remove('on');
    }
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('pointerleave', up);
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });

  // 二段跳开关（选人页）
  var djBtn = $('btn-dj');
  function renderDoubleJump() {
    if (!djBtn) return;
    djBtn.classList.toggle('on', S.doubleJump);
    djBtn.querySelector('b').textContent = S.doubleJump ? '开' : '关';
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
    0: { left: 'A', right: 'D', up: 'W', down: 'S', jump: 'C', crouch: 'X', light: 'J', heavy: 'K', kick: 'L', impact: 'E', parry: 'R', rush: 'F', super: '空格', burst: 'T', skills: ['U', 'I', 'O', 'P', 'Q'] },
    1: { left: '←', right: '→', up: '↑', down: '↓', jump: '.', crouch: '/', light: '1', heavy: '2', kick: '3', impact: '4', parry: '5', rush: '6', super: '回车', burst: '=', skills: ['7', '8', '9', '0', '-'] }
  };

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
    var viewHint = S.view === '3d' ? '（3D：可自由移动，半屏底部也有跳/蹲按钮）' : '';
    var moveTxt = S.view === '3d'
      ? '前后 ' + k.up + '/' + k.down + ' · 左右 ' + k.left + '/' + k.right + ' · 跳 ' + k.jump + ' · 蹲 ' + k.crouch + viewHint
      : '移动 ' + k.left + '/' + k.right + ' · 跳 ' + k.up + ' · 蹲 ' + k.down;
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
      '<span>超必杀 ' + k.super + ' ' + f.def.super.n + ' · 招架 ' + k.parry + ' · 冲刺 ' + k.rush + burstTxt + '</span>';
  }

  function setupBattleHUD() {
    var b = S.battle;
    S.ctrlSig = {};
    for (var i = 0; i < 2; i++) {
      var f = b.f[i];
      S.hudIds[i] = f.def.id;
      $('name-' + i).textContent = f.def.name;
      $('style-' + i).textContent = f.def.style;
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

  function startBattle() {
    var opts = { doubleJump: S.doubleJump, view3d: S.view === '3d' };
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
    releaseAllVpad();
    if (els.stageWrap) els.stageWrap.classList.toggle('view-3d', S.view === '3d');
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    setupBattleHUD();
    updateHUD(0);
    show('battle');
    showMsg(S.view === '3d' ? '3D 第三人称视角 · 锁定对手' : (S.mode === 'ninja' ? '3v3 TEAM BATTLE' : 'ROUND 1'));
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
      : '<b>' + b.f[r.winner].def.name + '</b> 拿下第 ' + b.round + ' 回合<br><span class="ov-score">' + b.score[0] + ' : ' + b.score[1] + '</span>';
    openOverlay('ROUND ' + b.round, title, sub, [{
      label: '下一回合 →',
      primary: true,
      fn: function () {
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
      sub = '<b>P' + (w + 1) + ' 队伍获胜</b><br><span class="ov-score">' + members + '</span>';
    } else {
      sub = '<b>P' + (w + 1) + ' · ' + b.f[w].def.name + '</b><br><span class="ov-score">最终比分 ' + b.score[0] + ' : ' + b.score[1] + '</span>';
    }
    openOverlay(kicker, title, sub,
      [
        { label: '再战一场', primary: true, fn: function () { closeOverlay(); startBattle(); } },
        { label: '更换角色', fn: function () { closeOverlay(); resetSelect(); show('select'); } },
        { label: '返回标题', fn: function () { closeOverlay(); show('title'); } }
      ]);
  }

  function togglePause() {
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
  function loop(ts) {
    requestAnimationFrame(loop);
    var dt = S.last ? Math.min(0.033, (ts - S.last) / 1000) : 0.016;
    S.last = ts;

    if (S.screen === 'battle' && S.battle) {
      var b = S.battle;

      if (!S.paused && !S.overlayOpen) {
        b.update(dt, [buildInput(P1MAP, 0), buildInput(P2MAP, 1)]);
        updateHUD(dt);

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
      } else if (!S.overlayOpen) {
        updateHUD(dt);
      }

      Renderer.draw(ctx, b, performance.now() / 1000);
    }

    pressed.clear();
  }

  /* ---------------- 初始化 ---------------- */
  buildFilters();
  renderGrid();
  renderPicked();
  requestAnimationFrame(loop);
})();
