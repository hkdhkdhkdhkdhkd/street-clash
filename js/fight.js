/* ==========================================================
   STREET CLASH LIVE · 实时战斗引擎
   两名玩家同屏 1v1，可移动 / 跳跃 / 攻击 / 技能 / 超必杀
   ========================================================== */
(function () {
  'use strict';

  var GROUND = 600;
  var STAGE_L = 120;
  var STAGE_R = 1160;
  var GRAVITY = 2300;
  var ROUND_TIME = 99;
  var MAX_DRIVE = 6;
  var MAX_METER = 100;

  // 召唤师技能：每名玩家开局前选择 1 个，对局中独立冷却
  var SUMMONERS = [
    { id: 'flash', name: '闪现', cd: 20, d: '向移动方向瞬移 200，并获得 0.35 秒无敌' },
    { id: 'heal', name: '治疗术', cd: 45, d: '立即回复 22% 最大体力' },
    { id: 'execute', name: '终结', cd: 40, d: '对残血对手造成额外斩杀伤害' },
    { id: 'rage', name: '狂暴', cd: 40, d: '7 秒攻击提升 28%，并获得 4 秒减伤' },
    { id: 'sprint', name: '疾跑', cd: 26, d: '6 秒内移动速度提升 40%' },
    { id: 'purify', name: '净化', cd: 32, d: '清除控制与持续伤害，1.5 秒免疫控制' },
    { id: 'weaken', name: '弱化', cd: 32, d: '5 秒内对手造成的伤害降低 30%' }
  ];
  var SUMMONER_MAP = {};
  SUMMONERS.forEach(function (s) { SUMMONER_MAP[s.id] = s; });
  window.SUMMONERS = SUMMONERS;

  var NORMALS = {
    light: { key: 'light', name: '轻拳', startup: .05, active: .06, recovery: .12, dmg: 4.5, range: 66, y: -152, h: 72, kb: 65, hitstun: .16, blockstun: .11, meter: 7, anim: 'punch', kind: 'normal' },
    heavy: { key: 'heavy', name: '重拳', startup: .12, active: .08, recovery: .26, dmg: 9.5, range: 82, y: -158, h: 84, kb: 160, hitstun: .32, blockstun: .19, meter: 11, anim: 'heavy', kind: 'normal' },
    kick: { key: 'kick', name: '踢击', startup: .09, active: .09, recovery: .2, dmg: 7, range: 100, y: -124, h: 70, kb: 125, hitstun: .23, blockstun: .15, meter: 9, anim: 'kick', kind: 'normal' }
  };

  var IMPACT = {
    name: '驱动爆发', startup: .2, active: .08, recovery: .4, dmg: 12, range: 88,
    y: -160, h: 100, kb: 220, hitstun: .48, blockstun: .48, meter: 12, anim: 'impact', kind: 'impact'
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function overlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  function hitboxOf(f, m) {
    var range = m.range || 80;
    return {
      x: f.facing > 0 ? f.x + 8 : f.x - 8 - range,
      y: f.y + (m.y || -150),
      w: range,
      h: m.h || 80
    };
  }
  function hurtboxOf(f) {
    var h = f.crouch && !f.airborne ? 104 : 156;
    return { x: f.x - 30, y: f.y - h, w: 60, h: h };
  }

  function makeFighter(def, player, x, facing) {
    return {
      def: def, player: player, x: x, y: GROUND, vx: 0, vy: 0, facing: facing,
      hp: def.hp, maxHp: def.hp,
      drive: MAX_DRIVE, driveDelay: 0, burned: 0,
      meter: 0,
      state: 'idle', stateT: 0, move: null,
      hitstun: 0, blockstun: 0, stun: 0, invuln: 0, armor: 0, parry: 0,
      superArmorT: 0, gutsCd: 0,
      counter: 0, rush: 0, shield: 0, atkBuff: 0, defBuff: 0, regen: 0,
      dots: [], cds: [0, 0, 0, 0, 0], reflect: 0, slowT: 0, burstT: 0, golden: 0,
      sprintT: 0, controlImmuneT: 0, weakenT: 0, summonerFlash: 0,
      crouch: false, airborne: false, airJumps: 0, walkV: 0, thrown: 0, throwTargetX: null,
      combo: 0, comboTimer: 0, hitFlash: 0,
      animT: Math.random() * 4, walkT: 0,
      holdingBack: false, koT: 0,
      jumpBuffer: 0, jumpBufferTime: 0.12,
      attackBuffer: 0, attackBufferTime: 0.15,
      coyote: 0, coyoteTime: 0.1,
      guardCrush: 0, stunMeter: 0
    };
  }

  function resetFighter(f, x, facing) {
    f.x = x; f.y = GROUND; f.vx = 0; f.vy = 0; f.facing = facing;
    f.hp = f.maxHp; f.drive = MAX_DRIVE; f.driveDelay = 0; f.burned = 0;
    f.meter = 0; f.state = 'idle'; f.stateT = 0; f.move = null;
    f.hitstun = 0; f.blockstun = 0; f.stun = 0; f.invuln = 0; f.armor = 0; f.parry = 0;
    f.superArmorT = 0; f.gutsCd = 0;
    f.counter = 0; f.rush = 0; f.shield = 0; f.atkBuff = 0; f.defBuff = 0; f.regen = 0;
    f.dots = []; f.cds = f.def.skills.map(function () { return 0; }); f.crouch = false; f.airborne = false; f.golden = 0;
    f.sprintT = 0; f.controlImmuneT = 0; f.weakenT = 0; f.summonerFlash = 0;
    f.airJumps = 0; f.walkV = 0; f.thrown = 0; f.throwTargetX = null;
    f.combo = 0; f.comboTimer = 0; f.hitFlash = 0; f.koT = 0; f.walkT = 0;
  }

  function skillKind(sk) {
    var e = sk.e || [];
    if (sk.k) return sk.k;
    if (!sk.p) return 'buff';
    if (e.indexOf('multi') >= 0) return 'multi';
    if (e.indexOf('unguard') >= 0 && sk.p >= 1.7) return 'grab';
    if (e.indexOf('counter') >= 0) return 'uppercut';
    if (e.indexOf('burn') >= 0 || e.indexOf('bleed') >= 0 || e.indexOf('drainSuper') >= 0) return 'projectile';
    if (e.indexOf('pierce') >= 0 && sk.p <= 1.4) return 'projectile';
    return 'strike';
  }

  function Battle(defA, defB, opts) {
    this.opts = Object.assign({ doubleJump: true, teamMode: false, summoners: ['flash', 'heal'] }, opts || {});
    this.summoners = (this.opts.summoners || []).slice(0, 2);
    while (this.summoners.length < 2) this.summoners.push('flash');
    this.sumCd = [0, 0];
    var aDefs = Array.isArray(defA) ? defA.slice() : [defA];
    var bDefs = Array.isArray(defB) ? defB.slice() : [defB];
    this.teams = this.opts.teamMode ? [aDefs, bDefs] : null;
    this.teamIdx = [0, 0];
    this.swapSides = [];
    this.swapT = 0;
    this.f = [makeFighter(aDefs[0], 0, 430, 1), makeFighter(bDefs[0], 1, 850, -1)];
    this.round = 1;
    this.score = [0, 0];
    this.phase = 'intro';
    this.phaseT = 1.5;
    this.time = ROUND_TIME;
    this.hitstop = 0;
    this.shake = 0;
    this.sparks = [];
    this.pops = [];
    this.projectiles = [];
    this.superFx = null;
    this.superFlash = 0;
    this.matchWinner = null;
    this.lastRound = null;
    this.t = 0;
    this.roundOverT = 0;
    this.msg = this.teams ? 'TEAM BATTLE' : 'ROUND 1';
  }

  Battle.prototype.update = function (dt, inputs) {
    dt = Math.min(dt || 0, 0.033);
    this.t += dt;
    this.sumCd[0] = Math.max(0, this.sumCd[0] - dt);
    this.sumCd[1] = Math.max(0, this.sumCd[1] - dt);
    this.updateFx(dt);

    if (this.phase === 'intro') {
      this.phaseT -= dt;
      if (this.phaseT <= 0) {
        this.phase = 'fight';
        this.msg = 'FIGHT!';
        this.superFlash = 0.12;
      }
      return;
    }
    if (this.phase === 'swap') {
      this.swapT -= dt;
      if (this.swapT <= 0) this.finishSwap();
      return;
    }
    if (this.phase !== 'fight') {
      this.roundOverT += dt;
      return;
    }

    if (this.hitstop > 0) { this.hitstop -= dt; return; }

    // 读取防御姿态（后退方向）
    for (var i = 0; i < 2; i++) {
      var inp = inputs[i];
      var fi = this.f[i];
      fi.holdingBack = fi.facing > 0 ? !!inp.held.left : !!inp.held.right;
    }

    if (this.superFx) {
      this.updateSuper(dt, inputs);
      this.checkKO();
      return;
    }

    this.time -= dt;
    if (this.time <= 0) { this.time = 0; this.timeUp(); return; }

    this.step(this.f[0], this.f[1], inputs[0], dt);
    this.step(this.f[1], this.f[0], inputs[1], dt);
    this.avoidOverlap();
    this.updateProjectiles(dt);
    this.checkKO();
  };

  Battle.prototype.updateFx = function (dt) {
    this.shake = Math.max(0, this.shake - dt * 60);
    this.superFlash = Math.max(0, this.superFlash - dt * 2.2);
    var i;
    for (i = this.sparks.length - 1; i >= 0; i--) {
      var s = this.sparks[i];
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += (s.g === undefined ? 900 : s.g) * dt;
      s.vx *= 0.96;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }
    for (i = this.pops.length - 1; i >= 0; i--) {
      var p = this.pops[i];
      p.life -= dt;
      p.y += p.vy * dt;
      p.vy += 40 * dt;
      if (p.life <= 0) this.pops.splice(i, 1);
    }
  };

  Battle.prototype.step = function (f, opp, input, dt) {
    f.animT += dt;
    f.hitFlash = Math.max(0, f.hitFlash - dt * 2.4);
    f.atkBuff = Math.max(0, f.atkBuff - dt);
    f.defBuff = Math.max(0, f.defBuff - dt);
    f.armor = Math.max(0, f.armor - dt);
    f.counter = Math.max(0, f.counter - dt);
    f.rush = Math.max(0, f.rush - dt);
    f.invuln = Math.max(0, f.invuln - dt);
    f.parry = Math.max(0, f.parry - dt);
    f.reflect = Math.max(0, f.reflect - dt);
    f.slowT = Math.max(0, f.slowT - dt);
    f.burstT = Math.max(0, f.burstT - dt);
    f.golden = Math.max(0, f.golden - dt);
    f.comboTimer = Math.max(0, f.comboTimer - dt);
    f.superArmorT = Math.max(0, f.superArmorT - dt);
    f.gutsCd = Math.max(0, f.gutsCd - dt);
    f.sprintT = Math.max(0, f.sprintT - dt);
    f.controlImmuneT = Math.max(0, f.controlImmuneT - dt);
    f.weakenT = Math.max(0, f.weakenT - dt);
    f.summonerFlash = Math.max(0, f.summonerFlash - dt);
    f.thrown = Math.max(0, f.thrown - dt);
    if (f.comboTimer <= 0) f.combo = 0;
    for (var c = 0; c < f.cds.length; c++) if (f.cds[c] > 0) f.cds[c] = Math.max(0, f.cds[c] - dt * (f.burstT > 0 ? 1.7 : 1));

    // 王从天降：最多滞空 5 秒，可用左右键调整落点；按跳跃键立即向下重击
    if (f.state === 'dive') {
      f.diveT += dt;
      var diveLand = function () {
        f.state = 'idle';
        f.y = GROUND; f.vy = 0; f.vx = 0; f.airborne = false; f.walkV = 0; f.diveSlam = false;
        f.coyote = f.coyoteTime;
        f.move = null;
        this.shake = Math.max(this.shake || 0, 16);
        this.pops.push({ x: f.diveAimX, y: GROUND - 130, vy: -40, life: 1, max: 1, text: '王从天降!', color: '#ffe08a', size: 24 });
        // 落地扬尘
        for (var ddi = 0; ddi < 8; ddi++) {
          this.sparks.push({
            x: f.diveAimX + (Math.random() - .5) * 90, y: GROUND - 2,
            vx: (Math.random() - .5) * 260, vy: -40 - Math.random() * 90,
            life: .5, max: .5, color: 'rgba(200,190,160,.6)', size: 5, g: 240
          });
        }
        if (opp.hp > 0 && opp.invuln <= 0 && Math.abs(opp.x - f.diveAimX) < 145) {
          this.hit(f, opp, { name: '王从天降', dmg: f.diveDmg, effects: ['unguard', 'stun'], hitstun: .6, kb: 240 });
        }
        if (window.SFX && window.SFX.ko) window.SFX.ko();
      }.bind(this);

      if (f.diveSlam) {
        // 下砸阶段：快速俯冲，落点仍可微调
        f.diveSlamT = (f.diveSlamT || 0) + dt;
        f.y += 3200 * dt;
        var slamDir = (input.held.right ? 1 : 0) - (input.held.left ? 1 : 0);
        if (slamDir) f.diveAimX = clamp(f.diveAimX + slamDir * 220 * dt, 90, 1190);
        f.x = f.diveAimX;
        if (f.y >= GROUND) diveLand();
        return;
      }

      // 升空到最高点后悬停，左右键移动落点
      var rise = Math.min(1, f.diveT / 0.32);
      f.y = GROUND - rise * 540;
      var aimDir = (input.held.right ? 1 : 0) - (input.held.left ? 1 : 0);
      if (aimDir) f.diveAimX = clamp(f.diveAimX + aimDir * 320 * dt, 90, 1190);
      f.x = f.diveAimX;
      // 主动按下跳跃键，或滞空接近 5 秒（含下砸俯冲时间），进入下砸
      if ((input.press && input.press.up) || f.diveT >= 4.8) {
        f.diveSlam = true;
        f.diveSlamT = 0;
        f.vy = 3200;
        this.pops.push({ x: f.diveAimX, y: f.y - 60, vy: -20, life: .5, max: .5, text: '下砸!', color: '#ffe08a', size: 18 });
      }
      return;
    }

    // 兜底：非空中状态一律回到地面，避免任何技能把角色留在半空无法落地出手
    if (!f.airborne && f.state !== 'dive' && f.state !== 'ko' && f.y !== GROUND) {
      f.y = GROUND; f.vy = 0;
    }

    // 驱动恢复 / 燃烧
    if (f.burned > 0) {
      f.burned -= dt;
      if (f.burned <= 0) { f.burned = 0; f.driveDelay = 0; }
    } else if (f.driveDelay > 0) {
      f.driveDelay -= dt;
    } else if (f.drive < MAX_DRIVE) {
      f.drive = Math.min(MAX_DRIVE, f.drive + dt / 2.6);
    }

    // 持续伤害
    if (f.dots.length) {
      for (var k = 0; k < f.dots.length; k++) {
        var d = f.dots[k];
        d.timer -= dt;
        d.tick += dt;
        if (d.tick >= 0.5) {
          d.tick -= 0.5;
          var dd = d.dps * 0.5;
          this.hurt(f, dd);
          this.pops.push({
            x: f.x + (Math.random() * 26 - 13), y: f.y - 168, vy: -30,
            life: .55, max: .55, text: '-' + Math.round(dd), color: d.type === 'burn' ? '#ff9a3c' : '#ff4d6d', size: 15
          });
        }
      }
      f.dots = f.dots.filter(function (x) { return x.timer > 0; });
    }

    if (f.regen > 0) { f.regen -= dt; this.heal(f, (f.def.id === 'haokedong' ? 20 : 5) * dt); }
    // 豪轲栋：爆发形态持续回血
    if (f.burstT > 0 && f.def.id === 'haokedong' && f.hp > 0) this.heal(f, 8 * dt);
    if (f.hp <= 0) { f.state = 'ko'; return; }

    // 空中
    if (f.airborne) {
      var airDir = (input.held.right ? 1 : 0) - (input.held.left ? 1 : 0);
      f.vy += GRAVITY * dt;
      // 空中微调，让起跳后的走位更顺
      if (airDir) f.vx = clamp(f.vx + airDir * 660 * dt, -330, 330);
      if (f.thrown > 0 && f.throwTargetX !== null) {
        f.x += (f.throwTargetX - f.x) * Math.min(1, dt * 13);
        f.vx = 0;
      } else {
        f.x += f.vx * dt;
      }
      f.y += f.vy * dt;
      if (f.x < STAGE_L) { f.x = STAGE_L; f.vx = 0; }
      if (f.x > STAGE_R) { f.x = STAGE_R; f.vx = 0; }
      if (f.y >= GROUND) {
        var hardLand = f.vy > 520;
        f.y = GROUND; f.vy = 0; f.airborne = false; f.vx = 0; f.airJumps = 0;
        f.throwTargetX = null;
        f.coyote = f.coyoteTime;
        if (f.state === 'jump') f.state = 'idle';
        // 跳跃缓冲：落地时如果还按着跳，立即起跳
        if (f.jumpBuffer > 0) {
          f.jumpBuffer = 0;
          f.vy = -820; f.airborne = true; f.state = 'jump'; f.airJumps = 0; f.walkV = 0;
          var jd = (input.held.right ? 1 : 0) - (input.held.left ? 1 : 0);
          f.vx = jd * 280;
          if (window.SFX) window.SFX.jump();
        }
        if (hardLand || f.thrown > 0) {
          // 写实：沉重落地扬起尘土
          for (var di = 0; di < 6; di++) {
            this.sparks.push({
              x: f.x + (Math.random() - .5) * 50, y: GROUND - 2,
              vx: (Math.random() - .5) * 180, vy: -30 - Math.random() * 60,
              life: .45, max: .45, color: 'rgba(190,180,150,.55)', size: 4, g: 220
            });
          }
          this.shake = Math.max(this.shake, f.thrown > 0 ? 10 : 5);
          if (window.SFX) window.SFX.land();
          f.thrown = 0;
        }
      } else if (input.press.up && this.opts.doubleJump && f.airJumps < 1) {
        // 二段跳
        f.airJumps = 1;
        f.vy = -760;
        f.vx = airDir * 310;
        f.state = 'jump';
        if (window.SFX) window.SFX.jump();
        // 写实：蹬地扬尘
        for (var dj = 0; dj < 3; dj++) {
          this.sparks.push({
            x: f.x + (Math.random() - .5) * 20, y: GROUND - 2,
            vx: (Math.random() - .5) * 80, vy: -20 - Math.random() * 30,
            life: .3, max: .3, color: 'rgba(190,180,150,.5)', size: 4, g: 200
          });
        }
      } else if (input.press.up) {
        f.jumpBuffer = f.jumpBufferTime;
      }
      f.facing = opp.x >= f.x ? 1 : -1;
      return;
    }

    // 受击 / 防御硬直 / 眩晕 / 招架
    // 净化可在受控时释放，作为唯一的关键解控手段
    if (input.press.summoner && this.summoners[f.player] === 'purify' && this.sumCd[f.player] <= 0) {
      this.useSummoner(f, input);
      return;
    }
    if (f.hitstun > 0) {
      f.hitstun -= dt; f.state = 'hit'; f.move = null;
      // 受击时如果按了攻击，记录缓冲，恢复后立即出招
      if (input.press.light || input.press.heavy || input.press.kick) {
        f.attackBuffer = f.attackBufferTime;
      }
      f.x += f.vx * dt; f.vx *= Math.pow(0.015, dt); this.keepInStage(f);
      return;
    }
    if (f.blockstun > 0) {
      f.blockstun -= dt; f.state = 'block';
      f.x += f.vx * dt; f.vx *= Math.pow(0.015, dt); this.keepInStage(f);
      return;
    }
    if (f.stun > 0) {
      f.stun -= dt; f.state = 'hit'; f.move = null;
      f.x += f.vx * dt; f.vx *= Math.pow(0.02, dt); this.keepInStage(f);
      return;
    }
    if (f.parry > 0) {
      f.state = 'parry'; f.vx = 0; this.keepInStage(f);
      return;
    }

    // 招式推进
    if (f.move) {
      var m = f.move;
      m.t += dt;
      f.state = 'attack';

      if (m.kind === 'dash') {
        f.x += f.facing * 820 * dt;
        this.keepInStage(f);
        if (m.t >= m.total) { f.move = null; f.state = 'idle'; }
        return;
      }

      if (m.projectile && !m.hasSpawned && m.t >= (m.spawnAt || m.startup)) {
        m.hasSpawned = true;
        this.spawnProjectile(f, m);
      }

      // 瞬移背袭：闪到对手背后
      if (m.teleportAt != null && !m.tpDone && m.t >= m.teleportAt) {
        m.tpDone = true;
        f.x = clamp(opp.x + (opp.x >= f.x ? -46 : 46), STAGE_L, STAGE_R);
        f.facing = opp.x >= f.x ? 1 : -1;
        this.sparks.push({
          x: f.x, y: f.y - 110, vx: 0, vy: -40, life: .35, max: .35,
          color: 'hsl(' + f.def.hue + ',90%,72%)', size: 34, g: 0
        });
        if (window.SFX && window.SFX.dash) window.SFX.dash();
      }

      if (m.dmg > 0 && m.t >= m.startup && m.t <= m.startup + m.active) {
        if (m.multi) {
          if (m.nextHit == null || m.t >= m.nextHit) {
            var landed = this.checkHit(f, opp, m);
            m.nextHit = m.t + 0.085;
            if (landed) m.hitsDone = (m.hitsDone || 0) + 1;
          }
        } else if (!m.hasHit) {
          m.hasHit = true;
          this.checkHit(f, opp, m);
        }
      }

      this.keepInStage(f);
      // 取消窗口：技能后半段可接普攻
      if (m.t > m.startup + m.active * 0.5 && (input.press.light || input.press.heavy || input.press.kick)) {
        var cancelKey = input.press.light ? 'light' : (input.press.heavy ? 'heavy' : 'kick');
        this.startNormal(f, cancelKey);
        return;
      }
      if (m.t >= m.total) { f.move = null; f.state = 'idle'; }
      return;
    }

    // 自由行动
    f.facing = opp.x >= f.x ? 1 : -1;
    f.crouch = !!input.held.down;

    // 土狼时间：离开边缘后短时间内仍可跳
    if (f.coyote > 0) f.coyote -= dt;

    // 跳跃缓冲衰减
    if (f.jumpBuffer > 0) f.jumpBuffer -= dt;
    if (f.attackBuffer > 0) f.attackBuffer -= dt;

    // 防御崩坏值缓慢恢复
    if (f.guardCrush > 0) f.guardCrush = Math.max(0, f.guardCrush - dt * 20);

    if (input.press.up || f.jumpBuffer > 0) {
      f.vy = -820; f.airborne = true; f.state = 'jump'; f.airJumps = 0; f.walkV = 0;
      f.jumpBuffer = 0;
      var jd = (input.held.right ? 1 : 0) - (input.held.left ? 1 : 0);
      f.vx = jd * 280;
      if (window.SFX) window.SFX.jump();
      return;
    }

    if (input.press.burst) { this.activateBurst(f); return; }
    if (input.press.super && f.meter >= MAX_METER) { this.startSuper(f); return; }
    if (input.press.summoner) { this.useSummoner(f, input); return; }
    if (input.press.impact && f.drive >= 2) { this.startImpact(f); return; }
    if (input.press.parry && f.drive >= 2) { this.startParry(f); return; }
    if (input.press.rush && f.drive >= 3) { this.startRush(f); return; }
    for (var si = 0; si < f.def.skills.length && si < input.press.skills.length; si++) {
      if (input.press.skills[si]) { this.startSkill(f, si); return; }
    }
    if (input.press.light) { this.startNormal(f, 'light'); return; }
    if (input.press.heavy) { this.startNormal(f, 'heavy'); return; }
    if (input.press.kick) { this.startNormal(f, 'kick'); return; }
    // 攻击缓冲：如果之前按了攻击但被打断，现在补上
    if (f.attackBuffer > 0) {
      this.startNormal(f, 'light');
      f.attackBuffer = 0;
      return;
    }

    if (f.crouch) { f.state = 'crouch'; f.vx = 0; f.walkV = 0; this.keepInStage(f); return; }

    var dir = (input.held.right ? 1 : 0) - (input.held.left ? 1 : 0);

    if (dir !== 0) {
      // 加速度移动：起步与转向更顺滑
      var top = (225 + f.def.spd * 8) * (dir === f.facing ? 1 : 0.78) * (f.slowT > 0 ? 0.55 : 1) * (f.burstT > 0 ? 1.2 : 1) * (f.sprintT > 0 ? 1.4 : 1);
      f.walkV += (dir * top - f.walkV) * Math.min(1, dt * 16);
      f.x += f.walkV * dt;
      f.state = 'walk'; f.walkT += dt;
      if (Math.abs(f.walkV) > top * 0.55 && Math.random() < dt * 9) {
        // 写实：脚步轻尘
        this.sparks.push({
          x: f.x - dir * 16, y: GROUND - 2,
          vx: -dir * (20 + Math.random() * 30), vy: -15 - Math.random() * 20,
          life: .25, max: .25, color: 'rgba(180,170,150,.35)', size: 3, g: 120
        });
      }
      this.keepInStage(f);
    } else {
      f.walkV -= f.walkV * Math.min(1, dt * 13);
      if (Math.abs(f.walkV) > 14) {
        f.x += f.walkV * dt;
        f.state = 'walk'; f.walkT += dt;
        this.keepInStage(f);
      } else {
        f.walkV = 0;
        f.state = 'idle';
        f.walkT = 0;
      }
    }
  };

  Battle.prototype.keepInStage = function (f) {
    f.x = clamp(f.x, STAGE_L, STAGE_R);
    if (f.airborne && f.y > GROUND) f.y = GROUND;
  };

  Battle.prototype.startNormal = function (f, key) {
    var b = NORMALS[key];
    f.walkV = 0;
    f.move = Object.assign({}, b, {
      t: 0, hasHit: false, effects: [], unblockable: false, isSkill: false,
      total: b.startup + b.active + b.recovery
    });
    f.state = 'attack';
    if (window.SFX) window.SFX[key === 'light' ? 'punch' : (key === 'heavy' ? 'heavy' : 'kick')];
  };

  Battle.prototype.spendDrive = function (f, n) {
    f.drive = Math.max(0, f.drive - n);
    f.driveDelay = Math.max(f.driveDelay, 0.8);
    if (f.drive <= 0) { f.burned = 4; f.driveDelay = 4.2; }
  };

  /* ---------------- 爆发形态（觉醒） ---------------- */
  Battle.prototype.activateBurst = function (f) {
    if (f.hp <= 0) return;
    if (!f.def.burst) {
      this.pops.push({ x: f.x, y: f.y - 190, vy: -50, life: .9, max: .9, text: '该角色没有爆发形态', color: '#9a96ab', size: 14 });
      return;
    }
    if (f.burstT > 0) return;
    if (f.meter < MAX_METER) {
      this.pops.push({ x: f.x, y: f.y - 190, vy: -50, life: .9, max: .9, text: '能量不足 · 需 SUPER 满', color: '#9a96ab', size: 14 });
      return;
    }
    f.meter = 0;
    f.burstT = f.def.burst.dur || 12;
    f.invuln = Math.max(f.invuln, 1.0);
    this.shake = Math.max(this.shake || 0, 14);
    this.pops.push({ x: f.x, y: f.y - 232, vy: -70, life: 1.3, max: 1.3, text: '爆发形态 · ' + f.def.burst.n, color: '#ffe08a', size: 24 });
    if (window.SFX) { if (window.SFX.super) window.SFX.super(); else if (window.SFX.skill) window.SFX.skill(); }
  };

  // 爆发形态专属摔投：haokedong 先瞬移到背后再摔，jamie 超远抓取
  Battle.prototype.startBurstThrow = function (f, name, p, throwDist, tele) {
    f.cds[4] = 1.2;
    f.move = {
      name: name, t: 0, hasHit: false, dmg: p * 12.5,
      startup: tele ? .12 : .14, active: .1, recovery: .44, total: .68,
      range: tele ? 100 : 175, y: -158, h: 100, kb: 60, hitstun: .5,
      anim: 'grab', isSkill: true, effects: ['unguard', 'throw', 'stun'],
      throwDist: throwDist, teleportAt: tele ? .12 : null,
      unblockable: !!tele
    };
    f.state = 'attack';
    f.vx = 0;
    this.shake = Math.max(this.shake || 0, 12);
  };

  // 召唤师技能：独立冷却，不消耗驱动与能量
  Battle.prototype.useSummoner = function (f, input) {
    if (this.phase !== 'fight' || f.hp <= 0) return false;
    if ((this.sumCd[f.player] || 0) > 0) return false;
    var id = this.summoners[f.player];
    var s = SUMMONER_MAP[id];
    if (!s) return false;
    var opp = this.f[1 - f.player];
    this.sumCd[f.player] = s.cd;
    f.summonerFlash = 0.5;
    if (id === 'flash') {
      var dir = (input.held.right ? 1 : 0) - (input.held.left ? 1 : 0);
      if (!dir) dir = f.facing;
      var from = f.x;
      f.x = clamp(f.x + dir * 200, STAGE_L + 10, STAGE_R - 10);
      f.invuln = Math.max(f.invuln, 0.35);
      for (var i = 0; i < 8; i++) {
        this.sparks.push({
          x: from + (f.x - from) * (i / 8), y: f.y - 100,
          vx: (Math.random() - .5) * 90, vy: -40 - Math.random() * 60,
          life: .3, max: .3, color: 'hsl(' + f.def.hue + ',90%,75%)', size: 7, g: 120
        });
      }
      this.pops.push({ x: f.x, y: f.y - 190, vy: -40, life: .6, max: .6, text: '闪现', color: '#8fd8ff', size: 18 });
      if (window.SFX && window.SFX.dash) window.SFX.dash();
    } else if (id === 'heal') {
      var before = f.hp;
      this.heal(f, f.maxHp * 0.22);
      this.pops.push({ x: f.x, y: f.y - 190, vy: -45, life: .8, max: .8, text: '+' + Math.round(f.hp - before), color: '#7dffb0', size: 20 });
      if (window.SFX && window.SFX.skill) window.SFX.skill();
    } else if (id === 'execute') {
      var missing = Math.max(0, opp.maxHp - opp.hp);
      var dmg = 10 + missing * 0.24;
      if (opp.hp / opp.maxHp < 0.3) dmg += 8;
      this.hit(f, opp, { name: '终结', dmg: dmg, effects: ['execute'], hitstun: .3, kb: 170, meter: 0, isSkill: true });
      this.sparks.push({ x: opp.x, y: opp.y - 110, vx: 0, vy: 0, life: .35, max: .35, color: '#fff1a8', size: 54, g: 0 });
      this.shake = Math.max(this.shake, 14);
    } else if (id === 'rage') {
      f.atkBuff = Math.max(f.atkBuff, 7);
      f.armor = Math.max(f.armor, 4);
      this.pops.push({ x: f.x, y: f.y - 190, vy: -45, life: .8, max: .8, text: '狂暴', color: '#ff765e', size: 20 });
      if (window.SFX && window.SFX.burst) window.SFX.burst();
    } else if (id === 'sprint') {
      f.sprintT = Math.max(f.sprintT, 6);
      this.pops.push({ x: f.x, y: f.y - 190, vy: -45, life: .8, max: .8, text: '疾跑', color: '#8fffc8', size: 20 });
    } else if (id === 'purify') {
      f.stun = 0; f.hitstun = 0; f.slowT = 0; f.dots = []; f.burned = 0; f.driveDelay = 0;
      f.controlImmuneT = Math.max(f.controlImmuneT, 1.5);
      this.pops.push({ x: f.x, y: f.y - 190, vy: -45, life: .8, max: .8, text: '净化', color: '#b9f6ff', size: 20 });
    } else if (id === 'weaken') {
      opp.weakenT = Math.max(opp.weakenT, 5);
      this.pops.push({ x: opp.x, y: opp.y - 190, vy: -45, life: .8, max: .8, text: '弱化', color: '#c9a7ff', size: 20 });
    }
    return true;
  };

  Battle.prototype.startSkill = function (f, idx) {
    if (f.cds[idx] > 0) return;
    var sk = f.def.skills[idx];
    if (!sk) return;
    // 爆发形态：第 5 技能换成专属瞬影/超远摔投
    if (idx === 4 && f.burstT > 0) {
      if (f.def.id === 'haokedong') { this.startBurstThrow(f, '瞬影过肩摔', 2.6, 200, true); return; }
      if (f.def.id === 'jamie') { this.startBurstThrow(f, '醉龙过肩摔', 2.4, 215, false); return; }
    }
    var cost = sk.c || 0;
    if (f.drive < cost) return;
    // 豪轲栋：出手即震屏（降维打击演出）
    if (f.def.id === 'haokedong') this.shake = Math.max(this.shake || 0, 9);
    var e = sk.e || [];
    var kind = skillKind(sk);
    this.spendDrive(f, cost);
    f.walkV = 0;
    f.cds[idx] = 1.1 + (sk.cd || 0) * 1.6;
    f.meter = Math.min(MAX_METER, f.meter + 7);

    if (kind === 'buff' || kind === 'reflect') {
      f.move = {
        name: sk.n, t: 0, hasHit: true, dmg: 0, startup: .12, active: .01, recovery: .42,
        total: .55, anim: 'buff', kind: 'buff', isSkill: true, effects: e
      };
      f.state = 'attack';
      this.applySelf(f, e);
      if (kind === 'reflect') f.reflect = 1.6 + (sk.reflect || 0);
      this.pops.push({ x: f.x, y: f.y - 190, vy: -50, life: .9, max: .9, text: sk.n, color: 'hsl(' + f.def.hue + ',90%,70%)', size: 18 });
      return;
    }

    var m = {
      name: sk.n, t: 0, hasHit: false, effects: e, isSkill: true, kind: kind,
      dmg: 0, unblockable: false, meter: 9, anim: 'heavy'
    };
    if (kind === 'projectile') {
      m.startup = .18; m.active = .05; m.recovery = .42; m.total = .65;
      m.projectile = true; m.spawnAt = .18;
      m.dmg = sk.p * 10.5;
      m.anim = 'cast';
      m.pspd = 640; m.radius = 15 + sk.p * 4;
    } else if (kind === 'multi') {
      m.startup = .1; m.active = .14; m.recovery = .34; m.total = .58;
      m.hits = sk.hits || 2;
      m.dmg = sk.p * (m.hits > 2 ? 4.8 : 7.2); m.multi = true;
      m.range = sk.range || 96; m.y = -150; m.h = 90; m.kb = 75; m.hitstun = .17; m.blockstun = .12;
      m.anim = 'kick';
      m.cloneFx = sk.n === '影分身·乱舞';
    } else if (kind === 'dive') {
      f.state = 'dive';
      f.diveT = 0; f.diveSlam = false; f.diveSlamT = 0; f.diveAimX = f.x; f.diveDmg = sk.p * 13; f.airborne = true;
      f.move = { name: sk.n, t: 0, hasHit: true, dmg: 0, total: 5.4, effects: [], anim: 'jump', isSkill: true };
      this.pops.push({ x: f.x, y: GROUND - 300, vy: -50, life: .9, max: .9, text: '飞天 · 瞄准落点', color: '#ffe08a', size: 16 });
      return;
    } else if (kind === 'grab') {
      m.startup = .16; m.active = .09; m.recovery = .45; m.total = .7;
      m.dmg = sk.p * 13; m.range = sk.range || 80; m.y = -156; m.h = 100;
      m.kb = 240; m.hitstun = .6; m.unblockable = true; m.anim = 'grab';
      m.throwDist = sk.throwDist || 145;
    } else if (kind === 'elbow') {
      // 前冲肘击：向前顶肘把对手肘飞出去，命中眩晕
      m.startup = .14; m.active = .1; m.recovery = .4; m.total = .64;
      m.dmg = sk.p * 12.5; m.range = 122; m.y = -158; m.h = 100;
      m.kb = 620; m.hitstun = .72; m.launch = -480; m.unblockable = true;
      m.anim = 'elbow'; m.elbowFly = true;
    } else if (kind === 'uppercut') {
      m.startup = .09; m.active = .13; m.recovery = .38; m.total = .6;
      m.dmg = sk.p * 12.5; m.range = 84; m.y = -196; m.h = 130;
      m.kb = 120; m.hitstun = .42; m.launch = -560; m.anim = 'uppercut';
      f.invuln = Math.max(f.invuln, .26);
    } else if (kind === 'teleport') {
      // 瞬移背袭：起手瞬间闪到对手身后，命中不可防御
      m.startup = .16; m.active = .1; m.recovery = .4; m.total = .66;
      m.dmg = sk.p * 12.5; m.range = 96; m.y = -158; m.h = 96;
      m.kb = 210; m.hitstun = .48; m.unblockable = true;
      m.anim = 'rush'; m.teleportAt = .16;
    } else if (kind === 'pull') {
      // 拖拽：远距离命中后把对手拉到身前
      m.startup = .14; m.active = .1; m.recovery = .42; m.total = .66;
      m.dmg = sk.p * 11; m.range = sk.range || 190; m.y = -152; m.h = 100;
      m.kb = 0; m.hitstun = .5; m.anim = 'cast'; m.pull = true;
    } else if (kind === 'slow') {
      // 定身波：飞行道具命中后减速对手
      m.startup = .18; m.active = .05; m.recovery = .42; m.total = .65;
      m.projectile = true; m.spawnAt = .18; m.dmg = sk.p * 9;
      m.pspd = 520; m.radius = 18; m.anim = 'cast';
    } else {
      m.startup = .12; m.active = .08; m.recovery = .32; m.total = .52;
      m.dmg = sk.p * 12.5; m.range = 110; m.y = -158; m.h = 96;
      m.kb = 185; m.hitstun = .3; m.anim = 'heavy';
    }
    if (e.indexOf('armor') >= 0) {
      f.armor = Math.max(f.armor, .34);
      m.armorDuring = true;
    }
    f.move = m;
    f.state = 'attack';
    // 写实化：技能名飘字保留，但不再凭空生成起手光环
    this.pops.push({
      x: f.x, y: f.y - 196, vy: -46, life: .85, max: .85,
      text: sk.n, color: 'hsl(' + f.def.hue + ',100%,72%)', size: 18
    });
  };

  Battle.prototype.startImpact = function (f) {
    this.spendDrive(f, 2);
    f.walkV = 0;
    f.armor = Math.max(f.armor, .36);
    f.meter = Math.min(MAX_METER, f.meter + 5);
    f.move = Object.assign({}, IMPACT, {
      t: 0, hasHit: false, effects: [], unblockable: false, isSkill: true,
      total: IMPACT.startup + IMPACT.active + IMPACT.recovery
    });
    f.state = 'attack';
  };

  Battle.prototype.startParry = function (f) {
    this.spendDrive(f, 2);
    f.walkV = 0;
    f.parry = .46;
    f.state = 'parry';
    f.vx = 0;
    f.meter = Math.min(MAX_METER, f.meter + 3);
  };

  Battle.prototype.startRush = function (f) {
    this.spendDrive(f, 3);
    f.walkV = 0;
    f.rush = 3.2;
    f.move = {
      name: '驱动冲刺', kind: 'dash', t: 0, startup: .01, active: .2,
      recovery: .04, total: .25, dmg: 0, hasHit: true, anim: 'dash', isSkill: true, effects: []
    };
    f.state = 'attack';
  };

  Battle.prototype.startSuper = function (f) {
    if (f.meter < MAX_METER) return;
    if (f.def.id === 'shenjishuai') { this.startShootout(f); return; }
    f.meter = 0;
    f.move = null;
    f.state = 'super';
    f.walkV = 0;
    f.invuln = 6.0;
    f.parry = 0;
    f.crouch = false;
    // 街霸6风格：总时长 6s，三段命中点延后，慢动作最后一击
    this.superFx = { owner: f.player, t: 0, dur: 6.0, applied: false, hits: 0, slowmo: false, cam: 'intro' };
    this.superFlash = .2;
    this.shake = 16;
    if (window.SFX) window.SFX.super();
  };

  /* ---------------- 沈吉帅专属超必杀：投篮场对决 ---------------- */
  Battle.prototype.startShootout = function (att) {
    if (att.meter < MAX_METER) return;
    var def = this.f[1 - att.player];
    att.meter = 0;
    att.move = null;
    att.state = 'super';
    att.walkV = 0;
    att.invuln = 9.5;
    att.parry = 0;
    att.crouch = false;
    att.y = GROUND;
    att.airborne = false;
    // 把双方拉进投篮场：站在同侧，一起向球场另一端的篮筐投篮
    att.x = 430; def.x = 620;
    att.facing = 1; def.facing = 1;
    def.y = GROUND; def.vx = 0; def.vy = 0; def.airborne = false;
    def.state = 'idle';
    att.shootPose = 'hold';
    def.shootPose = 'hold';

    // 双方都由玩家自己控制出手：时机条指针进入绿区时按键出手即命中，先命中者决定结果
    this.superFx = {
      owner: att.player, special: 'shootout', t: 0, dur: 30,
      phase: 'intro', phaseT: 0,
      who: 0, shots: 0, gauge: 0.06, gdir: 1, gspd: 0.85,
      make: null, perfect: false, timeout: false,
      result: null, score: [0, 0], msg: '', msgT: 0
    };
    this.superFlash = .3;
    this.shake = 14;
    if (window.SFX) window.SFX.super();
  };

  Battle.prototype.updateShootout = function (dt, inputs) {
    var s = this.superFx;
    var att = this.f[s.owner];
    var def = this.f[1 - s.owner];
    s.t += dt;
    s.phaseT += dt;
    s.msgT = Math.max(0, s.msgT - dt);
    att.state = 'super';

    // 安全兜底：异常情况下强制收尾
    if (s.t >= 30 && s.phase !== 'outro') { s.phase = 'outro'; s.phaseT = 0; }

    if (s.phase === 'intro') {
      att.shootPose = 'hold'; def.shootPose = 'hold';
      if (s.phaseT >= 1.1) { s.phase = 'aim'; s.phaseT = 0; this.resetShotGauge(s); }
      return;
    }

    var shooter = s.who === 0 ? att : def;
    var watcher = s.who === 0 ? def : att;

    if (s.phase === 'outro') {
      att.shootPose = s.result === 'win' ? 'celebrate' : 'hold';
      def.shootPose = s.result === 'lose' ? 'celebrate' : 'hold';
      if (s.phaseT >= 1.8) {
        this.superFx = null;
        att.shootPose = null; def.shootPose = null;
        att.state = 'idle';
        att.invuln = Math.min(att.invuln, .2);
        att.y = GROUND; att.airborne = false;
        def.y = GROUND; def.airborne = false;
        // 被大招命中（沈吉帅先投进）后给对手金身时间
        if (s.result === 'win') this.grantGolden(def);
      }
      return;
    }

    shooter.shootPose = 'hold';
    watcher.shootPose = 'hold';

    if (s.phase === 'aim') {
      // 玩家控制：指针在时机条上往返，绿区内按自己的拳脚键出手
      shooter.shootPose = 'aim';
      s.gauge += s.gdir * s.gspd * dt;
      if (s.gauge >= 1) { s.gauge = 1; s.gdir = -1; }
      else if (s.gauge <= 0) { s.gauge = 0; s.gdir = 1; }
      var inp = inputs && inputs[shooter.player];
      var fired = !!(inp && (inp.press.light || inp.press.heavy || inp.press.kick));
      var expired = s.phaseT >= 3.2;
      if (fired || expired) {
        var acc = Math.abs(s.gauge - 0.5);
        s.make = fired && acc <= 0.085;
        s.perfect = fired && acc <= 0.032;
        s.timeout = !fired;
        s.shots++;
        s.phase = 'fly'; s.phaseT = 0;
        if (window.SFX && window.SFX.kick) window.SFX.kick();
      }
      return;
    }

    if (s.phase === 'fly') {
      shooter.shootPose = 'release';
      if (s.phaseT >= .52) {
        s.phase = 'settle'; s.phaseT = 0;
        if (s.make) {
          s.score[s.who]++;
          s.result = s.who === 0 ? 'win' : 'lose';
          if (s.who === 0) {
            // 沈吉帅先投进：对手大幅扣血
            var sp = att.def.super;
            s.msg = s.perfect ? '完美命中 · 压哨绝杀' : '命中 · 压哨绝杀';
            this.hit(att, def, {
              name: sp.n, dmg: sp.p * 13, effects: sp.e || [],
              kb: 360, hitstun: .9, blockstun: .5, meter: 0,
              pierce: true, unblockable: true, super: true, launch: -560
            });
            this.shake = 28;
            this.superFlash = .34;
          } else {
            // 对手先投进：沈吉帅大量回血
            s.msg = '对手命中 · 沈吉帅回血';
            var before = att.hp;
            this.heal(att, att.maxHp * 0.36);
            this.pops.push({
              x: att.x, y: GROUND - 210, vy: -48, life: 1.5, max: 1.5,
              text: '回血 +' + Math.round(att.hp - before), color: '#7dffb0', size: 22
            });
            this.shake = 12;
            this.superFlash = .2;
          }
          s.msgT = 2.4;
        } else {
          s.msg = s.timeout ? '超时未出手 · 违例' : '打铁'; s.msgT = 1.0;
          this.shake = Math.max(this.shake, 6);
        }
      }
      return;
    }

    if (s.phase === 'settle') {
      shooter.shootPose = 'release';
      if (s.phaseT >= (s.make ? .85 : .6)) {
        s.phaseT = 0;
        if (s.make) { s.phase = 'outro'; return; }
        if (s.shots >= 8) {
          s.result = null;
          s.msg = '双方打铁 · 超必杀落空'; s.msgT = 2.0;
          s.phase = 'outro';
          return;
        }
        s.who = 1 - s.who;
        s.gspd = Math.min(1.9, 0.85 + s.shots * 0.1);
        this.resetShotGauge(s);
        s.phase = 'aim';
      }
    }
  };

  Battle.prototype.resetShotGauge = function (s) {
    s.make = null; s.perfect = false; s.timeout = false;
    s.gauge = 0.06; s.gdir = 1;
  };

  /* 大招受击保护：被对手超必杀命中后进入金身（无敌 2 秒） */
  Battle.prototype.grantGolden = function (f) {
    if (!f || f.hp <= 0) return;
    f.invuln = Math.max(f.invuln, 2.0);
    f.golden = 2.0;
    this.pops.push({
      x: f.x, y: f.y - 214, vy: -46, life: 1.1, max: 1.1,
      text: '金身 · 无敌 2s', color: '#ffd76a', size: 20
    });
    this.sparks.push({
      x: f.x, y: f.y - 100, vx: 0, vy: 0, life: .6, max: .6,
      color: 'rgba(255,214,100,.85)', size: 76, g: 0
    });
  };

  Battle.prototype.updateSuper = function (dt, inputs) {
    var s = this.superFx;
    if (s.special === 'shootout') { this.updateShootout(dt, inputs); return; }
    // 慢动作：最后一击前 0.5s 到命中后 0.6s（用真实 dt 推进状态计时）
    if (!s.slowmo && s.t >= 2.0) { s.slowmo = true; this.superFlash = .25; }
    var slowScale = (s.slowmo && s.t < 3.0) ? 0.3 : 1;
    s.t += dt * slowScale;
    var att = this.f[s.owner];
    var def = this.f[1 - s.owner];
    att.state = 'super';
    att.facing = def.x >= att.x ? 1 : -1;
    att.animT += dt * slowScale;

    // 运镜阶段
    if (s.t < 1.5) s.cam = 'intro';
    else if (s.t < 2.0) s.cam = 'charge';
    else if (s.t < 2.2) s.cam = 'hit1';
    else if (s.t < 2.6) s.cam = 'slowmo';
    else if (s.t < 3.2) s.cam = 'final';
    else s.cam = 'outro';

    var sp = att.def.super;
    var e = sp.e || [];
    var total = sp.p * 13;

    // 三段命中：1.8 / 2.2 / 2.6（慢动作段在中间）
    var hitTimes = [1.8, 2.2, 2.6];
    if (s.hits < 3 && s.t >= hitTimes[s.hits]) {
      var last = s.hits === 2;
      this.hit(att, def, {
        name: sp.n,
        dmg: total * (last ? .4 : .3),
        effects: last ? e : [],
        kb: last ? 360 : 80,
        hitstun: last ? .9 : .25,
        blockstun: .5,
        meter: 0,
        pierce: e.indexOf('pierce') >= 0,
        unblockable: e.indexOf('unguard') >= 0,
        super: true,
        launch: last ? -620 : 0
      });
      s.hits++;
      this.sparks.push({
        x: def.x, y: def.y - 110 - (last ? 0 : (s.hits - 1) * 16), vx: 0, vy: 0,
        life: last ? .55 : .35, max: last ? .55 : .35,
        color: last ? '#fff2c2' : 'hsl(' + att.def.hue + ',100%,78%)',
        size: last ? 80 : 46, g: 0
      });
      this.shake = last ? 34 : 18;
      this.superFlash = last ? .5 : .14;
      if (last) {
        s.applied = true;
        if (e.indexOf('heal') >= 0) this.heal(att, att.maxHp * .28);
        if (e.indexOf('regen') >= 0) att.regen = 3.2;
        if (e.indexOf('armor') >= 0) att.armor = 4;
        this.sparks.push({
          x: def.x, y: def.y - 96, vx: 0, vy: -30, life: .8, max: .8,
          color: 'hsla(' + att.def.hue + ',100%,85%,.95)', size: 120, g: 0
        });
      }
    }
    if (s.t >= s.dur) {
      this.superFx = null;
      if (att.state === 'super') att.state = 'idle';
      // 大招演出结束：被命中的一方获得金身时间
      if (s.landed) this.grantGolden(def);
    }
  };

  Battle.prototype.spawnProjectile = function (f, m) {
    this.projectiles.push({
      owner: f.player,
      x: f.x + f.facing * 46,
      y: f.y - 112,
      vx: f.facing * (m.pspd || 640),
      r: m.radius || 18,
      dmg: m.dmg,
      effects: m.effects,
      name: m.name,
      life: 2.2,
      hue: f.def.hue,
      dead: false
    });
    // 写实化：发射点仅有一点尘土
    this.sparks.push({
      x: f.x + f.facing * 40, y: GROUND - 2, vx: f.facing * 60, vy: -30,
      life: .3, max: .3, color: 'rgba(200,190,170,.5)', size: 5, g: 200
    });
  };

  Battle.prototype.updateProjectiles = function (dt) {
    var i, j;
    for (i = 0; i < this.projectiles.length; i++) {
      var p = this.projectiles[i];
      if (p.dead) continue;
      p.x += p.vx * dt;
      p.life -= dt;
      if (p.life <= 0 || p.x < STAGE_L - 60 || p.x > STAGE_R + 60) { p.dead = true; continue; }

      var def = this.f[1 - p.owner];
      // 反射架势：把飞行道具弹回去
      if (def.reflect > 0 && def.hp > 0 && overlap({ x: p.x - p.r, y: p.y - p.r, w: p.r * 2, h: p.r * 2 }, hurtboxOf(def))) {
        p.owner = def.player;
        p.vx = -p.vx * 1.15;
        p.dmg *= 1.25;
        p.x += p.vx * dt * 2;
        this.sparks.push({ x: p.x, y: p.y, vx: 0, vy: 0, life: .35, max: .35, color: '#cbb6ff', size: 30, g: 0 });
        this.pops.push({ x: def.x, y: def.y - 200, vy: -40, life: .7, max: .7, text: '反射', color: '#cbb6ff', size: 16 });
        if (window.SFX) window.SFX.block();
        continue;
      }
      if (def.hp > 0 && overlap({ x: p.x - p.r, y: p.y - p.r, w: p.r * 2, h: p.r * 2 }, hurtboxOf(def))) {
        p.dead = true;
        this.hit(this.f[p.owner], def, {
          name: p.name, dmg: p.dmg, effects: p.effects, kb: 150,
          hitstun: .28, blockstun: .2, meter: 9,
          pierce: (p.effects || []).indexOf('pierce') >= 0,
          unblockable: false, projectile: true
        });
        this.sparks.push({ x: p.x, y: p.y, vx: 0, vy: 0, life: .3, max: .3, color: 'hsl(' + p.hue + ',95%,70%)', size: 26, g: 0 });
        continue;
      }
      // 飞行道具对撞
      for (j = 0; j < this.projectiles.length; j++) {
        var q = this.projectiles[j];
        if (q === p || q.dead || q.owner === p.owner) continue;
        if (overlap({ x: p.x - p.r, y: p.y - p.r, w: p.r * 2, h: p.r * 2 }, { x: q.x - q.r, y: q.y - q.r, w: q.r * 2, h: q.r * 2 })) {
          p.dead = true; q.dead = true;
          this.sparks.push({ x: (p.x + q.x) / 2, y: p.y, vx: 0, vy: 0, life: .4, max: .4, color: '#fff', size: 34, g: 0 });
          this.shake = 5;
        }
      }
    }
    this.projectiles = this.projectiles.filter(function (p) { return !p.dead; });
  };

  Battle.prototype.checkHit = function (att, def, m) {
    if (def.hp <= 0) return false;
    
    if (!overlap(hitboxOf(att, m), hurtboxOf(def))) return false;
    this.hit(att, def, m);
    return true;
  };

  Battle.prototype.calcDamage = function (att, def, m) {
    var d = m.dmg;
    d *= 0.8 + att.def.atk * 0.024;
    d *= 1 - clamp((def.def.def - 9) * 0.022, -0.05, 0.13);
    if (att.atkBuff > 0) d *= 1.28;
    if (att.rush > 0 && !m.super) d *= 1.4;
    if (def.defBuff > 0) d *= 0.84;
    if (def.armor > 0) d *= 0.55;
    if (def.burned > 0) d *= 1.15;
    if (def.counter > 0) d *= 0.6;
    if ((m.effects || []).indexOf('execute') >= 0 && def.hp < def.maxHp * 0.35) d *= 1.45;
    if (att.burstT > 0) d *= 1.35;   // 爆发形态：攻击强化
    if (att.weakenT > 0) d *= 0.7;
    if (def.burstT > 0) d *= 0.78;   // 爆发形态：受伤减免
    return d;
  };

  Battle.prototype.hit = function (att, def, m) {
    var e = m.effects || [];
    def.walkV = 0;
    if (def.invuln > 0) return;

    // 招架
    if (def.parry > 0) {
      def.parry = 0;
      def.meter = Math.min(MAX_METER, def.meter + 22);
      def.drive = Math.min(MAX_DRIVE, def.drive + 1);
      att.vx = -att.facing * 170;
      att.hitstun = Math.max(att.hitstun, .14);
      // 写实：手部轻碰小烟
      this.sparks.push({ x: def.x, y: def.y - 110, vx: 0, vy: 0, life: .22, max: .22, color: 'rgba(255,230,160,.6)', size: 12, g: 0 });
      this.pops.push({ x: def.x, y: def.y - 200, vy: -40, life: .7, max: .7, text: 'PARRY', color: '#ffe14d', size: 16 });
      this.hitstop = .06; this.shake = 4;
      return;
    }

    var blocked = !m.unblockable && def.holdingBack && def.hitstun <= 0 && def.stun <= 0 && !def.move;
    var dmg = this.calcDamage(att, def, m);

    if (blocked) {
      dmg *= e.indexOf('pierce') >= 0 ? 0.3 : 0.12;
      this.hurt(def, dmg);
      def.blockstun = Math.max(def.blockstun, (m.blockstun || .18));
      def.vx = att.facing * (m.kb || 80) * 0.55;
      def.state = 'block';
      att.meter = Math.min(MAX_METER, att.meter + (m.meter || 8) * 0.5);
      def.meter = Math.min(MAX_METER, def.meter + (m.meter || 8) * 0.3);
      def.drive = Math.min(MAX_DRIVE, def.drive + 0.3);
      // 防御崩坏值：连续格挡会积累
      def.guardCrush = Math.min(100, (def.guardCrush || 0) + dmg * 2);
      // 写实：格挡仅一阵轻微气浪
      this.sparks.push({ x: def.x + def.facing * 26, y: def.y - 112, vx: att.facing * 40, vy: -20, life: .2, max: .2, color: 'rgba(200,210,230,.5)', size: 8, g: 0 });
      if (window.SFX) window.SFX.block();
      if (m.kind === 'impact') {
        def.blockstun = 0; def.stun = Math.max(def.stun, .55);
        this.pops.push({ x: def.x, y: def.y - 200, vy: -40, life: .9, max: .9, text: 'GUARD CRUSH', color: '#ff5b5b', size: 18 });
        this.shake = 10;
      } else if (def.guardCrush >= 100) {
        // 防御崩坏：长时间格挡后被破防
        def.guardCrush = 0;
        def.blockstun = 0; def.stun = Math.max(def.stun, .75);
        this.pops.push({ x: def.x, y: def.y - 200, vy: -40, life: 1, max: 1, text: '防御崩坏!', color: '#ff5b5b', size: 22 });
        this.shake = 12;
      }
      this.hitstop = .03;
      return;
    }

    // 防一套秒：连段中的致死伤害保留部分血量，并触发短时间霸体
    var armored = def.superArmorT > 0 || def.controlImmuneT > 0;
    var guts = false;
    if (def.hp > 0 && dmg >= def.hp) {
      if (!armored && att.combo >= 1 && def.gutsCd <= 0) {
        var floorHp = Math.max(1, Math.round(def.maxHp * 0.18));
        dmg = Math.max(0, def.hp - floorHp);
        guts = true;
        armored = true;
        def.gutsCd = 12;
        def.superArmorT = 1.4;
        def.armor = Math.max(def.armor, 1.4);
        def.hitstun = 0;
        def.stun = 0;
        def.move = null;
        def.state = 'idle';
        att.combo = 0;
        att.comboTimer = 0;
        this.pops.push({ x: def.x, y: def.y - 210, vy: -40, life: 1.1, max: 1.1, text: '霸体·保留', color: '#ffd75e', size: 24 });
        for (var gi = 0; gi < 10; gi++) {
          this.sparks.push({
            x: def.x, y: def.y - 110,
            vx: Math.cos(gi / 10 * Math.PI * 2) * 210, vy: Math.sin(gi / 10 * Math.PI * 2) * 150,
            life: .5, max: .5, color: 'rgba(255,215,94,.8)', size: 6, g: 0
          });
        }
        this.shake = Math.max(this.shake || 0, 18);
      } else if (armored) {
        dmg = Math.max(0, def.hp - 1);
      }
    }

    this.hurt(def, dmg);
    if (m.super && this.superFx) this.superFx.landed = true;
    def.hitFlash = 1;
    if (!armored) {
      def.hitstun = Math.max(def.hitstun, m.hitstun || .2);
      // 超必杀抗性：被超必杀命中时缩减受身硬直
      if (m.super && def.def.superStunResist) {
        def.hitstun *= (1 - def.def.superStunResist);
      }
      def.state = 'hit';
      def.vx = (m.kb || 100) * att.facing;
      if (m.launch) { def.vy = m.launch; def.airborne = true; def.y -= 2; }
    } else {
      def.hitstun = 0;
      def.vx = 0;
    }

    att.meter = Math.min(MAX_METER, att.meter + (m.meter || 9));
    def.meter = Math.min(MAX_METER, def.meter + (m.meter || 9) * 0.45);
    if (!guts) {
      att.combo++;
      att.comboTimer = 1.5;
    }
    if (att.rush > 0) att.rush = 0;

    if (def.counter > 0) {
      def.counter = 0;
      this.hurt(att, dmg * 0.4);
      att.hitstun = Math.max(att.hitstun, .2);
      this.pops.push({ x: def.x, y: def.y - 200, vy: -40, life: .8, max: .8, text: '反击', color: '#a855f7', size: 18 });
    }

    this.applyOnHit(att, def, e, dmg, m);

    // 写实命中效果：皮肤接触小闪光 + 汗水 / 尘土
    if (m.super) {
      // 超必杀保留原有强特效
      this.sparks.push({
        x: def.x - att.facing * 10, y: def.y - 112,
        vx: -att.facing * 120, vy: -60, life: .3, max: .3,
        color: '#ffe14d', size: 40, g: 400
      });
      this.pops.push({
        x: def.x, y: def.y - 180, vy: -55, life: .75, max: .75,
        text: String(Math.round(dmg)), color: '#ffe14d', size: 34
      });
      this.hitstop = .1;
      this.shake = 22;
    } else {
      // 普通命中：小型灰白冲击（拳套碰皮肤）
      this.sparks.push({
        x: def.x - att.facing * 8, y: def.y - 110,
        vx: -att.facing * 60, vy: -40, life: .18, max: .18,
        color: 'rgba(255,230,210,.85)', size: 10, g: 200
      });
      // 汗水小颗粒
      for (var sp = 0; sp < 3; sp++) {
        this.sparks.push({
          x: def.x - att.facing * 8 + (Math.random() - .5) * 16, y: def.y - 110,
          vx: (Math.random() - .5) * 140, vy: -60 - Math.random() * 60,
          life: .28, max: .28, color: 'rgba(255,240,220,.7)', size: 3, g: 500
        });
      }
      this.pops.push({
        x: def.x, y: def.y - 180, vy: -40, life: .6, max: .6,
        text: String(Math.round(dmg)), color: '#ffffff', size: 16
      });
      this.hitstop = m.super ? .12 : (m.isSkill ? .06 : .045);
      this.shake = m.super ? 22 : (m.isSkill ? 6 : 4);
      if (window.SFX) window.SFX[m.super ? 'superHit' : 'hit'];
    }
  };

  Battle.prototype.applyOnHit = function (att, def, e, dmg, m) {
    var superResist = (m && m.super && def.def.superStunResist) ? (1 - def.def.superStunResist) : 1;
    for (var i = 0; i < e.length; i++) {
      var x = e[i];
      if (x === 'burn' && def.dots.filter(function (d) { return d.type === 'burn'; }).length < 2) {
        def.dots.push({ type: 'burn', dps: 4, timer: 2.6, tick: 0 });
      } else if (x === 'bleed' && def.dots.filter(function (d) { return d.type === 'bleed'; }).length < 2) {
        def.dots.push({ type: 'bleed', dps: 3, timer: 3.4, tick: 0 });
      } else if (x === 'stun' && def.superArmorT <= 0 && def.controlImmuneT <= 0) {
        def.stun = Math.max(def.stun, .62 * superResist);
      } else if (x === 'pull' && def.superArmorT <= 0 && def.controlImmuneT <= 0) {
        // 拖拽：把对手拉到施术者身前
        def.x = clamp(att.x + att.facing * 72, STAGE_L + 20, STAGE_R - 20);
        def.vx = 0; def.vy = 0; def.airborne = false;
        def.hitstun = Math.max(def.hitstun, .5 * superResist);
        def.state = 'hit';
        def.facing = def.x >= att.x ? 1 : -1;
        this.pops.push({ x: def.x, y: def.y - 200, vy: -40, life: .7, max: .7, text: '拖拽', color: '#ffffff', size: 15 });
      } else if (x === 'slow' && def.superArmorT <= 0 && def.controlImmuneT <= 0) {
        def.slowT = Math.max(def.slowT, 2.2);
        this.pops.push({ x: def.x, y: def.y - 196, vy: -40, life: .8, max: .8, text: '定身', color: 'hsl(' + att.def.hue + ',90%,75%)', size: 15 });
      } else if (x === 'lifesteal') {
        this.heal(att, dmg * (att.def.id === 'haokedong' ? 1.6 : 0.45));
      } else if (x === 'throw' && def.superArmorT <= 0 && def.controlImmuneT <= 0) {
        // 过肩摔：把对手抛到身后，带浮空与落地硬直
        def.throwTargetX = clamp(att.x - att.facing * ((m && m.throwDist) || 145), STAGE_L + 30, STAGE_R - 30);
        def.vx = 0;
        def.vy = -700;
        def.airborne = true;
        def.y -= 2;
        def.hitstun = Math.max(def.hitstun, .9 * superResist);
        def.stun = Math.max(def.stun, .2 * superResist);
        def.thrown = 1.15;
        def.state = 'hit';
        def.facing = def.x >= att.x ? 1 : -1;
        att.facing = def.x >= att.x ? 1 : -1;
        // 写实：摔投无光环，仅飘字与落地尘土由落地逻辑处理
        this.pops.push({ x: att.x, y: att.y - 210, vy: -40, life: .8, max: .8, text: '过肩摔', color: '#ffffff', size: 16 });
        this.shake = Math.max(this.shake, 12);
      } else if (x === 'driveDrain') {
        def.drive = Math.max(0, def.drive - 1);
      } else if (x === 'drainSuper') {
        def.meter = Math.max(0, def.meter - 18);
      } else if (x === 'counter') {
        att.counter = Math.max(att.counter, 2.6);
      } else if (x === 'superGain') {
        att.meter = Math.min(MAX_METER, att.meter + 18);
      } else if (x === 'heal') {
        this.heal(att, att.maxHp * 0.12);
      } else if (x === 'regen') {
        att.regen = 3.2;
      } else if (x === 'shield') {
        att.shield = Math.max(att.shield, 18);
      } else if (x === 'armor') {
        att.armor = Math.max(att.armor, 2.4);
      } else if (x === 'atkUp') {
        att.atkBuff = Math.max(att.atkBuff, 4);
      } else if (x === 'defUp') {
        att.defBuff = Math.max(att.defBuff, 4);
      }
    }
  };

  Battle.prototype.applySelf = function (f, e) {
    for (var i = 0; i < e.length; i++) {
      var x = e[i];
      if (x === 'heal') this.heal(f, f.maxHp * 0.14);
      else if (x === 'regen') f.regen = f.def.id === 'haokedong' ? 5.5 : 3.4;
      else if (x === 'shield') f.shield = Math.max(f.shield, 22);
      else if (x === 'armor') f.armor = Math.max(f.armor, 3);
      else if (x === 'atkUp') f.atkBuff = Math.max(f.atkBuff, 4);
      else if (x === 'defUp') f.defBuff = Math.max(f.defBuff, 4);
      else if (x === 'counter') f.counter = Math.max(f.counter, 2.6);
      else if (x === 'cleanse') f.dots = [];
      else if (x === 'superGain') f.meter = Math.min(MAX_METER, f.meter + 20);
      else if (x === 'driveGain') f.drive = Math.min(MAX_DRIVE, f.drive + 1);
    }
  };

  Battle.prototype.hurt = function (f, dmg) {
    if (dmg <= 0) return;
    if (f.shield > 0) {
      var a = Math.min(f.shield, dmg);
      f.shield -= a;
      dmg -= a;
      if (a > 0) {
        // 写实：护盾受击仅淡蓝小闪光
        this.sparks.push({ x: f.x, y: f.y - 100, vx: 0, vy: 0, life: .15, max: .15, color: 'rgba(125,211,252,.5)', size: 10, g: 0 });
      }
    }
    f.hp = Math.max(0, f.hp - dmg);
  };

  Battle.prototype.heal = function (f, amount) {
    f.hp = Math.min(f.maxHp, f.hp + amount);
  };

  Battle.prototype.avoidOverlap = function () {
    var a = this.f[0], b = this.f[1];
    if (a.airborne || b.airborne) return;
    var min = 70;
    var d = b.x - a.x;
    if (Math.abs(d) < min) {
      var push = (min - Math.abs(d)) / 2;
      if (d >= 0) { a.x -= push; b.x += push; }
      else { a.x += push; b.x -= push; }
      this.keepInStage(a); this.keepInStage(b);
    }
  };

  Battle.prototype.teamAlive = function (i) {
    if (!this.teams) return this.f[i].hp > 0 ? 1 : 0;
    return Math.max(0, this.teams[i].length - this.teamIdx[i] - (this.f[i].hp <= 0 ? 1 : 0));
  };

  Battle.prototype.checkKO = function () {
    if (this.phase !== 'fight') return;
    var a = this.f[0], b = this.f[1];
    if (a.hp > 0 && b.hp > 0) return;
    if (this.teams) {
      var sides = [];
      if (a.hp <= 0) sides.push(0);
      if (b.hp <= 0) sides.push(1);
      this.startTeamSwap(sides);
      return;
    }
    var winner = (a.hp <= 0 && b.hp <= 0) ? null : (a.hp <= 0 ? 1 : 0);
    this.endRound(winner, 'ko');
  };

  /* ---------------- 火影模式：3v3 车轮战换人 ---------------- */
  Battle.prototype.startTeamSwap = function (sides) {
    if (!this.teams || !sides.length) return;
    var i, s;
    for (i = 0; i < sides.length; i++) {
      s = sides[i];
      var lf = this.f[s];
      lf.hp = 0; lf.state = 'ko'; lf.koT = 0;
      lf.move = null; lf.parry = 0; lf.vx = 0; lf.vy = 0;
      lf.airborne = false; lf.y = GROUND; lf.thrown = 0;
    }
    this.hitstop = .25;
    this.shake = 24;
    if (window.SFX) window.SFX.ko();

    var dead = [false, false];
    for (i = 0; i < sides.length; i++) {
      if (this.teamIdx[sides[i]] >= this.teams[sides[i]].length - 1) dead[sides[i]] = true;
    }
    var decided = dead[0] || dead[1];
    if (decided) {
      var winner = (dead[0] && dead[1]) ? null : (dead[0] ? 1 : 0);
      this.phase = 'matchOver';
      this.matchWinner = winner;
      this.lastRound = { winner: winner, kind: 'ko' };
      if (winner != null) this.f[winner].state = 'win';
      this.roundOverT = 0;
      return;
    }
    this.phase = 'swap';
    this.swapT = 1.5;
    this.swapSides = sides.slice();
    this.msg = sides.length > 1 ? '双方同时换人' : ('P' + (sides[0] + 1) + ' 换人');
    this.roundOverT = 0;
  };

  Battle.prototype.finishSwap = function () {
    var sides = this.swapSides || [];
    var i, s, msg = [];
    for (i = 0; i < sides.length; i++) {
      s = sides[i];
      this.teamIdx[s] = Math.min(this.teamIdx[s] + 1, this.teams[s].length - 1);
      var def = this.teams[s][this.teamIdx[s]];
      this.f[s] = makeFighter(def, s, s === 0 ? 430 : 850, s === 0 ? 1 : -1);
      msg.push('P' + (s + 1) + ' 第 ' + (this.teamIdx[s] + 1) + ' 棒 · ' + def.name);
    }
    for (i = 0; i < 2; i++) {
      var o = this.f[i];
      o.state = 'idle'; o.move = null; o.hitstun = 0; o.blockstun = 0; o.stun = 0;
      o.vx = 0; o.vy = 0; o.airborne = false; o.y = GROUND;
    }
    this.projectiles = [];
    this.superFx = null;
    this.superFlash = 0;
    this.hitstop = 0;
    this.swapSides = [];
    this.time = Math.max(this.time, 25);
    this.phase = 'intro';
    this.phaseT = 1.3;
    this.msg = msg.join(' / ');
    this.roundOverT = 0;
  };

  Battle.prototype.timeUp = function () {
    var ra = this.f[0].hp / this.f[0].maxHp;
    var rb = this.f[1].hp / this.f[1].maxHp;
    if (this.teams) {
      if (Math.abs(ra - rb) < 0.001) this.startTeamSwap([0, 1]);
      else this.startTeamSwap([ra < rb ? 0 : 1]);
      return;
    }
    var winner = Math.abs(ra - rb) < 0.001 ? null : (ra > rb ? 0 : 1);
    this.endRound(winner, 'time');
  };

  Battle.prototype.endRound = function (winner, kind) {
    if (this.phase !== 'fight') return;
    this.lastRound = { winner: winner, kind: kind };
    if (winner != null) this.score[winner]++;
    var done = this.score[0] >= 2 || this.score[1] >= 2;
    this.phase = done ? 'matchOver' : 'roundOver';
    if (done) this.matchWinner = this.score[0] >= 2 ? 0 : 1;
    for (var i = 0; i < 2; i++) {
      var f = this.f[i];
      if (winner === i) f.state = 'win';
      else if (winner != null) { f.state = 'ko'; f.koT = 0; }
      else f.state = 'idle';
      f.move = null; f.parry = 0; f.vx = 0;
    }
    this.roundOverT = 0;
    this.shake = kind === 'ko' ? 24 : 0;
    // KO 慢动作
    if (kind === 'ko') {
      this.hitstop = 0.25;
      if (window.SFX) window.SFX.ko();
    }
  };

  Battle.prototype.nextRound = function () {
    if (this.phase !== 'roundOver') return false;
    this.round++;
    resetFighter(this.f[0], 430, 1);
    resetFighter(this.f[1], 850, -1);
    this.time = ROUND_TIME;
    this.hitstop = 0;
    this.shake = 0;
    this.sparks = [];
    this.pops = [];
    this.projectiles = [];
    this.superFx = null;
    this.superFlash = 0;
    this.phase = 'intro';
    this.phaseT = 1.4;
    this.msg = 'ROUND ' + this.round;
    this.roundOverT = 0;
    return true;
  };

  function createBattle(defA, defB, opts) { return new Battle(defA, defB, opts); }

  var API = {
    createBattle: createBattle,
    Battle: Battle,
    GROUND: GROUND,
    STAGE_L: STAGE_L,
    STAGE_R: STAGE_R,
    ROUND_TIME: ROUND_TIME,
    MAX_DRIVE: MAX_DRIVE,
    MAX_METER: MAX_METER,
    hurtboxOf: hurtboxOf
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  if (typeof window !== 'undefined') window.Fight = API;
})();
