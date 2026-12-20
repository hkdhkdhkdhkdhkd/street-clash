/* ==========================================================
   STREET CLASH LIVE · Canvas 渲染 (V1.3.2 · 写实化)
   - 非超必杀特效改为贴近真实格斗：拳风 / 尘土 / 汗渍 / 小冲击
   - 未命中不产生任何命中火花
   - 超必杀演出仍保持 3D 街霸6风格
   ========================================================== */
(function () {
  'use strict';

  var W = 1280, H = 720;
  var GROUND = 600;

  // 火影角色外观：发色 / 护额 / 眼瞳 / 专属特征
  var NINJA_LOOK = {
    naruto: { hair: '#ffd23c', band: '#2f5fa8', eye: '#3d7fe0', whisker: true },
    sasuke: { hair: '#252336', band: '#2f5fa8', eye: '#c0392b' },
    haruno: { hair: '#ff9ec7', band: '#c0392b', eye: '#2f8f6a' },
    kakashi: { hair: '#d9dde6', band: '#2f5fa8', eye: '#2b2b36', mask: true },
    gaara: { hair: '#b93a32', band: '#2f5fa8', eye: '#7fb3a8', gourd: true },
    hinata: { hair: '#2b2f52', band: '#2f5fa8', eye: '#efeaf8', byakugan: true },
    obito: { hair: '#2b2530', band: '#3a3a46', eye: '#c0392b', obitoMask: true }
  };

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function limb(ctx, x1, y1, x2, y2, w, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function drawStage(ctx, battle, t) {
    var sky = ctx.createLinearGradient(0, 0, 0, GROUND);
    sky.addColorStop(0, '#14101c');
    sky.addColorStop(0.45, '#241a24');
    sky.addColorStop(0.8, '#3a2326');
    sky.addColorStop(1, '#161014');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, GROUND + 10);

    // 巨月
    var moon = ctx.createRadialGradient(920, 190, 10, 920, 190, 150);
    moon.addColorStop(0, 'rgba(255,220,180,.55)');
    moon.addColorStop(0.35, 'rgba(255,180,130,.16)');
    moon.addColorStop(1, 'rgba(255,160,100,0)');
    ctx.fillStyle = moon;
    ctx.beginPath(); ctx.arc(920, 190, 160, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(240,220,190,.85)';
    ctx.beginPath(); ctx.arc(920, 190, 56, 0, Math.PI * 2); ctx.fill();

    // 远景楼群
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    ctx.fillStyle = 'rgba(14,10,20,.85)';
    for (var x = -40; x < W + 40; x += 46) {
      var bh = 70 + rnd() * 170;
      ctx.fillRect(x, GROUND - 60 - bh, 40, bh + 60);
      if (rnd() > 0.55) {
        ctx.fillStyle = 'rgba(255,200,120,.10)';
        for (var wy = GROUND - 56 - bh + 12; wy < GROUND - 90; wy += 26) {
          for (var wx = x + 7; wx < x + 34; wx += 12) {
            if (rnd() > 0.55) ctx.fillRect(wx, wy, 5, 8);
          }
        }
        ctx.fillStyle = 'rgba(14,10,20,.85)';
      }
    }

    // 观众席
    ctx.fillStyle = '#0d0a12';
    ctx.fillRect(0, GROUND - 74, W, 44);
    for (var cx = 14; cx < W; cx += 30) {
      var ch = 16 + ((cx * 13) % 12);
      ctx.beginPath();
      ctx.arc(cx, GROUND - 60 - (cx % 3) * 3, 9, 0, Math.PI * 2);
      ctx.fill();
    }

    // 地面（写实拳击场地面）
    var fl = ctx.createLinearGradient(0, GROUND, 0, H);
    fl.addColorStop(0, '#2a1f1d');
    fl.addColorStop(1, '#120c0a');
    ctx.fillStyle = fl;
    ctx.fillRect(0, GROUND, W, H - GROUND);

    // 地面反射：角色影子在地面的微弱倒影
    ctx.save();
    ctx.globalAlpha = 0.08;
    for (var ri = 0; ri < battle.f.length; ri++) {
      var rf = battle.f[ri];
      ctx.fillStyle = 'hsl(' + rf.def.hue + ',60%,50%)';
      ctx.beginPath();
      ctx.ellipse(rf.x, GROUND + 20, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 台边线
    ctx.strokeStyle = 'rgba(255,255,255,.08)';
    ctx.lineWidth = 1;
    for (var gx = -400; gx <= W + 400; gx += 90) {
      ctx.beginPath();
      ctx.moveTo(W / 2 + (gx - W / 2) * 0.25, GROUND);
      ctx.lineTo(gx, H);
      ctx.stroke();
    }
    for (var gy = GROUND + 22; gy < H; gy += 26) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }

    // 场地边界光（弱）
    ctx.fillStyle = 'rgba(255,230,140,.12)';
    ctx.fillRect(108, GROUND - 4, 4, 26);
    ctx.fillRect(1168, GROUND - 4, 4, 26);
  }

  function moveExt(m) {
    var ext = 0;
    var tt = m.t;
    if (tt >= m.startup) ext = Math.min(1, (tt - m.startup) / Math.max(0.03, m.active));
    else ext = (tt / Math.max(0.03, m.startup)) * 0.35;
    if (tt >= m.startup + m.active) ext = Math.max(0, 1 - (tt - m.startup - m.active) / Math.max(0.05, m.recovery));
    return ext;
  }

  function poseOf(f) {
    var crouch = f.crouch || f.state === 'crouch';
    var crouchY = crouch ? 36 : 0;
    var p = {
      crouch: crouch, crouchY: crouchY,
      hip: { x: 0, y: -66 + crouchY },
      shoulder: { x: 0, y: -112 + crouchY },
      head: { x: 2, y: -136 + crouchY },
      lean: 0,
      frontArm: { elbow: { x: 14, y: -96 + crouchY }, hand: { x: 22, y: -116 + crouchY } },
      backArm: { elbow: { x: -14, y: -96 + crouchY }, hand: { x: -6, y: -120 + crouchY } },
      frontLeg: { knee: { x: 16, y: -34 }, foot: { x: 20, y: 0 } },
      backLeg: { knee: { x: -16, y: -34 }, foot: { x: -22, y: 0 } },
      rot: 0
    };
    var t = f.animT;
    if (f.state === 'idle' || f.state === 'block') {
      // 呼吸：肩膀轻微起伏
      var bob = Math.sin(t * 3.4) * 2.2;
      var breathe = Math.sin(t * 1.8) * 1.5;
      p.hip.y += bob; p.shoulder.y += bob + breathe; p.head.y += bob;
      // 手臂自然摆动
      p.frontArm.hand.y = -116 + Math.sin(t * 3.4) * 1.5;
      p.backArm.hand.y = -120 + Math.sin(t * 3.4 + 1) * 1.5;
    }
    if (f.state === 'walk') {
      // 走路：手臂与腿反向摆动，更自然
      var sw = Math.sin(f.walkT * 12) * 16;
      var sw2 = Math.sin(f.walkT * 12 + Math.PI) * 12;
      p.frontLeg.knee.x = 16 + sw * 0.4; p.frontLeg.foot.x = 20 + sw;
      p.backLeg.knee.x = -16 - sw * 0.4; p.backLeg.foot.x = -22 - sw;
      p.frontArm.hand.x = 22 - sw * 0.5;
      p.backArm.hand.x = -6 - sw2 * 0.5;
      p.hip.y += Math.abs(Math.cos(f.walkT * 12)) * 2;
      p.lean = 0.05;
    }
    if (f.state === 'jump') {
      // 跳跃：双腿收起，手臂张开
      p.frontLeg.knee.y = -52; p.frontLeg.foot.y = -40; p.frontLeg.foot.x = 18;
      p.backLeg.knee.y = -56; p.backLeg.foot.y = -44; p.backLeg.foot.x = -14;
      p.frontArm.hand.y = -132; p.frontArm.hand.x = 24;
      p.backArm.hand.y = -134; p.backArm.hand.x = -10;
      p.lean = f.vy < 0 ? 0.1 : -0.05;
    }
    if (f.state === 'hit') {
      // 受击：后仰 + 手臂张开
      p.lean = -0.14;
      p.head.x = -12;
      p.frontArm.hand.x = 8; p.frontArm.hand.y = -140;
      p.backArm.hand.x = -24; p.backArm.hand.y = -150;
    }
    if (f.state === 'parry') {
      // 招架：双手交叉
      p.frontArm = { elbow: { x: 14, y: -102 }, hand: { x: 30, y: -112 } };
      p.backArm = { elbow: { x: 6, y: -96 }, hand: { x: 24, y: -118 } };
      p.lean = 0.06;
    }
    if (f.state === 'dive') {
      // 王从天降：先抱膝升空张臂，接近落点时并腿下压
      var dt2 = f.diveT || 0;
      var press = Math.min(1, Math.max(0, (dt2 - 1.5) / 0.6));
      p.frontArm = { elbow: { x: 18, y: -148 + 30 * press }, hand: { x: 26 + 10 * Math.sin(dt2 * 9) * (1 - press), y: -186 + 74 * press } };
      p.backArm = { elbow: { x: -18, y: -148 + 30 * press }, hand: { x: -24 - 10 * Math.sin(dt2 * 9) * (1 - press), y: -188 + 74 * press } };
      p.frontLeg = { knee: { x: 22 - 8 * press, y: -74 + 40 * press }, foot: { x: 26 - 14 * press, y: -54 + 54 * press } };
      p.backLeg = { knee: { x: -16 + 8 * press, y: -76 + 42 * press }, foot: { x: -22 + 14 * press, y: -56 + 56 * press } };
      p.lean = 0.06 + 0.1 * press;
      p.hip.y -= 6 * (1 - press);
    }
    if (f.state === 'super') {
      // 每个角色独特超必杀姿势
      var anim = (window.SUPER_ANIM && window.SUPER_ANIM[f.def.id]) || 'hadouken';
      var st = f.animT;
      if (anim === 'hadouken') {
        // 气功波：双手蓄力到腰间
        p.crouch = true; p.crouchY = 10;
        p.hip.y = -56; p.shoulder.y = -102; p.head.y = -126;
        p.frontArm = { elbow: { x: -28, y: -70 }, hand: { x: -34, y: -62 } };
        p.backArm = { elbow: { x: -22, y: -74 }, hand: { x: -30, y: -66 } };
      } else if (anim === 'shoryuken') {
        // 升龙：右拳上举
        p.crouch = false;
        p.hip.y = -70 + Math.sin(st * 8) * 6; p.shoulder.y = -120; p.head.y = -146;
        p.frontArm = { elbow: { x: 10, y: -160 }, hand: { x: 14, y: -200 } };
        p.backArm = { elbow: { x: -24, y: -96 }, hand: { x: -30, y: -80 } };
        p.lean = -0.15;
      } else if (anim === 'tatsumaki') {
        // 旋风腿：倒立旋转
        p.rot = Math.sin(st * 12) * 0.4;
        p.crouch = false;
        p.frontLeg.knee = { x: 30, y: -80 }; p.frontLeg.foot = { x: 40, y: -100 };
        p.backLeg.knee = { x: -20, y: -60 }; p.backLeg.foot = { x: -30, y: -80 };
        p.frontArm.hand = { x: -20, y: -80 }; p.backArm.hand = { x: -24, y: -90 };
      } else if (anim === 'sonic') {
        // 音速：蓄力姿势
        p.crouch = true; p.crouchY = 20;
        p.hip.y = -50; p.shoulder.y = -96; p.head.y = -120;
        p.frontArm = { elbow: { x: 30, y: -88 }, hand: { x: 50, y: -92 } };
        p.backArm = { elbow: { x: -28, y: -84 }, hand: { x: -40, y: -88 } };
      } else if (anim === 'bison') {
        // 维加：精神力冲刺
        p.crouch = false;
        p.lean = 0.4; p.hip.y = -64; p.shoulder.y = -108; p.head.y = -130;
        p.frontArm = { elbow: { x: 36, y: -100 }, hand: { x: 60, y: -104 } };
        p.backArm = { elbow: { x: -30, y: -96 }, hand: { x: -50, y: -100 } };
      } else if (anim === 'zangief') {
        // 桑吉尔夫：深蹲蓄力
        p.crouch = true; p.crouchY = 30;
        p.hip.y = -40; p.shoulder.y = -86; p.head.y = -110;
        p.frontArm = { elbow: { x: 30, y: -70 }, hand: { x: 40, y: -60 } };
        p.backArm = { elbow: { x: -30, y: -70 }, hand: { x: -40, y: -60 } };
      } else if (anim === 'dhalsim') {
        // 达尔锡：双手前伸
        p.crouch = false;
        p.hip.y = -70; p.shoulder.y = -110; p.head.y = -134;
        p.frontArm = { elbow: { x: 60, y: -108 }, hand: { x: 90, y: -112 } };
        p.backArm = { elbow: { x: 50, y: -104 }, hand: { x: 80, y: -108 } };
      } else if (anim === 'blanka') {
        // 布兰卡：团身
        p.crouch = true; p.crouchY = 26;
        p.rot = Math.sin(st * 10) * 0.3;
        p.frontLeg.knee = { x: 20, y: -40 }; p.frontLeg.foot = { x: 10, y: -20 };
        p.backLeg.knee = { x: -20, y: -40 }; p.backLeg.foot = { x: -10, y: -20 };
      } else if (anim === 'honda') {
        // 本田：双手前推
        p.crouch = true; p.crouchY = 16;
        p.frontArm = { elbow: { x: 40, y: -96 }, hand: { x: 60, y: -100 } };
        p.backArm = { elbow: { x: 34, y: -92 }, hand: { x: 54, y: -96 } };
      } else if (anim === 'cammy') {
        // 嘉米：螺旋箭
        p.crouch = false;
        p.frontLeg.knee = { x: 30, y: -100 }; p.frontLeg.foot = { x: 40, y: -130 };
        p.lean = -0.2;
      } else if (anim === 'vega') {
        // 巴洛克：爪击
        p.crouch = false;
        p.frontArm = { elbow: { x: 20, y: -100 }, hand: { x: 40, y: -120 } };
        p.lean = 0.2;
      } else if (anim === 'balrog') {
        // 拜森：连续拳
        p.crouch = false;
        p.frontArm = { elbow: { x: 30, y: -110 }, hand: { x: 50, y: -115 } };
        p.backArm = { elbow: { x: -20, y: -108 }, hand: { x: -10, y: -112 } };
      } else if (anim === 'sagat') {
        // 沙加特：虎膝
        p.crouch = false;
        p.frontLeg.knee = { x: 30, y: -70 }; p.frontLeg.foot = { x: 20, y: -100 };
        p.lean = 0.1;
      } else if (anim === 'akuma') {
        // 豪鬼：灭波动
        p.crouch = true; p.crouchY = 20;
        p.frontArm = { elbow: { x: -30, y: -80 }, hand: { x: -40, y: -70 } };
        p.backArm = { elbow: { x: -24, y: -84 }, hand: { x: -34, y: -74 } };
      } else if (anim === 'dan') {
        // 丹：夸张姿
        p.crouch = false;
        p.lean = 0.3;
        p.frontArm = { elbow: { x: 40, y: -120 }, hand: { x: 60, y: -130 } };
      } else if (anim === 'rose') {
        // 萝丝：灵魂球
        p.crouch = false;
        p.frontArm = { elbow: { x: 30, y: -110 }, hand: { x: 50, y: -120 } };
      } else if (anim === 'karin') {
        // 卡琳：千金拳
        p.crouch = false;
        p.frontArm = { elbow: { x: 24, y: -106 }, hand: { x: 44, y: -110 } };
      } else if (anim === 'mika') {
        // 美华：炸弹摔
        p.crouch = true; p.crouchY = 22;
        p.frontArm = { elbow: { x: 30, y: -80 }, hand: { x: 40, y: -60 } };
      } else if (anim === 'juri') {
        // 朱莉：风水刃
        p.crouch = false;
        p.frontLeg.knee = { x: 26, y: -80 }; p.frontLeg.foot = { x: 36, y: -100 };
      } else if (anim === 'seth') {
        // 赛斯：丹田
        p.crouch = true; p.crouchY = 18;
        p.frontArm = { elbow: { x: 0, y: -80 }, hand: { x: 0, y: -70 } };
      } else if (anim === 'abel') {
        // 阿贝尔：冲锋
        p.crouch = false;
        p.lean = 0.4;
        p.frontArm = { elbow: { x: 40, y: -100 }, hand: { x: 60, y: -105 } };
      } else if (anim === 'viper') {
        // 毒蛇：炸药
        p.crouch = false;
        p.frontArm = { elbow: { x: 20, y: -110 }, hand: { x: 30, y: -130 } };
      } else if (anim === 'rufus') {
        // 鲁弗斯：飞扑
        p.crouch = false;
        p.lean = 0.3;
        p.frontLeg.foot = { x: 30, y: -40 };
      } else if (anim === 'fuerte') {
        // 福尔特：飞踢
        p.crouch = false;
        p.frontLeg.knee = { x: 30, y: -60 }; p.frontLeg.foot = { x: 50, y: -80 };
      } else if (anim === 'cody') {
        // 科迪：刀刺
        p.crouch = false;
        p.frontArm = { elbow: { x: 26, y: -104 }, hand: { x: 50, y: -108 } };
      } else if (anim === 'ibuki') {
        // 伊吹：手里剑
        p.crouch = false;
        p.frontArm = { elbow: { x: 24, y: -120 }, hand: { x: 34, y: -140 } };
      } else if (anim === 'makoto') {
        // 真琴：强化突
        p.crouch = false;
        p.frontArm = { elbow: { x: 28, y: -106 }, hand: { x: 48, y: -110 } };
      } else if (anim === 'deejay') {
        // 迪杰：旋转踢
        p.rot = Math.sin(st * 8) * 0.3;
        p.frontLeg.knee = { x: 26, y: -70 }; p.frontLeg.foot = { x: 36, y: -90 };
      } else if (anim === 'hawk') {
        // 霍克：战斧摔
        p.crouch = true; p.crouchY = 28;
        p.frontArm = { elbow: { x: 30, y: -70 }, hand: { x: 40, y: -50 } };
      } else if (anim === 'adon') {
        // 阿顿：泰拳膝
        p.crouch = false;
        p.frontLeg.knee = { x: 26, y: -60 }; p.frontLeg.foot = { x: 16, y: -90 };
      } else if (anim === 'urien') {
        // 尤里安：电球
        p.crouch = false;
        p.frontArm = { elbow: { x: 30, y: -110 }, hand: { x: 50, y: -115 } };
      } else if (anim === 'elena') {
        // 伊莲娜：旋风踢
        p.rot = Math.sin(st * 9) * 0.35;
        p.frontLeg.knee = { x: 28, y: -70 }; p.frontLeg.foot = { x: 38, y: -90 };
      } else if (anim === 'luke') {
        // 卢克：冲击弹
        p.crouch = false;
        p.frontArm = { elbow: { x: 26, y: -108 }, hand: { x: 46, y: -112 } };
      } else if (anim === 'jamie') {
        // 杰米：醉龙
        p.crouch = true; p.crouchY = 14;
        p.rot = Math.sin(st * 6) * 0.2;
        p.frontArm = { elbow: { x: 20, y: -100 }, hand: { x: 40, y: -110 } };
      } else if (anim === 'king') {
        // 豪轲栋：霸王临世，一手上举握拳、一手前指
        p.crouch = false;
        p.lean = -0.12;
        p.frontArm = { elbow: { x: 30, y: -128 }, hand: { x: 34, y: -196 } };
        p.backArm = { elbow: { x: -26, y: -102 }, hand: { x: -58, y: -96 } };
        p.head.y -= 6;
        p.rot = Math.sin(st * 4) * 0.06;
      } else if (anim === 'stink') {
        // 余祥伪：臭气爆发，双手下压扇出臭浪
        p.crouch = true; p.crouchY = 10;
        p.rot = Math.sin(st * 7) * 0.12;
        p.frontArm = { elbow: { x: 34, y: -118 }, hand: { x: 56, y: -92 } };
        p.backArm = { elbow: { x: -28, y: -114 }, hand: { x: -10, y: -142 } };
        p.head.y -= 4;
      } else if (anim === 'bone') {
        // 正骨元：正骨发力，双手交错按压
        p.crouch = true; p.crouchY = 16;
        p.lean = 0.16;
        p.frontArm = { elbow: { x: 26, y: -108 }, hand: { x: 46, y: -128 } };
        p.backArm = { elbow: { x: -24, y: -102 }, hand: { x: -46, y: -84 } };
        p.frontLeg.knee = { x: 22, y: -56 }; p.frontLeg.foot = { x: 32, y: -64 };
      } else if (anim === 'rasengan') {
        // 鸣人：单手托螺旋丸前推，另一手在后支撑
        p.crouch = true; p.crouchY = 12;
        p.lean = 0.16;
        p.frontArm = { elbow: { x: 34, y: -108 }, hand: { x: 62, y: -112 } };
        p.backArm = { elbow: { x: 10, y: -100 }, hand: { x: 36, y: -116 } };
        p.frontLeg.knee = { x: 24, y: -46 }; p.frontLeg.foot = { x: 34, y: -52 };
        p.backLeg.knee = { x: -18, y: -36 }; p.backLeg.foot = { x: -30, y: 0 };
      } else if (anim === 'chidori') {
        // 佐助：侧身压低，一手后拉蓄雷，一手前指
        p.crouch = true; p.crouchY = 8;
        p.lean = 0.24;
        p.frontArm = { elbow: { x: 26, y: -98 }, hand: { x: -6, y: -88 } };
        p.backArm = { elbow: { x: -30, y: -104 }, hand: { x: 26, y: -138 } };
        p.head.y -= 3;
        p.frontLeg.knee = { x: 26, y: -44 }; p.frontLeg.foot = { x: 40, y: -44 };
        p.backLeg.knee = { x: -22, y: -34 }; p.backLeg.foot = { x: -38, y: 0 };
      } else if (anim === 'sakura') {
        // 小樱：高举右拳蓄力，左拳护胸
        p.crouch = false;
        p.frontArm = { elbow: { x: 22, y: -152 }, hand: { x: 20, y: -208 } };
        p.backArm = { elbow: { x: 8, y: -106 }, hand: { x: 30, y: -118 } };
        p.lean = -0.1;
        p.frontLeg.knee = { x: 22, y: -38 }; p.frontLeg.foot = { x: 30, y: 0 };
        p.backLeg.knee = { x: -20, y: -36 }; p.backLeg.foot = { x: -30, y: 0 };
      } else if (anim === 'raikiri') {
        // 卡卡西：一手雷切前刺，另一手扣住手腕
        p.crouch = true; p.crouchY = 10;
        p.lean = 0.2;
        p.frontArm = { elbow: { x: 34, y: -106 }, hand: { x: 74, y: -108 } };
        p.backArm = { elbow: { x: 6, y: -102 }, hand: { x: 30, y: -104 } };
        p.frontLeg.knee = { x: 26, y: -44 }; p.frontLeg.foot = { x: 38, y: -40 };
        p.backLeg.knee = { x: -20, y: -34 }; p.backLeg.foot = { x: -34, y: 0 };
      } else if (anim === 'sand') {
        // 我爱罗：双臂平举操控砂流，身体几乎不动
        p.crouch = false;
        p.lean = 0.04;
        p.frontArm = { elbow: { x: 30, y: -102 }, hand: { x: 62, y: -98 } };
        p.backArm = { elbow: { x: 26, y: -96 }, hand: { x: 58, y: -90 } };
        p.head.y -= 2;
        p.frontLeg.knee = { x: 18, y: -36 }; p.frontLeg.foot = { x: 24, y: 0 };
        p.backLeg.knee = { x: -18, y: -36 }; p.backLeg.foot = { x: -24, y: 0 };
      } else if (anim === 'gentle') {
        // 雏田：柔拳架势，双掌一前一后推出
        p.crouch = true; p.crouchY = 14;
        p.lean = 0.1;
        p.frontArm = { elbow: { x: 26, y: -112 }, hand: { x: 52, y: -118 } };
        p.backArm = { elbow: { x: 10, y: -100 }, hand: { x: 34, y: -86 } };
        p.frontLeg.knee = { x: 22, y: -40 }; p.frontLeg.foot = { x: 30, y: 0 };
        p.backLeg.knee = { x: -18, y: -36 }; p.backLeg.foot = { x: -28, y: 0 };
      } else if (anim === 'kamui') {
        // 带土：一手前伸开启神威漩涡，另一手横在胸前
        p.crouch = true; p.crouchY = 8;
        p.lean = -0.06;
        p.frontArm = { elbow: { x: 40, y: -120 }, hand: { x: 78, y: -126 } };
        p.backArm = { elbow: { x: -16, y: -104 }, hand: { x: 18, y: -96 } };
        p.frontLeg.knee = { x: 24, y: -42 }; p.frontLeg.foot = { x: 36, y: -40 };
        p.backLeg.knee = { x: -20, y: -34 }; p.backLeg.foot = { x: -32, y: 0 };
      } else {
        // 默认
        p.crouch = true; p.crouchY = 18;
        p.hip.y = -48; p.shoulder.y = -94; p.head.y = -118;
        p.frontArm = { elbow: { x: 22, y: -78 }, hand: { x: 36, y: -60 } };
        p.backArm = { elbow: { x: -20, y: -80 }, hand: { x: -34, y: -64 } };
      }
    }
    // 投篮场：持球 / 举球瞄准 / 出手 / 庆祝
    if (f.shootPose) {
      if (f.shootPose === 'hold') {
        p.crouch = true; p.crouchY = 6;
        p.hip.y = -60; p.shoulder.y = -108; p.head.y = -132;
        p.frontArm = { elbow: { x: 20, y: -92 }, hand: { x: 30, y: -102 } };
        p.backArm = { elbow: { x: 2, y: -90 }, hand: { x: 12, y: -104 } };
        p.frontLeg.knee = { x: 18, y: -34 }; p.frontLeg.foot = { x: 22, y: 0 };
        p.backLeg.knee = { x: -18, y: -34 }; p.backLeg.foot = { x: -24, y: 0 };
      } else if (f.shootPose === 'aim') {
        p.crouch = true; p.crouchY = 12;
        p.hip.y = -54; p.shoulder.y = -102; p.head.y = -126;
        p.frontArm = { elbow: { x: 18, y: -128 }, hand: { x: 24, y: -158 } };
        p.backArm = { elbow: { x: 0, y: -126 }, hand: { x: 6, y: -160 } };
        p.frontLeg.knee = { x: 20, y: -32 }; p.frontLeg.foot = { x: 24, y: 0 };
        p.backLeg.knee = { x: -18, y: -32 }; p.backLeg.foot = { x: -24, y: 0 };
      } else if (f.shootPose === 'release') {
        p.crouch = false;
        p.hip.y = -68; p.shoulder.y = -116; p.head.y = -140;
        p.frontArm = { elbow: { x: 22, y: -138 }, hand: { x: 30, y: -182 } };
        p.backArm = { elbow: { x: 2, y: -134 }, hand: { x: 6, y: -176 } };
        p.lean = 0.05;
        p.frontLeg.knee = { x: 16, y: -36 }; p.frontLeg.foot = { x: 20, y: 0 };
        p.backLeg.knee = { x: -16, y: -36 }; p.backLeg.foot = { x: -22, y: 0 };
        p.head.y -= 3;
      } else if (f.shootPose === 'celebrate') {
        p.crouch = false;
        p.hip.y = -66 + Math.sin(f.animT * 6) * 3;
        p.shoulder.y = -114; p.head.y = -138;
        p.frontArm = { elbow: { x: 24, y: -150 }, hand: { x: 26, y: -196 } };
        p.backArm = { elbow: { x: -22, y: -148 }, hand: { x: -24, y: -192 } };
        p.lean = -0.08;
      }
    }
    if (f.state === 'attack' && f.move) {
      var m = f.move;
      var ext = moveExt(m);
      var anim = m.anim || 'punch';
      var nm = m.name || '';
      var wind = Math.min(1, m.t / Math.max(0.05, m.startup || 0.05));
      var after = Math.max(0, Math.min(1, (m.t - (m.startup || 0)) / 0.16));

      if (nm === '吐口水' || nm === '剧毒口水') {
        // 吐口水：先仰头鼓腮蓄力，再猛地把头前送喷出，上身随之后仰，双手一撑
        p.head.x = 2 - 9 * wind + 15 * after;
        p.head.y = -136 - 5 * wind + 3 * after;
        p.lean = -0.11 * wind + 0.15 * after;
        p.hip.y -= 3 * wind;
        p.frontArm = { elbow: { x: 12 + 6 * wind, y: -104 }, hand: { x: 20 + 10 * wind, y: -128 + 8 * wind } };
        p.backArm = { elbow: { x: -16, y: -98 }, hand: { x: -24 - 6 * after, y: -104 } };
        p.mouthOpen = wind > 0.35;
      } else if (nm === '垫脚') {
        // 垫脚：抬膝把脚提到对手脚背上方，再重重踩下去；手臂张开保持平衡
        var lift = wind;
        var stomp = after;
        p.frontLeg.knee = { x: 24 + 12 * lift, y: -44 - 26 * lift + 12 * stomp };
        p.frontLeg.foot = { x: 28 + 6 * lift + 30 * stomp, y: -6 - 40 * lift + 12 * stomp };
        p.backLeg.knee = { x: -14, y: -32 - 3 * lift };
        p.backLeg.foot = { x: -22, y: 0 };
        p.hip.y -= 5 * lift + 3 * stomp;
        p.lean = 0.09 * lift + 0.07 * stomp;
        p.frontArm = { elbow: { x: 20, y: -104 - 8 * lift }, hand: { x: 32 + 8 * lift, y: -124 - 10 * lift } };
        p.backArm = { elbow: { x: -20, y: -102 }, hand: { x: -34 - 8 * lift, y: -110 } };
      } else if (nm === '抽射' || nm === '任意球') {
        // 抽射 / 任意球：大幅后摆腿再向前抽出，上身反向平衡
        var back = wind;
        var swing = after;
        p.frontLeg.knee = { x: 12 - 26 * back + 34 * swing, y: -48 - 8 * back };
        p.frontLeg.foot = { x: 18 - 54 * back + 78 * swing, y: -8 + 20 * back - 46 * swing };
        p.backLeg.knee = { x: -14 + 6 * back, y: -32 };
        p.backLeg.foot = { x: -20, y: 0 };
        p.lean = -0.16 * back + 0.2 * swing;
        p.frontArm = { elbow: { x: 16, y: -108 }, hand: { x: 4 - 26 * back + 18 * swing, y: -132 + 18 * back } };
        p.backArm = { elbow: { x: -18, y: -104 }, hand: { x: -30 - 14 * back, y: -118 } };
      } else if (nm === '肘击') {
        // 肘击：转体带肘，另一手护住面门
        p.frontArm = { elbow: { x: 22 + 44 * ext, y: -106 - 8 * ext }, hand: { x: 8 + 12 * ext, y: -96 } };
        p.backArm = { elbow: { x: -14, y: -104 }, hand: { x: 4, y: -124 } };
        p.lean = 0.14 * ext;
        p.hip.y -= 3 * ext;
        p.head.x = 2 + 5 * ext;
      } else if (nm === '向前肘击') {
        // 前冲肘击：压低重心整体前压，肘尖向前顶出再随惯性送肩
        p.frontArm = { elbow: { x: 26 + 54 * ext, y: -112 - 4 * ext }, hand: { x: 10 + 16 * ext, y: -98 } };
        p.backArm = { elbow: { x: -12, y: -100 }, hand: { x: 6, y: -122 } };
        p.lean = 0.2 * ext;
        p.hip.y -= 4 * ext;
        p.hip.x -= 6 * ext;
        p.frontLeg.knee = { x: 20 + 8 * ext, y: -34 };
        p.frontLeg.foot = { x: 22 + 20 * ext, y: 0 };
        p.backLeg.knee = { x: -18 - 4 * ext, y: -32 };
        p.backLeg.foot = { x: -26 - 10 * ext, y: 0 };
        p.head.x = 2 + 8 * ext;
      } else if (nm === '长舌抽击') {
        // 长舌抽击：头前探，手臂当作舌头甩出
        p.head.x = 2 + 9 * ext;
        p.head.y = -136 + 2 * ext;
        p.frontArm = { elbow: { x: 26 + 30 * ext, y: -118 }, hand: { x: 42 + 74 * ext, y: -112 + 10 * ext } };
        p.backArm = { elbow: { x: -16, y: -100 }, hand: { x: -28, y: -112 } };
        p.lean = 0.12 * ext;
      } else if (nm === '大胃吞噬') {
        // 大胃吞噬：张口前扑，双臂环抱
        p.mouthOpen = ext > 0.3;
        p.lean = 0.17 * ext;
        p.head.x = 2 + 7 * ext;
        p.frontArm = { elbow: { x: 22 + 14 * ext, y: -108 }, hand: { x: 44 + 30 * ext, y: -104 - 6 * ext } };
        p.backArm = { elbow: { x: -20 - 10 * ext, y: -106 }, hand: { x: -34 - 26 * ext, y: -96 } };
        p.hip.y -= 4 * ext;
      } else if (anim === 'punch' || anim === 'heavy' || anim === 'impact' || anim === 'grab') {
        p.frontArm.elbow = { x: 18 + 24 * ext, y: -104 };
        p.frontArm.hand = { x: 26 + 58 * ext, y: -108 - (anim === 'impact' ? 6 : 0) };
        p.lean = 0.1 * ext;
        // 真实感：重心前压、前脚踏出、后脚蹬地、头部跟随出拳
        p.hip.x -= 4 * ext;
        p.frontLeg.knee = { x: 18 + 10 * ext, y: -34 };
        p.frontLeg.foot = { x: 20 + 22 * ext, y: 0 };
        p.backLeg.knee = { x: -16 - 4 * ext, y: -32 + 2 * ext };
        p.backLeg.foot = { x: -22 - 10 * ext, y: 0 };
        p.head.x = 2 + 4 * ext;
        if (anim === 'heavy' || anim === 'impact') {
          p.backArm.elbow = { x: -18, y: -100 };
          p.backArm.hand = { x: 2 + 30 * ext, y: -104 };
          p.hip.y -= 3 * ext;
        }
        if (anim === 'grab') {
          p.backArm.elbow = { x: -6, y: -100 };
          p.backArm.hand = { x: 20 + 44 * ext, y: -116 };
        }
      } else if (anim === 'kick' || anim === 'multi') {
        p.frontLeg.knee = { x: 26 + 16 * ext, y: -52 };
        p.frontLeg.foot = { x: 34 + 62 * ext, y: -62 - 6 * ext };
        p.backLeg.knee = { x: -12, y: -34 };
        p.backLeg.foot = { x: -16, y: 0 };
        p.lean = -0.06 * ext;
        // 真实感：支撑腿微屈、双臂反向摆、身体后仰借力
        p.backLeg.knee = { x: -12, y: -34 + 3 * ext };
        p.hip.y -= 2 * ext;
        p.frontArm.hand = { x: 22 - 24 * ext, y: -116 + 8 * ext };
        p.backArm.hand = { x: -6 - 18 * ext, y: -120 + 6 * ext };
        p.head.x = 2 - 3 * ext;
      } else if (anim === 'rush') {
        // 突进：压低下盘、双臂后收，速度感
        p.lean = 0.3;
        p.hip.y -= 4;
        p.frontLeg.knee = { x: 24, y: -38 }; p.frontLeg.foot = { x: 34, y: 0 };
        p.backLeg.knee = { x: -20, y: -36 }; p.backLeg.foot = { x: -34, y: 0 };
        p.frontArm = { elbow: { x: -8, y: -110 }, hand: { x: -18, y: -128 } };
        p.backArm = { elbow: { x: -24, y: -106 }, hand: { x: -34, y: -124 } };
      } else if (anim === 'uppercut') {
        p.frontArm.elbow = { x: 20, y: -126 };
        p.frontArm.hand = { x: 16, y: -190 - 24 * ext };
        p.lean = 0.1;
        p.hip.y -= 8 * ext;
      } else if (anim === 'cast') {
        p.frontArm.elbow = { x: 22, y: -104 };
        p.frontArm.hand = { x: 44 + 20 * ext, y: -104 };
        p.backArm.elbow = { x: 16, y: -98 };
        p.backArm.hand = { x: 36, y: -100 };
        p.lean = 0.08;
      } else if (anim === 'buff') {
        p.frontArm.elbow = { x: 18, y: -130 };
        p.frontArm.hand = { x: 20, y: -168 };
        p.backArm.elbow = { x: -18, y: -130 };
        p.backArm.hand = { x: -20, y: -168 };
        p.head.y -= 2;
      } else if (anim === 'dash') {
        p.lean = 0.28;
        p.frontLeg.foot.x = 30; p.backLeg.foot.x = -34;
      }
    }
    if (f.state === 'ko') {
      p.rot = -1.35 * Math.min(1, f.koT || 0.6);
    }
    return p;
  }

  function drawFighter(ctx, f, battle) {
    // 影子
    var airH = Math.max(0, GROUND - f.y);
    var shAlpha = 0.5 * (1 - airH / 400);
    if (shAlpha > 0.03) {
      ctx.fillStyle = 'rgba(0,0,0,' + shAlpha + ')';
      ctx.beginPath();
      ctx.ellipse(f.x, GROUND + 4, 42 - airH * 0.04, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    var hue = f.def.hue;
    var king = f.def.id === 'haokedong';
    var jamie = f.def.id === 'jamie';
    var ninja = NINJA_LOOK[f.def.id] || null;
    var burst = f.burstT > 0;
    var suit = king ? '#f2c53d' : 'hsl(' + hue + ',55%,42%)';
    var suitDark = king ? '#6b3fa8' : 'hsl(' + hue + '45%,28%)';
    var skin = king ? '#f6d3b2' : '#e6b489';
    if (king && burst) { suit = '#fff6d2'; suitDark = '#e0a92a'; }
    if (jamie && burst) { suit = '#2fd6a8'; suitDark = '#0d6353'; }
    if (f.def.id === 'zouyuetian' && burst) { suit = '#4ecf6a'; suitDark = '#1d6b3a'; skin = '#c8eea0'; }
    var p = poseOf(f);

    ctx.save();
    ctx.translate(f.x, f.y);

    // 状态：灼烧（写实暗红线）
    if (f.burned > 0) {
      ctx.strokeStyle = 'rgba(200,60,40,' + (0.35 + Math.sin(battle.t * 18) * 0.15) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, -80, 52, 96, 0, 0, Math.PI * 2); ctx.stroke();
    }

    // 能量满时气场：动态光晕
    if (f.meter >= 100 || f.state === 'super') {
      var aura = ctx.createRadialGradient(0, -90, 10, 0, -90, 92);
      aura.addColorStop(0, 'hsla(' + hue + ',100%,65%,.0)');
      aura.addColorStop(0.55, 'hsla(' + hue + ',100%,65%,.22)');
      aura.addColorStop(1, 'hsla(' + hue + ',100%,65%,0)');
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.ellipse(0, -86, 78 + Math.sin(battle.t * 8) * 5, 108, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 大招受击保护：金身光晕
    if (f.golden > 0) {
      var ga = 0.4 + Math.sin(battle.t * 12) * 0.12;
      var gg = ctx.createRadialGradient(0, -92, 8, 0, -92, 86);
      gg.addColorStop(0, 'rgba(255,224,120,' + ga + ')');
      gg.addColorStop(0.6, 'rgba(255,196,70,' + (ga * 0.35) + ')');
      gg.addColorStop(1, 'rgba(255,180,40,0)');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.ellipse(0, -92, 70 + Math.sin(battle.t * 9) * 4, 102, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,120,' + (0.5 + Math.sin(battle.t * 10) * 0.2) + ')';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(0, -84, 44, 92, 0, 0, Math.PI * 2); ctx.stroke();
    }

    if (f.thrown > 0) {
      var spin = (1.15 - f.thrown) * 9;
      ctx.translate(0, -84);
      ctx.rotate(spin);
      ctx.translate(0, 84);
    }
    ctx.scale(f.facing, 1);
    if (p.rot) ctx.rotate(p.rot);
    if (f.state === 'ko') ctx.translate(0, 26);
    if (p.lean) ctx.rotate(p.lean * 0.35);

    // 豪轲栋皮肤：霸王金甲 + 紫金披风 + 光环
    if (king) {
      var wave = Math.sin(battle.t * 5) * 8;
      // 脚下金色光轮
      var kg = ctx.createRadialGradient(0, -6, 6, 0, -6, 74);
      kg.addColorStop(0, 'rgba(255,214,90,.55)');
      kg.addColorStop(0.6, 'rgba(255,190,60,.16)');
      kg.addColorStop(1, 'rgba(255,170,40,0)');
      ctx.fillStyle = kg;
      ctx.beginPath(); ctx.ellipse(0, -4, 70, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,224,120,' + (0.35 + Math.sin(battle.t * 6) * 0.12) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, -4, 58 + Math.sin(battle.t * 4) * 4, 15, 0, 0, Math.PI * 2); ctx.stroke();
      // 披风（紫金，随风摆动）
      ctx.fillStyle = '#4a1f7a';
      ctx.beginPath();
      ctx.moveTo(-16, p.shoulder.y - 4);
      ctx.quadraticCurveTo(-52 - wave, p.hip.y + 6, -66 - wave * 1.6, p.hip.y + 62);
      ctx.quadraticCurveTo(-30, p.hip.y + 40, -4, p.hip.y + 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255,205,80,.35)';
      ctx.beginPath();
      ctx.moveTo(-16, p.shoulder.y - 4);
      ctx.quadraticCurveTo(-44 - wave * 0.7, p.hip.y + 2, -58 - wave, p.hip.y + 34);
      ctx.quadraticCurveTo(-34, p.hip.y + 22, -8, p.hip.y + 8);
      ctx.closePath();
      ctx.fill();
      // 背后金色气焰
      ctx.globalCompositeOperation = 'lighter';
      for (var kf = 0; kf < 5; kf++) {
        var fa = battle.t * 3 + kf * 1.1;
        var fx2 = Math.sin(fa) * 26;
        var fh = 40 + Math.sin(fa * 1.7) * 18;
        ctx.fillStyle = 'rgba(255,205,70,' + (0.12 + Math.sin(fa) * 0.05) + ')';
        ctx.beginPath();
        ctx.moveTo(fx2 - 9, -62);
        ctx.quadraticCurveTo(fx2, -62 - fh, fx2 + 9, -62);
        ctx.closePath(); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    // 爆发形态：背后光环
    if (burst) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (king) {
        for (var wg = -1; wg <= 1; wg += 2) {
          ctx.fillStyle = 'rgba(255,232,150,.22)';
          ctx.beginPath();
          ctx.moveTo(wg * 8, -108);
          ctx.quadraticCurveTo(wg * 96, -172 - Math.sin(battle.t * 6) * 10, wg * 120, -66);
          ctx.quadraticCurveTo(wg * 70, -88, wg * 8, -64);
          ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(255,244,190,.55)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        // 金色光环
        ctx.strokeStyle = 'rgba(255,236,160,.7)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(0, p.head.y - 30, 26, 7, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (jamie) {
        for (var dg = 0; dg < 3; dg++) {
          var dph = battle.t * 3 + dg * 2.1;
          ctx.strokeStyle = 'rgba(60,230,180,' + (0.42 - dg * 0.1).toFixed(2) + ')';
          ctx.lineWidth = 4 - dg;
          ctx.beginPath();
          ctx.ellipse(0, -96 + Math.sin(dph) * 10, 46 + dg * 12, 74 + dg * 10, Math.sin(dph) * 0.5, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (var jg = 0; jg < 4; jg++) {
          var jph = battle.t * 4 + jg * 1.6;
          var jx = Math.sin(jph) * 30;
          ctx.fillStyle = 'rgba(80,240,190,' + (0.1 + Math.sin(jph) * 0.04).toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(jx - 8, -50);
          ctx.quadraticCurveTo(jx, -50 - (46 + Math.sin(jph * 1.7) * 16), jx + 8, -50);
          ctx.closePath(); ctx.fill();
        }
      }
      ctx.restore();
    }

    // 后腿
    limb(ctx, p.hip.x - 8, p.hip.y, p.backLeg.knee.x, p.backLeg.knee.y, 14, suitDark);
    limb(ctx, p.backLeg.knee.x, p.backLeg.knee.y, p.backLeg.foot.x, p.backLeg.foot.y, 12, suitDark);
    ctx.fillStyle = '#1a1a22';
    ctx.beginPath(); ctx.ellipse(p.backLeg.foot.x + 4, p.backLeg.foot.y - 3, 13, 6, 0, 0, Math.PI * 2); ctx.fill();

    // 后臂
    limb(ctx, p.shoulder.x - 10, p.shoulder.y + 6, p.backArm.elbow.x, p.backArm.elbow.y, 11, suitDark);
    limb(ctx, p.backArm.elbow.x, p.backArm.elbow.y, p.backArm.hand.x, p.backArm.hand.y, 10, skin);
    ctx.fillStyle = '#f3c9a0';
    ctx.beginPath(); ctx.arc(p.backArm.hand.x, p.backArm.hand.y, 7, 0, Math.PI * 2); ctx.fill();

    // 躯干
    ctx.fillStyle = suit;
    rr(ctx, -19, p.shoulder.y - 2, 38, p.hip.y - p.shoulder.y + 12, 12);
    ctx.fill();
    // 衣领
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath();
    ctx.moveTo(-12, p.shoulder.y - 2);
    ctx.lineTo(0, p.shoulder.y + 20);
    ctx.lineTo(12, p.shoulder.y - 2);
    ctx.closePath(); ctx.fill();
    // 腰带
    ctx.fillStyle = '#111117';
    ctx.fillRect(-20, p.hip.y - 4, 40, 9);
    ctx.fillStyle = 'hsl(' + hue + ',50%,50%)';
    ctx.fillRect(-20, p.hip.y - 1, 40, 2);

    // 前腿
    limb(ctx, p.hip.x + 6, p.hip.y, p.frontLeg.knee.x, p.frontLeg.knee.y, 15, suit);
    limb(ctx, p.frontLeg.knee.x, p.frontLeg.knee.y, p.frontLeg.foot.x, p.frontLeg.foot.y, 13, suit);
    ctx.fillStyle = '#22222c';
    ctx.beginPath(); ctx.ellipse(p.frontLeg.foot.x + 4, p.frontLeg.foot.y - 3, 14, 6, 0, 0, Math.PI * 2); ctx.fill();

    // 头
    ctx.fillStyle = skin;
    ctx.beginPath(); ctx.arc(p.head.x, p.head.y, 17, 0, Math.PI * 2); ctx.fill();
    // 头发
    ctx.fillStyle = ninja ? ninja.hair : '#17131c';
    ctx.beginPath();
    ctx.arc(p.head.x, p.head.y - 4, 17, Math.PI * 1.02, Math.PI * 1.98);
    ctx.fill();
    // 头带（写实深色）
    ctx.strokeStyle = ninja ? ninja.band : 'hsl(' + hue + ',40%,40%)';
    ctx.lineWidth = ninja ? 5 : 4;
    ctx.beginPath();
    ctx.moveTo(p.head.x - 17, p.head.y - 3);
    ctx.lineTo(p.head.x + 17, p.head.y - 6);
    ctx.stroke();
    // 飘带
    ctx.strokeStyle = ninja ? ninja.band : 'hsl(' + hue + ',40%,40%)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p.head.x - 16, p.head.y - 4);
    ctx.quadraticCurveTo(p.head.x - 32, p.head.y + 2 + Math.sin(battle.t * 7) * 4, p.head.x - 40, p.head.y + 14);
    ctx.stroke();
    // 眼睛
    ctx.fillStyle = ninja && ninja.eye ? ninja.eye : '#0d0d12';
    ctx.fillRect(p.head.x + 7, p.head.y - 3, 4, 3);

    // 张嘴（吐口水 / 吞噬时）
    if (p.mouthOpen) {
      ctx.fillStyle = '#3a1518';
      ctx.beginPath(); ctx.ellipse(p.head.x + 11, p.head.y + 6, 6.5, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.7)';
      ctx.beginPath(); ctx.ellipse(p.head.x + 13, p.head.y + 4, 4, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    }

    // 火影角色特征：护额金属板 / 鸣人胡须 / 卡卡西面罩 / 我爱罗葫芦 / 白眼
    if (ninja) {
      ctx.fillStyle = '#b9c0cc';
      ctx.fillRect(p.head.x - 4, p.head.y - 8, 14, 6);
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.fillRect(p.head.x - 3, p.head.y - 7, 12, 1.5);
      ctx.strokeStyle = 'rgba(40,45,60,.75)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(p.head.x + 3, p.head.y - 5, 1.6, 0, Math.PI * 2);
      ctx.stroke();
      if (ninja.whisker) {
        ctx.strokeStyle = 'rgba(90,60,30,.55)';
        ctx.lineWidth = 1.2;
        for (var ww = 0; ww < 3; ww++) {
          ctx.beginPath();
          ctx.moveTo(p.head.x + 10, p.head.y + 2 + ww * 3);
          ctx.lineTo(p.head.x + 16, p.head.y + 1 + ww * 3);
          ctx.stroke();
        }
      }
      if (ninja.mask) {
        ctx.fillStyle = '#2c2f39';
        ctx.beginPath();
        ctx.ellipse(p.head.x + 2, p.head.y + 8, 13, 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (ninja.gourd) {
        ctx.fillStyle = '#8a5a34';
        ctx.beginPath();
        ctx.ellipse(-30, p.shoulder.y + 28, 17, 22, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#b8825a';
        ctx.beginPath();
        ctx.ellipse(-30, p.shoulder.y + 12, 11, 9, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
      if (ninja.byakugan) {
        ctx.fillStyle = 'rgba(220,225,255,.9)';
        ctx.fillRect(p.head.x + 6, p.head.y - 4, 7, 5);
        ctx.strokeStyle = 'rgba(150,140,200,.8)';
        ctx.lineWidth = 1;
        ctx.strokeRect(p.head.x + 6, p.head.y - 4, 7, 5);
      }
      if (ninja.obitoMask) {
        // 带土：橙色漩涡面具 + 单眼孔
        ctx.fillStyle = '#e2872f';
        ctx.beginPath();
        ctx.ellipse(p.head.x, p.head.y + 1, 16, 17, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(120,58,12,.9)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (var sa = 0; sa < Math.PI * 3.6; sa += 0.18) {
          var sr = 1.4 + sa * 1.45;
          var sx = p.head.x + Math.cos(sa) * sr;
          var sy = p.head.y + 2 + Math.sin(sa) * sr;
          if (sa === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.fillStyle = '#1c1720';
        ctx.beginPath(); ctx.ellipse(p.head.x + 7, p.head.y - 2, 4.2, 3.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d33a2c';
        ctx.beginPath(); ctx.ellipse(p.head.x + 7, p.head.y - 2, 2.2, 2.8, 0, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 豪轲栋皮肤：王冠 + 金色发光眼 + 肩甲
    if (king) {
      ctx.fillStyle = '#ffd54a';
      ctx.beginPath();
      ctx.moveTo(p.head.x - 15, p.head.y - 15);
      ctx.lineTo(p.head.x - 11, p.head.y - 32);
      ctx.lineTo(p.head.x - 4, p.head.y - 19);
      ctx.lineTo(p.head.x + 2, p.head.y - 34);
      ctx.lineTo(p.head.x + 8, p.head.y - 19);
      ctx.lineTo(p.head.x + 14, p.head.y - 30);
      ctx.lineTo(p.head.x + 15, p.head.y - 14);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ff4d6d';
      ctx.beginPath(); ctx.arc(p.head.x, p.head.y - 16, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,220,90,.95)';
      ctx.fillRect(p.head.x + 6, p.head.y - 4, 9, 4);
      ctx.fillStyle = '#ffcf45';
      ctx.beginPath(); ctx.ellipse(p.shoulder.x - 10, p.shoulder.y + 4, 13, 8, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(p.shoulder.x + 12, p.shoulder.y + 4, 13, 8, 0.3, 0, Math.PI * 2); ctx.fill();
    }

    // 杰米爆发形态：龙角 + 翠绿发光眼
    if (jamie && burst) {
      ctx.fillStyle = 'rgba(150,255,214,.95)';
      ctx.fillRect(p.head.x + 6, p.head.y - 4, 9, 4);
      ctx.strokeStyle = '#7cf0c8';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(p.head.x - 8, p.head.y - 14); ctx.lineTo(p.head.x - 17, p.head.y - 30); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p.head.x + 8, p.head.y - 14); ctx.lineTo(p.head.x + 17, p.head.y - 30); ctx.stroke();
    }

    // 吐口水：嘴边喷出的连续液滴（表现层，命中判定由 projectile 负责）
    if (f.state === 'attack' && f.move && (f.move.name === '吐口水' || f.move.name === '剧毒口水')) {
      var mt2 = f.move.t - (f.move.startup || 0);
      if (mt2 >= 0 && mt2 < 0.3) {
        var k2 = mt2 / 0.3;
        var poisonSpit = f.move.name === '剧毒口水';
        ctx.save();
        ctx.globalAlpha = 0.85 * (1 - k2);
        ctx.fillStyle = poisonSpit ? '#b8e860' : '#eaf5ec';
        for (var sd2 = 0; sd2 < 5; sd2++) {
          var sx2 = p.head.x + 14 + sd2 * (14 + 26 * k2);
          var sy2 = p.head.y + 4 - sd2 * 2.2 + Math.sin(battle.t * 20 + sd2) * 1.6;
          var sr2 = 4.6 - sd2 * 0.55;
          ctx.beginPath(); ctx.ellipse(sx2, sy2, sr2 * 1.5, sr2, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }

    // 揍月田第二形态：蟾蜍真身（大眼、大嘴、肚皮斑点）
    if (f.def.id === 'zouyuetian' && burst) {
      for (var te = -1; te <= 1; te += 2) {
        ctx.fillStyle = '#eaf8b8';
        ctx.beginPath(); ctx.arc(p.head.x + te * 10, p.head.y - 17, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1c2b16';
        ctx.beginPath(); ctx.arc(p.head.x + te * 10, p.head.y - 17, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = '#20401f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.head.x, p.head.y + 1, 13, 0.12 * Math.PI, 0.88 * Math.PI);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,190,.32)';
      for (var tb = 0; tb < 4; tb++) {
        ctx.beginPath();
        ctx.arc(-15 + tb * 10, -104 + (tb % 2) * 9, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 前臂
    limb(ctx, p.shoulder.x + 10, p.shoulder.y + 6, p.frontArm.elbow.x, p.frontArm.elbow.y, 12, suit);
    limb(ctx, p.frontArm.elbow.x, p.frontArm.elbow.y, p.frontArm.hand.x, p.frontArm.hand.y, 11, skin);
    ctx.fillStyle = '#f3c9a0';
    ctx.beginPath(); ctx.arc(p.frontArm.hand.x, p.frontArm.hand.y, 8, 0, Math.PI * 2); ctx.fill();

    // 拳套
    ctx.fillStyle = 'hsl(' + hue + ',45%,48%)';
    ctx.beginPath(); ctx.arc(p.frontArm.hand.x, p.frontArm.hand.y, 8, 0, Math.PI * 2); ctx.fill();

    ctx.restore();

    // 爆发形态剩余时间
    if (burst) {
      ctx.save();
      ctx.font = '900 14px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,236,150,.95)';
      ctx.fillText('爆发 ' + f.burstT.toFixed(1) + 's', 0, p.head.y - 36);
      ctx.restore();
    }
    if (f.state === 'block') {
      ctx.save();
      ctx.strokeStyle = 'rgba(220,220,220,.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(f.x + f.facing * 22, f.y - 96, 40, -1.1, 1.1);
      ctx.stroke();
      ctx.restore();
    }
    // 招架：白色一瞬
    if (f.parry > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, f.parry * 2);
      ctx.strokeStyle = 'rgba(255,230,140,.95)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(f.x + f.facing * 24, f.y - 96, 46, -1.1, 1.1);
      ctx.stroke();
      ctx.restore();
    }

    // 受击闪白（写实：皮肤潮红）
    if (f.hitFlash > 0.05) {
      ctx.save();
      ctx.globalAlpha = f.hitFlash * 0.22;
      ctx.fillStyle = '#ffb9a0';
      ctx.beginPath();
      ctx.ellipse(f.x, f.y - 80, 34, 84, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 护盾：淡蓝半透明（游戏性保留）
    if (f.shield > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(125,211,252,.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y - 82, 46, 88, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  /* ============================================================
     写实化攻击特效：仅挥空残影 + 轻微气流
     命中特效全部移到 hit() 内按需生成
     ============================================================ */
  // 王从天降：地面预落点提示
  function drawDiveMarkers(ctx, battle) {
    for (var i = 0; i < battle.f.length; i++) {
      var f = battle.f[i];
      if (f.state !== 'dive') continue;
      var x = f.diveAimX;
      var prog = Math.min(1, f.diveT / 2);
      var pulse = 0.6 + Math.sin(battle.t * 14) * 0.2;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      // 高空坠落光柱
      var lg = ctx.createLinearGradient(0, 0, 0, GROUND);
      lg.addColorStop(0, 'rgba(255,214,120,0)');
      lg.addColorStop(1, 'rgba(255,214,120,' + (0.18 + prog * 0.22).toFixed(2) + ')');
      ctx.fillStyle = lg;
      ctx.fillRect(x - 26, 0, 52, GROUND);
      // 预落点圆环
      for (var r = 0; r < 3; r++) {
        var rr = 145 * (1 - prog * 0.45) * (1 - r * 0.22);
        ctx.strokeStyle = 'rgba(255,200,90,' + (0.55 * pulse - r * 0.12).toFixed(2) + ')';
        ctx.lineWidth = 4 - r;
        ctx.beginPath();
        ctx.ellipse(x, GROUND - 2, rr, rr * 0.32, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // 十字准心
      ctx.strokeStyle = 'rgba(255,236,160,.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x - 40, GROUND - 2); ctx.lineTo(x - 14, GROUND - 2);
      ctx.moveTo(x + 14, GROUND - 2); ctx.lineTo(x + 40, GROUND - 2);
      ctx.moveTo(x, GROUND - 26); ctx.lineTo(x, GROUND - 40);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 影分身：金色残影
  function drawGhosts(ctx, battle) {
    for (var i = 0; i < battle.f.length; i++) {
      var f = battle.f[i];
      if (!f.move || !f.move.cloneFx || f.move.t > f.move.total) continue;
      var k = 1 - f.move.t / f.move.total;
      for (var g = -1; g <= 1; g += 2) {
        var gx = f.x + g * 76, gy = f.y;
        ctx.save();
        ctx.globalAlpha = 0.18 + k * 0.3;
        ctx.fillStyle = '#ffe08a';
        ctx.beginPath(); ctx.arc(gx, gy - 150, 13, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(gx - 13, gy - 136); ctx.lineTo(gx + 13, gy - 136);
        ctx.lineTo(gx + 9, gy - 84); ctx.lineTo(gx - 9, gy - 84);
        ctx.closePath(); ctx.fill();
        ctx.fillRect(gx - 9, gy - 84, 7, 84);
        ctx.fillRect(gx + 2, gy - 84, 7, 84);
        ctx.restore();
      }
    }
  }

  function drawAttackFx(ctx, f, battle) {
    if (f.state !== 'attack' || !f.move) return;
    var m = f.move;
    var ext = moveExt(m);
    var anim = m.anim || 'punch';

    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing, 1);
    ctx.lineCap = 'round';

    // 写实挥拳：半透明白色残影（拳风）
    if (ext > 0.05 && ext < 0.9) {
      var fade = Math.sin(ext * Math.PI);
      if (anim === 'punch' || anim === 'heavy' || anim === 'grab' || anim === 'impact') {
        var hx = 26 + 58 * ext, hy = -108;
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.18 * fade) + ')';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(24, -104, 28 + 40 * ext, -1.1, 0.4); ctx.stroke();
        // 拳锋
        ctx.fillStyle = 'rgba(255,255,255,' + (0.22 * fade) + ')';
        ctx.beginPath(); ctx.arc(hx, hy, 6 + 4 * fade, 0, Math.PI * 2); ctx.fill();
      } else if (anim === 'kick' || anim === 'multi') {
        var fx = 34 + 62 * ext, fy = -62;
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.2 * fade) + ')';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(12, -58, 40 + 36 * ext, -0.5, 1.0); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,' + (0.2 * fade) + ')';
        ctx.beginPath(); ctx.arc(fx, fy, 6 + 4 * fade, 0, Math.PI * 2); ctx.fill();
      } else if (anim === 'uppercut') {
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.2 * fade) + ')';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(16, -138, 30 + 24 * ext, -2.2, -0.4); ctx.stroke();
      } else if (anim === 'dash') {
        // 冲刺：身后尘土
        for (var d = 0; d < 4; d++) {
          var yy = -30 - d * 14;
          ctx.strokeStyle = 'rgba(200,190,170,' + (0.25 - d * 0.05) + ')';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-20 - d * 8, yy);
          ctx.lineTo(-80 - d * 16, yy);
          ctx.stroke();
        }
      }
    }
    // 豪轲栋：金色冲击环 + 降维光刃 + 地面碎裂（夸张化技能表现）
    if (f.def.id === 'haokedong' && ext > 0.02 && ext < 1) {
      var kfade = Math.sin(Math.min(1, ext) * Math.PI);
      ctx.globalCompositeOperation = 'lighter';
      for (var kr = 0; kr < 3; kr++) {
        var krr = 30 + ext * (120 + kr * 55);
        ctx.strokeStyle = 'rgba(255,206,80,' + ((0.5 - kr * 0.13) * kfade).toFixed(3) + ')';
        ctx.lineWidth = 6 - kr * 1.5;
        ctx.beginPath();
        ctx.arc(20, -104, krr, -1.3, 0.6);
        ctx.stroke();
      }
      for (var ks = 0; ks < 5; ks++) {
        var ka = -1.2 + ks * 0.42;
        ctx.strokeStyle = 'rgba(255,240,170,' + (0.35 * kfade).toFixed(3) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(20 + Math.cos(ka) * 18, -104 + Math.sin(ka) * 18);
        ctx.lineTo(20 + Math.cos(ka) * (150 + ext * 120), -104 + Math.sin(ka) * (150 + ext * 120));
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(255,214,110,' + (0.4 * kfade).toFixed(3) + ')';
      ctx.lineWidth = 3;
      for (var kc = 0; kc < 4; kc++) {
        var kca = -0.9 + kc * 0.6;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(kca) * 92, Math.sin(kca) * 22 + 4);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
  }

  /* ============================================================
     飞行道具：写实化（简化能量球 / 气弹）
     ============================================================ */
  function drawProjectiles(ctx, battle) {
    ctx.save();
    for (var i = 0; i < battle.projectiles.length; i++) {
      var p = battle.projectiles[i];
      var hue = p.hue;

      // 口水：拉长的液滴 + 尾随小水珠（写实风格，不用发光球）
      if (p.name === '吐口水' || p.name === '剧毒口水') {
        var poison2 = p.name === '剧毒口水';
        var dir = p.vx >= 0 ? 1 : -1;
        ctx.save();
        for (var q = 1; q <= 4; q++) {
          ctx.globalAlpha = 0.34 / q;
          ctx.fillStyle = poison2 ? '#bfe870' : '#eef6ee';
          ctx.beginPath();
          ctx.ellipse(p.x - dir * q * 13, p.y + Math.sin(battle.t * 16 + q) * 2, 5.2 - q * 0.7, 4.2 - q * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 0.92;
        var pg = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r * 1.5);
        pg.addColorStop(0, poison2 ? '#e7ffb0' : '#ffffff');
        pg.addColorStop(0.6, poison2 ? 'rgba(150,220,80,.9)' : 'rgba(222,240,228,.88)');
        pg.addColorStop(1, poison2 ? 'rgba(110,190,60,0)' : 'rgba(200,225,215,0)');
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r * 1.55, p.r * 1.02, 0, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = 'rgba(255,255,255,.92)';
        ctx.beginPath(); ctx.ellipse(p.x - dir * 3, p.y - 4, 3.4, 2.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        continue;
      }

      // 拖尾：淡
      for (var k = 1; k <= 5; k++) {
        ctx.globalAlpha = 0.16 / k;
        ctx.fillStyle = 'hsl(' + hue + ',70%,60%)';
        ctx.beginPath();
        ctx.arc(p.x - p.vx * 0.016 * k, p.y, p.r * (1 - k * 0.1), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // 核心：白 + 淡色
      var g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.5, 'hsl(' + hue + ',60%,65%)');
      g.addColorStop(1, 'hsla(' + hue + ',50%,50%,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  /* ============================================================
     火花 / 尘土：写实化
     - size < 10：尘土颗粒
     - size >= 10：皮肤撞击小闪光（短寿命）
     ============================================================ */
  function drawSparks(ctx, battle) {
    ctx.save();
    for (var i = 0; i < battle.sparks.length; i++) {
      var s = battle.sparks[i];
      var a = Math.max(0, s.life / s.max);

      if (s.size < 10) {
        // 尘土
        ctx.globalAlpha = a * 0.55;
        ctx.fillStyle = s.color;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.size * (1.2 - a * 0.4), 0, Math.PI * 2); ctx.fill();
        continue;
      }

      // 撞击小闪光：径向渐变小圆，无星芒
      var r = s.size * (0.5 + (1 - a) * 0.6);
      var gg = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, r);
      gg.addColorStop(0, 'rgba(255,255,255,' + (0.8 * a) + ')');
      gg.addColorStop(0.5, s.color);
      gg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = a;
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawPops(ctx, battle) {
    for (var i = 0; i < battle.pops.length; i++) {
      var p = battle.pops[i];
      var a = Math.min(1, p.life / (p.max * 0.6));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(p.x, p.y);
      ctx.font = '900 ' + p.size + 'px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(0,0,0,.8)';
      ctx.strokeText(p.text, 0, 0);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, 0, 0);
      ctx.restore();
    }
  }

  function drawCombo(ctx, battle) {
    for (var i = 0; i < 2; i++) {
      var f = battle.f[i];
      if (f.combo >= 2 && f.comboTimer > 0) {
        var x = f.x;
        var y = f.y - 220;
        ctx.save();
        ctx.textAlign = 'center';
        ctx.font = '900 26px Impact, "Arial Black", sans-serif';
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(0,0,0,.7)';
        ctx.strokeText(f.combo + ' HIT', x, y);
        ctx.fillStyle = '#ffe14d';
        ctx.fillText(f.combo + ' HIT', x, y);
        ctx.restore();
      }
    }
  }

  /* ============================================================
     沈吉帅专属超必杀 · 投篮场对决
     ============================================================ */
  function drawShootout(ctx, battle, s) {
    var att = battle.f[s.owner];
    var def = battle.f[1 - s.owner];
    var intro = Math.min(1, s.t / 0.6);
    var shooter = s.who === 1 ? def : att;
    var rimX = 1042, rimY = 300;

    // 球馆背景
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#05070e');
    bg.addColorStop(0.45, '#0c1526');
    bg.addColorStop(1, '#04060a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // 顶灯
    for (var li = 0; li < 5; li++) {
      var lx = 150 + li * 250;
      var lg = ctx.createRadialGradient(lx, -40, 10, lx, 260, 300);
      lg.addColorStop(0, 'rgba(190,220,255,.22)');
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(lx - 300, 0, 600, 520);
    }

    // 观众席
    ctx.fillStyle = '#080c16';
    ctx.fillRect(0, 120, W, 340);
    for (var row = 0; row < 7; row++) {
      var ry = 150 + row * 46;
      ctx.fillStyle = 'rgba(255,255,255,' + (0.022 + row * 0.006) + ')';
      ctx.fillRect(0, ry, W, 22);
      for (var dot = 0; dot < 26; dot++) {
        var dx = 20 + dot * 48 + ((row % 2) ? 18 : 0);
        ctx.fillStyle = 'rgba(180,200,255,' + (0.05 + Math.random() * 0.07) + ')';
        ctx.fillRect(dx, ry + 6 + Math.random() * 6, 5, 5);
      }
    }

    // 木地板
    var floor = ctx.createLinearGradient(0, 470, 0, H);
    floor.addColorStop(0, '#9a6631');
    floor.addColorStop(0.55, '#b57a3c');
    floor.addColorStop(1, '#6b4320');
    ctx.fillStyle = floor;
    ctx.fillRect(0, 470, W, H - 470);
    // 地板拼条
    for (var pl = 0; pl < 16; pl++) {
      ctx.fillStyle = 'rgba(0,0,0,' + (pl % 2 ? 0.05 : 0.02) + ')';
      ctx.fillRect(0, 474 + pl * 16, W, 8);
    }

    // 球场线
    ctx.save();
    ctx.globalAlpha = 0.55 * intro;
    ctx.strokeStyle = 'rgba(255,240,220,.85)';
    ctx.lineWidth = 4;
    // 底线
    ctx.beginPath(); ctx.moveTo(60, 700); ctx.lineTo(1220, 700); ctx.stroke();
    // 三分弧（地面透视：压扁的椭圆弧）
    ctx.beginPath();
    ctx.ellipse(rimX - 10, 684, 470, 84, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    // 罚球圈
    ctx.beginPath(); ctx.arc(760, 640, 96, Math.PI, Math.PI * 2); ctx.stroke();
    // 禁区
    ctx.strokeRect(880, 560, 210, 150);
    ctx.restore();

    // 篮架
    ctx.fillStyle = '#1b2334';
    ctx.fillRect(1160, 300, 18, 300);
    ctx.fillRect(1080, 300, 90, 14);
    ctx.fillStyle = 'rgba(230,240,255,.16)';
    ctx.fillRect(1122, 170, 86, 118);
    ctx.strokeStyle = 'rgba(255,255,255,.5)';
    ctx.lineWidth = 3;
    ctx.strokeRect(1122, 170, 86, 118);
    ctx.strokeStyle = '#ff7a3d';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(rimX - 44, rimY);
    ctx.lineTo(rimX + 34, rimY);
    ctx.stroke();
    // 网
    ctx.strokeStyle = 'rgba(255,255,255,.55)';
    ctx.lineWidth = 1.4;
    for (var ni = 0; ni <= 6; ni++) {
      var nx0 = rimX - 44 + ni * 13;
      var nx1 = rimX - 26 + ni * 10;
      ctx.beginPath();
      ctx.moveTo(nx0, rimY);
      ctx.lineTo(nx1, rimY + 58);
      ctx.stroke();
    }
    for (var nb = 1; nb <= 3; nb++) {
      ctx.beginPath();
      ctx.moveTo(rimX - 44 + nb * 1.4, rimY + nb * 19);
      ctx.lineTo(rimX + 34 - nb * 1.4, rimY + nb * 19);
      ctx.stroke();
    }

    // 记分牌
    ctx.save();
    ctx.translate(W / 2, 46);
    ctx.fillStyle = 'rgba(6,10,18,.82)';
    rr(ctx, -250, -32, 500, 74, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,160,255,.35)';
    ctx.lineWidth = 2;
    rr(ctx, -250, -32, 500, 74, 12);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#9fb4d8';
    ctx.font = '600 12px/1 system-ui, -apple-system, sans-serif';
    ctx.fillText('SHOOTOUT · 投篮对决', 0, -12);
    ctx.font = '800 26px/1 system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#eef4ff';
    ctx.fillText(att.def.name + '  ' + s.score[0] + ' : ' + s.score[1] + '  ' + def.def.name, 0, 24);
    ctx.textAlign = 'left';
    ctx.restore();

    // 出手时机条（双方玩家各自按键出手）
    if (s.phase === 'aim') {
      var gw = 460, gh = 18, gx = W / 2 - gw / 2, gy = 126;
      var isP1 = shooter.player === 0;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '800 15px/1 system-ui, -apple-system, sans-serif';
      ctx.fillStyle = isP1 ? '#8fd8ff' : '#ffb37a';
      ctx.fillText(shooter.def.name + ' 出手 · 按 ' + (isP1 ? 'J' : '1') + ' 在绿色区域出手', W / 2, gy - 12);
      ctx.fillStyle = 'rgba(6,10,18,.85)';
      rr(ctx, gx, gy, gw, gh, gh / 2); ctx.fill();
      ctx.strokeStyle = 'rgba(140,180,255,.35)';
      ctx.lineWidth = 2;
      rr(ctx, gx, gy, gw, gh, gh / 2); ctx.stroke();
      // 命中区 ±8.5%
      var zx = gx + gw * (0.5 - 0.085), zw = gw * 0.17;
      var zg = ctx.createLinearGradient(zx, 0, zx + zw, 0);
      zg.addColorStop(0, '#2f8f63'); zg.addColorStop(.5, '#7dffb0'); zg.addColorStop(1, '#2f8f63');
      ctx.fillStyle = zg;
      rr(ctx, zx, gy, zw, gh, gh / 2); ctx.fill();
      // 完美命中线
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.fillRect(gx + gw * 0.5 - 1.5, gy - 4, 3, gh + 8);
      // 指针
      var mx = gx + gw * s.gauge;
      ctx.fillStyle = isP1 ? '#6ad0ff' : '#ff9f5a';
      ctx.fillRect(mx - 2.5, gy - 9, 5, gh + 18);
      ctx.restore();
    }

    // 双方球员
    drawFighter(ctx, att, battle);
    drawFighter(ctx, def, battle);

    // 篮球
    var bx, by, br = 14;
    if (s.phase === 'fly') {
      var p = Math.min(1, s.phaseT / .52);
      var sx = shooter.x + 30, sy = GROUND - 176;
      var ex = s.make ? rimX - 6 : rimX - 64;
      var ey = s.make ? rimY - 4 : rimY + 16;
      bx = sx + (ex - sx) * p;
      by = sy + (ey - sy) * p - 190 * Math.sin(Math.PI * p);
    } else if (s.phase === 'settle') {
      var q = Math.min(1, s.phaseT / .5);
      if (s.make) {
        bx = rimX - 6; by = rimY + 6 + q * 120;
      } else {
        bx = rimX - 64 - q * 170; by = rimY + 16 - Math.sin(Math.PI * q) * 80 + q * 110;
      }
    } else if (s.phase === 'outro') {
      bx = shooter.x + 30; by = GROUND - 120;
    } else {
      bx = shooter.x + 30;
      by = GROUND - (s.phase === 'aim' ? 172 : 108);
    }
    ctx.save();
    ctx.translate(bx, by);
    var ballG = ctx.createRadialGradient(-5, -5, 2, 0, 0, br);
    ballG.addColorStop(0, '#ffb066');
    ballG.addColorStop(1, '#d1601c');
    ctx.fillStyle = ballG;
    ctx.beginPath(); ctx.arc(0, 0, br, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(40,18,6,.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-br, 0); ctx.lineTo(br, 0); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -br); ctx.lineTo(0, br); ctx.stroke();
    ctx.beginPath(); ctx.arc(-br * 1.5, 0, br * 1.9, -0.9, 0.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(br * 1.5, 0, br * 1.9, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
    ctx.restore();

    // 飞行拖尾
    if (s.phase === 'fly') {
      var tsx = shooter.x + 30, tsy = GROUND - 176;
      var tex = s.make ? rimX - 6 : rimX - 64;
      var tey = s.make ? rimY - 4 : rimY + 16;
      for (var tr = 1; tr <= 5; tr++) {
        var tp = Math.max(0, p - tr * 0.07);
        var tx = tsx + (tex - tsx) * tp;
        var ty = tsy + (tey - tsy) * tp - 190 * Math.sin(Math.PI * tp);
        ctx.globalAlpha = 0.28 - tr * 0.045;
        ctx.fillStyle = '#ffb066';
        ctx.beginPath(); ctx.arc(tx, ty, br - tr * 1.4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // 命中 / 打铁提示
    if (s.msgT > 0 && s.msg) {
      var a = Math.min(1, s.msgT / .4);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.textAlign = 'center';
      ctx.font = '900 40px/1 system-ui, -apple-system, sans-serif';
      ctx.fillStyle = s.result === 'lose' ? '#7dffb0' : (s.result === 'win' ? '#ffe14d' : '#ff9a9a');
      ctx.shadowColor = 'rgba(0,0,0,.7)';
      ctx.shadowBlur = 12;
      ctx.fillText(s.msg, W / 2, 168);
      ctx.restore();
    }

    // 收尾字幕
    if (s.phase === 'outro' && s.result) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, s.phaseT / .5);
      ctx.textAlign = 'center';
      ctx.font = '900 46px/1 system-ui, -apple-system, sans-serif';
      ctx.fillStyle = s.result === 'win' ? '#ffe14d' : '#7dffb0';
      ctx.fillText(s.result === 'win' ? '压 哨 绝 杀' : '回 血 恢 复', W / 2, 300);
      ctx.restore();
    }

    if (battle.superFlash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.85, battle.superFlash);
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  /* ============================================================
     超必杀 · 街霸6风格 3D 运镜演出
     阶段：
       0.00 - 0.50  闪黑开场 + 攻击者半身特写推近
       0.50 - 0.85  镜头切到双方，蓄力
       0.85 - 1.05  第一段命中（白闪）
       1.05 - 1.45  慢动作特写第二段
       1.45 - 2.20  最后一击：红边白闪、击飞、名字砸入
       2.20 - 2.60  收尾拉开
     ============================================================ */
  function superCamera(s) {
    var t = s.t;
    var yaw, dist, lookX;
    if (t < 1.5) {
      // 开场特写：从攻击者右前方推近
      var k = t / 1.5;
      yaw = -0.9 + 0.3 * k;
      dist = 520 - 200 * k;
      lookX = 0;
    } else if (t < 2.0) {
      // 蓄力：拉远到双方
      var k2 = (t - 1.5) / 0.5;
      yaw = -0.6 + 0.2 * k2;
      dist = 320 + 180 * k2;
      lookX = 0.2;
    } else if (t < 2.2) {
      // 第一段命中
      yaw = -0.35;
      dist = 420;
      lookX = 0;
    } else if (t < 2.6) {
      // 慢动作特写：切到受击者
      var k3 = (t - 2.2) / 0.4;
      yaw = 0.6 - 0.3 * k3;
      dist = 380 - 120 * k3;
      lookX = 0.4;
    } else if (t < 3.2) {
      // 最后一击：镜头后仰
      var k4 = Math.min(1, (t - 2.6) / 0.6);
      yaw = 0.3 + 0.4 * k4;
      dist = 260 + 220 * k4;
      lookX = -0.2;
    } else if (t < 4.5) {
      // 特写静止
      var k5 = Math.min(1, (t - 3.2) / 1.3);
      yaw = 0.7 + 0.1 * k5;
      dist = 500;
      lookX = 0;
    } else {
      // 收尾
      var k6 = Math.min(1, (t - 4.5) / 1.5);
      yaw = 0.8 - 0.2 * k6;
      dist = 500 + 200 * k6;
      lookX = 0;
    }
    return { yaw: yaw, dist: dist, lookY: -90, tx: lookX * 200, tz: 0 };
  }

  function project3(x, y, z, cam) {
    var cos = Math.cos(cam.yaw), sin = Math.sin(cam.yaw);
    var dx = x - cam.tx, dz = z - cam.tz;
    var rx = dx * cos - dz * sin;
    var rz = dx * sin + dz * cos;
    var depth = cam.dist + rz;
    var sc = 900 / Math.max(40, depth);
    return { x: W / 2 + rx * sc, y: H * 0.50 + (y - cam.lookY) * sc, s: sc, depth: depth };
  }

  function drawRing3D(ctx, cam, wx, wz, y, radius, color, alpha, width) {
    ctx.beginPath();
    for (var i = 0; i <= 40; i++) {
      var a = (i / 40) * Math.PI * 2;
      var p = project3(wx + Math.cos(a) * radius, y, wz + Math.sin(a) * radius, cam);
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width || 2.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  function drawFighter3D(ctx, f, battle, cam) {
    var wx = (f.x - 640) * 0.9;
    var pr = project3(wx, f.y - GROUND, 0, cam);
    if (pr.depth < 90) return;
    ctx.save();
    ctx.translate(pr.x, pr.y);
    ctx.transform(1, 0, Math.sin(cam.yaw) * 0.16, 1, 0, 0);
    ctx.scale(pr.s, pr.s);
    ctx.translate(-f.x, -f.y);
    drawFighter(ctx, f, battle);
    ctx.restore();
    return pr;
  }

  function drawSuper3D(ctx, battle, s) {
    var att = battle.f[s.owner];
    var def = battle.f[1 - s.owner];
    var t = s.t;
    var hue = att.def.hue;
    var intro = t < 0.5;
    var mid = t >= 0.5 && t < 1.45;
    var fin = t >= 1.45 && t < 2.2;
    var attW = (att.x - 640) * 0.9;
    var defW = (def.x - 640) * 0.9;
    var cam = superCamera(s);
    cam.tx = intro ? attW : (mid ? (attW + defW) * 0.4 : defW);
    cam.tz = 0;

    // 背景
    ctx.fillStyle = '#04030a';
    ctx.fillRect(0, 0, W, H);
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#07040f');
    sky.addColorStop(0.55, 'hsl(' + hue + ',65%,9%)');
    sky.addColorStop(1, '#030208');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    var horizon = ctx.createRadialGradient(W / 2, H * 0.48, 20, W / 2, H * 0.48, 620);
    horizon.addColorStop(0, 'hsla(' + hue + ',95%,48%,.42)');
    horizon.addColorStop(0.45, 'hsla(' + hue + ',90%,30%,.16)');
    horizon.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = horizon;
    ctx.fillRect(0, 0, W, H);

    // 3D 地面网格
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var gz, gx, p1, p2, a;
    for (gz = -800; gz <= 800; gz += 80) {
      p1 = project3(-800, 0, gz, cam);
      p2 = project3(800, 0, gz, cam);
      if (p1.depth < 80 || p2.depth < 80) continue;
      a = 0.13 * (1 - Math.min(1, Math.abs(gz) / 900));
      ctx.strokeStyle = 'hsla(' + hue + ',100%,65%,' + a + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    }
    for (gx = -720; gx <= 720; gx += 80) {
      p1 = project3(gx, 0, -800, cam);
      p2 = project3(gx, 0, 800, cam);
      if (p1.depth < 80 || p2.depth < 80) continue;
      a = 0.1 * (1 - Math.min(1, Math.abs(gx) / 900));
      ctx.strokeStyle = 'hsla(' + hue + ',100%,68%,' + a + ')';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    }
    // 立体能量柱
    for (var pi = 0; pi < 6; pi++) {
      var pxw = (pi % 2 === 0 ? -1 : 1) * (380 + (pi % 3) * 140);
      var pzw = -420 + (pi % 3) * 420;
      var b1 = project3(pxw, 0, pzw, cam);
      var b2 = project3(pxw, -560, pzw, cam);
      if (b1.depth < 80 || b2.depth < 80) continue;
      var pg = ctx.createLinearGradient(b1.x, b1.y, b2.x, b2.y);
      pg.addColorStop(0, 'hsla(' + hue + ',100%,70%,.05)');
      pg.addColorStop(0.6, 'hsla(' + hue + ',100%,70%,.2)');
      pg.addColorStop(1, 'hsla(' + hue + ',100%,85%,0)');
      ctx.strokeStyle = pg;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(b1.x, b1.y); ctx.lineTo(b2.x, b2.y); ctx.stroke();
    }
    ctx.restore();

    // 地面能量环
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    drawRing3D(ctx, cam, intro ? attW : (attW + defW) / 2, 0, 0, 95 + Math.sin(t * 6) * 10, 'hsl(' + hue + ',100%,70%)', 0.35, 3);
    for (var hi = 0; hi < s.hits; hi++) {
      var ht = t - (0.85 + hi * 0.2);
      if (ht < 0) continue;
      drawRing3D(ctx, cam, defW, 0, 0, 50 + ht * 760, 'hsl(' + hue + ',100%,78%)', Math.max(0, 0.55 - ht * 0.7), 3);
    }
    if (att.def.id === 'haokedong') {
      // 霸王领域：八根金色天柱 + 闪电 + 王冠光印（降维级演出）
      var li, la, lx, lz, lb1, lb2, lg;
      for (li = 0; li < 8; li++) {
        la = battle.t * 0.7 + li * Math.PI / 4;
        lx = defW + Math.cos(la) * 240;
        lz = Math.sin(la) * 240;
        lb1 = project3(lx, 0, lz, cam);
        lb2 = project3(lx, -980, lz, cam);
        if (lb1.depth < 80 || lb2.depth < 80) continue;
        lg = ctx.createLinearGradient(lb1.x, lb1.y, lb2.x, lb2.y);
        lg.addColorStop(0, 'rgba(255,214,90,0)');
        lg.addColorStop(0.5, 'rgba(255,206,80,.42)');
        lg.addColorStop(1, 'rgba(255,246,190,.9)');
        ctx.strokeStyle = lg;
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(lb1.x, lb1.y); ctx.lineTo(lb2.x, lb2.y); ctx.stroke();
      }
      // 闪电
      for (li = 0; li < 5; li++) {
        var sd = project3(defW + (li - 2) * 70, 0, 0, cam);
        var st2 = project3(defW + (li - 2) * 70, -900, 0, cam);
        if (sd.depth < 80 || st2.depth < 80) continue;
        ctx.strokeStyle = 'rgba(255,248,200,' + (0.35 + Math.sin(battle.t * 40 + li) * 0.25).toFixed(3) + ')';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(st2.x, st2.y);
        var steps = 7;
        for (var sg = 1; sg <= steps; sg++) {
          var fy2 = st2.y + (sd.y - st2.y) * (sg / steps);
          var jit = Math.sin(battle.t * 33 + sg * 2.1 + li * 1.7) * 26 * (sg % 2 ? 1 : -1);
          ctx.lineTo(st2.x + jit, fy2);
        }
        ctx.stroke();
      }
      // 王冠光印
      var cpx = project3(defW, -760, 0, cam);
      if (cpx.depth > 80) {
        var cs = 120 + Math.sin(battle.t * 3) * 10;
        ctx.fillStyle = 'rgba(255,214,90,.28)';
        ctx.beginPath();
        ctx.moveTo(cpx.x - cs, cpx.y + cs * 0.35);
        ctx.lineTo(cpx.x - cs * 0.55, cpx.y - cs * 0.35);
        ctx.lineTo(cpx.x - cs * 0.2, cpx.y + cs * 0.05);
        ctx.lineTo(cpx.x, cpx.y - cs * 0.55);
        ctx.lineTo(cpx.x + cs * 0.2, cpx.y + cs * 0.05);
        ctx.lineTo(cpx.x + cs * 0.55, cpx.y - cs * 0.35);
        ctx.lineTo(cpx.x + cs, cpx.y + cs * 0.35);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,240,180,.55)';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }
    ctx.restore();

    // 角色
    var list = intro ? [att] : [att, def];
    var projected = [];
    for (var ci = 0; ci < list.length; ci++) {
      var wx = (list[ci].x - 640) * 0.9;
      var pr = project3(wx, list[ci].y - GROUND, 0, cam);
      projected.push({ f: list[ci], pr: pr });
    }
    projected.sort(function (a2, b2) { return b2.pr.depth - a2.pr.depth; });
    for (var cj = 0; cj < projected.length; cj++) drawFighter3D(ctx, projected[cj].f, battle, cam);

    // 3D 粒子
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var qi = 0; qi < 36; qi++) {
      var ang = qi * 0.55 + t * 2.4;
      var rad = 90 + (qi % 7) * 26;
      var qx = attW + Math.cos(ang) * rad;
      var qz = Math.sin(ang) * rad;
      var qy = -30 - ((qi * 37) % 170) - Math.sin(t * 3 + qi) * 22;
      var qp = project3(qx, qy, qz, cam);
      if (qp.depth < 90) continue;
      ctx.globalAlpha = 0.25 + (qi % 5) * 0.09;
      ctx.fillStyle = 'hsl(' + hue + ',100%,78%)';
      ctx.beginPath(); ctx.arc(qp.x, qp.y, Math.max(1, 2.2 * qp.s * 0.6), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // 命中火花（3D）
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (var si = 0; si < battle.sparks.length; si++) {
      var sp = battle.sparks[si];
      var spa = Math.max(0, sp.life / sp.max);
      var spp = project3((sp.x - 640) * 0.9, sp.y - GROUND, 0, cam);
      if (spp.depth < 80) continue;
      var rr = Math.min(150, sp.size * spp.s * 0.8) * (0.6 + (1 - spa) * 0.7);
      var sg = ctx.createRadialGradient(spp.x, spp.y, 1, spp.x, spp.y, rr);
      sg.addColorStop(0, 'rgba(255,255,255,' + (0.9 * spa) + ')');
      sg.addColorStop(0.4, sp.color);
      sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = spa;
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(spp.x, spp.y, rr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    for (var pp = 0; pp < battle.pops.length; pp++) {
      var pop = battle.pops[pp];
      var ppa = Math.min(1, pop.life / (pop.max * 0.6));
      var ppp = project3((pop.x - 640) * 0.9, pop.y - GROUND, 0, cam);
      if (ppp.depth < 80) continue;
      var fs = Math.max(11, Math.min(64, pop.size * ppp.s * 0.8));
      ctx.save();
      ctx.globalAlpha = ppa;
      ctx.font = '900 ' + fs + 'px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 5;
      ctx.strokeStyle = 'rgba(0,0,0,.8)';
      ctx.strokeText(pop.text, ppp.x, ppp.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, ppp.x, ppp.y);
      ctx.restore();
    }
    ctx.globalAlpha = 1;

    // 速度线（开场 + 慢动作段加强）
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var hp = project3(attW, -120, 0, cam);
    var lineA = intro ? 0.55 : (s.slowmo ? 0.45 : 0.2);
    if (lineA > 0.01) {
      for (var li = 0; li < 34; li++) {
        var la = li / 34 * Math.PI * 2 + (intro ? t * 1.6 : 0.4);
        var r1 = 120 + (li % 4) * 30;
        var r2 = r1 + 260 + (li % 5) * 70;
        ctx.strokeStyle = 'hsla(' + hue + ',100%,80%,' + (lineA * (0.4 + (li % 3) * 0.2)) + ')';
        ctx.lineWidth = 1.5 + (li % 3);
        ctx.beginPath();
        ctx.moveTo(hp.x + Math.cos(la) * r1, hp.y + Math.sin(la) * r1);
        ctx.lineTo(hp.x + Math.cos(la) * r2, hp.y + Math.sin(la) * r2);
        ctx.stroke();
      }
    }
    ctx.restore();

    // 暗角
    var vig = ctx.createRadialGradient(W / 2, H * 0.5, 220, W / 2, H * 0.5, 760);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,.8)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    // 街霸6红边：最后一击时出现
    if (t >= 2.6 && t < 3.2) {
      var redA = Math.max(0, 0.7 - Math.abs(t - 2.8) * 1.5);
      if (redA > 0) {
        var rg = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 780);
        rg.addColorStop(0, 'rgba(255,30,30,0)');
        rg.addColorStop(1, 'rgba(255,30,30,' + redA + ')');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, W, H);
      }
    }

    // 电影黑边
    var endFade = Math.min(1, (s.dur - t) / 0.4);
    var bar = Math.max(0, 56 * Math.min(1, t / 0.15) * endFade);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, bar);
    ctx.fillRect(0, H - bar, W, bar);

    // 名字（最后一击时砸入）
    var slam = Math.min(1, Math.max(0, (t - 2.4) / 0.3));
    var sc2 = 1 + 0.7 * Math.pow(1 - slam, 2);
    var nfade = Math.min(1, Math.max(0, (t - 2.3) / 0.15)) * Math.max(0, Math.min(1, (s.dur - t) / 0.4));
    ctx.save();
    ctx.globalAlpha = nfade;
    ctx.translate(W * 0.075, H - 92);
    ctx.transform(1, 0, -0.13, 1, 0, 0);
    ctx.scale(sc2, sc2);
    ctx.textAlign = 'left';
    ctx.font = '900 17px "PingFang SC", "Microsoft YaHei", sans-serif';
    ctx.fillStyle = 'hsl(' + hue + ',100%,74%)';
    ctx.fillText('SUPER ART · 街霸6', 4, -54);
    ctx.font = '900 62px Impact, "Arial Black", "PingFang SC", sans-serif';
    ctx.lineWidth = 11;
    ctx.strokeStyle = 'rgba(0,0,0,.85)';
    ctx.strokeText(att.def.super.n, 0, 0);
    var grad = ctx.createLinearGradient(0, -58, 0, 12);
    grad.addColorStop(0, '#fffbe8');
    grad.addColorStop(0.55, '#ffffff');
    grad.addColorStop(1, 'hsl(' + hue + ',100%,62%)');
    ctx.fillStyle = grad;
    ctx.fillText(att.def.super.n, 0, 0);
    ctx.font = '900 15px "PingFang SC", sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,.72)';
    ctx.fillText(att.def.name + ' · ' + att.def.en, 4, 26);
    ctx.restore();

    // 蓄力条（开场）
    if (t < 1.5) {
      var gp = Math.min(1, t / 1.5);
      ctx.fillStyle = 'rgba(255,255,255,.14)';
      ctx.fillRect(W * 0.075, H - bar - 18, W * 0.7, 3);
      ctx.fillStyle = 'hsl(' + hue + ',100%,66%)';
      ctx.fillRect(W * 0.075, H - bar - 18, W * 0.7 * gp, 3);
    }

    // 白闪
    if (battle.superFlash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.9, battle.superFlash);
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  /* ============================================================
     3D 分屏对战视角
     左右半屏各是一台独立相机：位于己方角色身后，默认对准对手。
     战斗逻辑仍是原来的 2D 判定，只改变呈现方式。
     ============================================================ */
  var v3dYaw = [null, null];
  var v3dRef = null;
  function viewCamera(own, opp, side, battle) {
    if (battle !== v3dRef) { v3dRef = battle; v3dYaw = [null, null]; }
    var dx = (opp.x - own.x) * 0.9;
    var dz = (opp.z || 0) - (own.z || 0);
    var base = Math.atan2(dx, dz);
    var target = base;
    if (v3dYaw[side] === null) v3dYaw[side] = target;
    else {
      var diff = target - v3dYaw[side];
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      v3dYaw[side] += diff * 0.16;
    }
    return {
      yaw: v3dYaw[side],
      dist: 860,
      lookY: -135,
      tx: (own.x - 640) * 0.9 + Math.sin(base) * 260,
      tz: (own.z || 0) + Math.cos(base) * 260
    };
  }

  // 和平精英式第三人称 HUD：准星、罗盘、目标锁定框
  function drawTpsHud(ctx, own, opp, cam, vp) {
    var cx = vp.x + vp.w * 0.5;
    var cy = vp.y + vp.h * 0.54;
    ctx.save();

    // 罗盘
    var bearing = ((cam.yaw * 180 / Math.PI) % 360 + 360) % 360;
    var dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    ctx.textAlign = 'center';
    ctx.font = '700 10px "PingFang SC", system-ui, sans-serif';
    for (var d = -60; d <= 60; d += 15) {
      var abs = ((bearing + d) % 360 + 360) % 360;
      var tx = cx + d * (110 / 60);
      var major = abs % 45 === 0;
      ctx.strokeStyle = major ? 'rgba(255,255,255,.75)' : 'rgba(255,255,255,.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tx, vp.y + 18);
      ctx.lineTo(tx, vp.y + 18 + (major ? 7 : 4));
      ctx.stroke();
      if (major) {
        ctx.fillStyle = 'rgba(255,255,255,.8)';
        ctx.fillText(dirs[Math.round(abs / 45) % 8], tx, vp.y + 38);
      }
    }
    ctx.strokeStyle = 'rgba(255,225,77,.5)';
    ctx.beginPath();
    ctx.moveTo(cx - 1, vp.y + 16);
    ctx.lineTo(cx - 1, vp.y + 28);
    ctx.stroke();

    // 准星
    ctx.strokeStyle = 'rgba(255,255,255,.82)';
    ctx.lineWidth = 1.6;
    var gap = 7, len = 11;
    ctx.beginPath();
    ctx.moveTo(cx, cy - gap); ctx.lineTo(cx, cy - gap - len);
    ctx.moveTo(cx, cy + gap); ctx.lineTo(cx, cy + gap + len);
    ctx.moveTo(cx - gap, cy); ctx.lineTo(cx - gap - len, cy);
    ctx.moveTo(cx + gap, cy); ctx.lineTo(cx + gap + len, cy);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,225,77,.9)';
    ctx.beginPath(); ctx.arc(cx, cy, 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.16)';
    ctx.beginPath(); ctx.arc(cx, cy, 24, 0, Math.PI * 2); ctx.stroke();

    // 目标锁定框
    var op = projectV((opp.x - 640) * 0.9, opp.y - GROUND - 88, opp.z || 0, cam, vp);
    if (op.depth > 90 && op.x > vp.x + 24 && op.x < vp.x + vp.w - 24) {
      var bw = Math.max(22, Math.min(56, 62 * op.s));
      var bh = bw * 1.35;
      var bx = op.x - bw / 2, by = op.y - bh / 2;
      ctx.strokeStyle = 'rgba(255,225,77,.85)';
      ctx.lineWidth = 1.6;
      var c = Math.min(9, bw * 0.3);
      ctx.beginPath();
      ctx.moveTo(bx, by + c); ctx.lineTo(bx, by); ctx.lineTo(bx + c, by);
      ctx.moveTo(bx + bw - c, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + c);
      ctx.moveTo(bx, by + bh - c); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + c, by + bh);
      ctx.moveTo(bx + bw - c, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by + bh - c);
      ctx.stroke();
      var md = Math.round(Math.sqrt(Math.pow(opp.x - own.x, 2) + Math.pow((opp.z || 0) - (own.z || 0), 2)) / 10);
      ctx.font = '700 11px "PingFang SC", system-ui, sans-serif';
      ctx.fillStyle = 'rgba(255,225,120,.92)';
      ctx.fillText('锁定 ' + opp.def.name + ' · ' + md + 'm', op.x, by - 7);
    }

    ctx.textAlign = 'left';
    ctx.font = '700 11px "PingFang SC", system-ui, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,.42)';
    ctx.fillText('TPS · 越肩视角', vp.x + 14, vp.y + 54);
    ctx.restore();
  }

  function projectV(x, y, z, cam, vp) {
    var cos = Math.cos(cam.yaw), sin = Math.sin(cam.yaw);
    var dx = x - cam.tx, dz = z - cam.tz;
    var rx = dx * cos - dz * sin;
    var rz = dx * sin + dz * cos;
    var depth = cam.dist + rz;
    var sc = vp.k / Math.max(80, depth);
    return {
      x: vp.x + vp.w * 0.5 + rx * sc,
      y: vp.y + vp.h * 0.56 + (y - cam.lookY) * sc,
      s: sc,
      depth: depth
    };
  }

  function drawArenaV(ctx, cam, vp, hue, now) {
    var hor = vp.y + vp.h * 0.56;
    var time = (now || 0) / 1000;
    // 背景随镜头转向与位移产生视差，避免像贴图一样静止
    var pan = -cam.yaw * 150 + cam.tx * 0.52 + (cam.tz || 0) * 0.22;
    ctx.save();
    ctx.beginPath(); ctx.rect(vp.x, vp.y, vp.w, vp.h); ctx.clip();

    var sky = ctx.createLinearGradient(0, vp.y, 0, hor);
    sky.addColorStop(0, '#081226');
    sky.addColorStop(0.55, 'hsl(' + hue + ',42%,20%)');
    sky.addColorStop(1, 'hsl(28,48%,38%)');
    ctx.fillStyle = sky;
    ctx.fillRect(vp.x, vp.y, vp.w, hor - vp.y);

    // 低垂的夕阳光晕（随视角轻微平移）
    var sunX = vp.x + vp.w * 0.72 + pan * 0.06;
    var sunY = vp.y + vp.h * 0.19;
    var sun = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 150);
    sun.addColorStop(0, 'rgba(255,232,180,.34)');
    sun.addColorStop(0.4, 'rgba(255,190,110,.14)');
    sun.addColorStop(1, 'rgba(255,160,70,0)');
    ctx.fillStyle = sun;
    ctx.fillRect(sunX - 160, sunY - 160, 320, 320);

    // 缓慢漂移的云层：不同层速度不同
    for (var ci = 0; ci < 6; ci++) {
      var span = vp.w + 420;
      var cx0 = ((ci * 263 + time * (3.5 + ci * 1.2) + pan * (0.3 + ci * 0.07)) % span + span) % span;
      var cxp = vp.x - 210 + cx0;
      var cyp = vp.y + 44 + (ci * 41) % 150;
      var cw = 90 + (ci % 3) * 46;
      var ch = 12 + (ci % 2) * 7;
      var ca = 0.05 + (ci % 3) * 0.018;
      ctx.fillStyle = 'rgba(255,226,206,' + ca + ')';
      ctx.beginPath();
      ctx.ellipse(cxp, cyp, cw, ch, 0, 0, Math.PI * 2);
      ctx.ellipse(cxp + cw * 0.45, cyp + 3, cw * 0.62, ch * 0.85, 0, 0, Math.PI * 2);
      ctx.ellipse(cxp - cw * 0.5, cyp + 4, cw * 0.5, ch * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 远山剪影：三层纵深，随镜头横移
    var ridges = [
      { h: 34, phase: 0.6, rate: 0.24, top: 'rgba(52,62,84,.58)', bottom: 'rgba(126,96,98,.16)' },
      { h: 54, phase: 2.1, rate: 0.46, top: 'rgba(30,39,58,.74)', bottom: 'rgba(104,78,88,.2)' },
      { h: 78, phase: 4.3, rate: 0.72, top: 'rgba(15,21,35,.92)', bottom: 'rgba(62,50,66,.34)' }
    ];
    for (var ri = 0; ri < ridges.length; ri++) {
      var rg = ridges[ri];
      var shift = pan * rg.rate * 0.02;
      ctx.beginPath();
      ctx.moveTo(vp.x, hor);
      for (var mx = vp.x; mx <= vp.x + vp.w + 24; mx += 24) {
        var t = (mx - vp.x) / vp.w;
        var hy = hor - rg.h * (0.42 + 0.30 * Math.sin((t + shift) * 6.3 + rg.phase) + 0.16 * Math.sin((t + shift) * 14.1 + rg.phase * 1.7));
        ctx.lineTo(mx, hy);
      }
      ctx.lineTo(vp.x + vp.w, hor);
      ctx.closePath();
      var rgGrad = ctx.createLinearGradient(0, hor - rg.h * 1.3, 0, hor + 4);
      rgGrad.addColorStop(0, rg.top);
      rgGrad.addColorStop(1, rg.bottom);
      ctx.fillStyle = rgGrad;
      ctx.fill();
    }

    // 地平线树线：更近的一层，移动最快
    var treeShift = pan * 1.6;
    ctx.fillStyle = 'rgba(8,12,20,.92)';
    for (var tx = vp.x - 30; tx <= vp.x + vp.w + 30; tx += 9) {
      var seed = Math.sin(tx * 0.07 + treeShift * 0.03);
      var th = 3 + Math.abs(seed) * 10 + Math.abs(Math.sin(tx * 0.21 + treeShift * 0.05)) * 4;
      var tw = 4 + Math.abs(seed) * 4;
      ctx.beginPath();
      ctx.moveTo(tx, hor);
      ctx.lineTo(tx + tw / 2, hor - th);
      ctx.lineTo(tx + tw, hor);
      ctx.closePath();
      ctx.fill();
    }

    var haze = ctx.createLinearGradient(0, hor - 54, 0, hor + 6);
    haze.addColorStop(0, 'rgba(255,190,120,0)');
    haze.addColorStop(1, 'rgba(255,170,90,.16)');
    ctx.fillStyle = haze;
    ctx.fillRect(vp.x, hor - 54, vp.w, 60);

    var floor = ctx.createLinearGradient(0, hor, 0, vp.y + vp.h);
    floor.addColorStop(0, '#221a2c');
    floor.addColorStop(0.45, '#141020');
    floor.addColorStop(1, '#07060c');
    ctx.fillStyle = floor;
    ctx.fillRect(vp.x, hor, vp.w, vp.y + vp.h - hor);

    // 夕阳在地面上的暖色反光
    var bounce = ctx.createLinearGradient(0, hor, 0, hor + vp.h * 0.3);
    bounce.addColorStop(0, 'rgba(255,152,84,.12)');
    bounce.addColorStop(0.5, 'rgba(255,120,66,.04)');
    bounce.addColorStop(1, 'rgba(255,110,60,0)');
    ctx.fillStyle = bounce;
    ctx.fillRect(vp.x, hor, vp.w, vp.h * 0.3);

    // 地平线暖光
    var glow = ctx.createLinearGradient(0, hor - 70, 0, hor + 20);
    glow.addColorStop(0, 'hsla(' + hue + ',100%,70%,0)');
    glow.addColorStop(0.8, 'hsla(' + hue + ',100%,70%,.16)');
    glow.addColorStop(1, 'hsla(' + hue + ',100%,70%,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(vp.x, hor - 70, vp.w, 90);

    // 地面碎石与磨损斑块：跟随世界坐标移动，强化位移感
    for (var gi = 0; gi < 34; gi++) {
      var wx = -980 + (gi * 173) % 1960;
      var wz = -760 + (gi * 241) % 1520;
      var gp = projectV(wx, 0, wz, cam, vp);
      if (gp.depth < 80) continue;
      var gr = Math.max(2, (5 + (gi % 4) * 4) * gp.s);
      ctx.fillStyle = gi % 3 === 0 ? 'rgba(255,220,150,.05)' : 'rgba(0,0,0,.18)';
      ctx.beginPath();
      ctx.ellipse(gp.x, gp.y, gr * 1.7, gr * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 透视地面网格
    ctx.strokeStyle = 'rgba(255,225,120,.12)';
    ctx.lineWidth = 1;
    var gx, gz, a, b;
    for (gx = -1600; gx <= 1600; gx += 320) {
      a = projectV(gx, 0, -800, cam, vp);
      b = projectV(gx, 0, 800, cam, vp);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    for (gz = -800; gz <= 800; gz += 200) {
      a = projectV(-1600, 0, gz, cam, vp);
      b = projectV(1600, 0, gz, cam, vp);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }

    // 竞技场光环
    ctx.beginPath();
    for (var i = 0; i <= 48; i++) {
      var ang = (i / 48) * Math.PI * 2;
      var p = projectV(Math.cos(ang) * 420, 0, Math.sin(ang) * 420, cam, vp);
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = 'hsla(' + hue + ',100%,70%,.4)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // 空气中的浮尘：缓慢上升，随镜头横移
    ctx.globalCompositeOperation = 'lighter';
    for (var di = 0; di < 12; di++) {
      var dspan = vp.w + 40;
      var dx = ((di * 131 + time * (7 + di % 3 * 3) + pan * 0.55) % dspan + dspan) % dspan;
      var dyy = hor + 26 + ((di * 67 + time * (10 + di % 2 * 6)) % Math.max(40, vp.h - hor - 26));
      var da = 0.05 + (di % 4) * 0.025;
      ctx.fillStyle = 'rgba(255,225,170,' + da + ')';
      ctx.beginPath(); ctx.arc(vp.x - 20 + dx, dyy, 1.2 + (di % 3) * 0.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';

    // 远景剪影，增强纵深
    ctx.fillStyle = 'rgba(6,5,12,.65)';
    for (var s = 0; s < 7; s++) {
      var sx = -1500 + s * 500;
      var p1 = projectV(sx, 0, -700, cam, vp);
      var p2 = projectV(sx, 260 + (s % 3) * 90, -700, cam, vp);
      var wpx = Math.max(8, 90 * p1.s);
      ctx.fillRect(p1.x - wpx / 2, p2.y, wpx, p1.y - p2.y);
    }
    // 远处烟柱：缓慢上升扩散
    for (var si = 0; si < 4; si++) {
      var sang = si * Math.PI * 0.5 + 0.5;
      var swx = Math.cos(sang) * 1050, swz = Math.sin(sang) * 1050;
      for (var pi = 0; pi < 6; pi++) {
        var age = ((time * 0.055 + pi * 0.17 + si * 0.09) % 1);
        var sp = projectV(swx + age * 60, -(40 + age * 330), swz, cam, vp);
        if (sp.depth < 120) continue;
        var sr = (16 + age * 62) * sp.s;
        ctx.fillStyle = 'rgba(96,84,104,' + ((1 - age) * 0.12) + ')';
        ctx.beginPath(); ctx.arc(sp.x, sp.y, sr, 0, Math.PI * 2); ctx.fill();
      }
    }

    // 远处照明灯塔：环绕场地，增强纵深与参照物
    for (var wi = 0; wi < 12; wi++) {
      var wang = wi * Math.PI / 6 + 0.26;
      var wx = Math.cos(wang) * 1420, wz = Math.sin(wang) * 1420;
      var bp = projectV(wx, 0, wz, cam, vp);
      var tp = projectV(wx, -300, wz, cam, vp);
      if (bp.depth < 220 || tp.depth < 220) continue;
      if (tp.x < vp.x - 40 || tp.x > vp.x + vp.w + 40) continue;
      var twh = bp.y - tp.y;
      if (twh < 10) continue;
      var pw = Math.max(1.4, 9 * bp.s);
      var poleGrad = ctx.createLinearGradient(tp.x - pw, 0, tp.x + pw, 0);
      poleGrad.addColorStop(0, 'rgba(16,16,24,.9)');
      poleGrad.addColorStop(0.5, 'rgba(76,70,82,.92)');
      poleGrad.addColorStop(1, 'rgba(22,20,30,.9)');
      ctx.fillStyle = poleGrad;
      ctx.fillRect(tp.x - pw / 2, tp.y, pw, twh);
      var barW = Math.max(10, 66 * bp.s);
      ctx.fillStyle = 'rgba(34,32,44,.95)';
      ctx.fillRect(tp.x - barW / 2, tp.y, barW, Math.max(2, 4 * bp.s));
      for (var li = -1; li <= 1; li++) {
        var lx = tp.x + li * barW * 0.38;
        ctx.fillStyle = 'rgba(255,238,190,.2)';
        ctx.beginPath(); ctx.arc(lx, tp.y + 2, Math.max(5, 17 * bp.s), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,242,205,.85)';
        ctx.beginPath(); ctx.arc(lx, tp.y + 2, Math.max(1.2, 4 * bp.s), 0, Math.PI * 2); ctx.fill();
      }
      // 塔顶红色航空灯
      var blink = 0.35 + 0.65 * Math.max(0, Math.sin(time * 2.2 + wi));
      ctx.fillStyle = 'rgba(255,70,60,' + blink + ')';
      ctx.beginPath(); ctx.arc(tp.x, tp.y - Math.max(2, 8 * bp.s), Math.max(1, 2.6 * bp.s), 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }

  function drawFighterV(ctx, f, battle, cam, vp, own) {
    var pr = projectV((f.x - 640) * 0.9, f.y - GROUND, f.z || 0, cam, vp);
    if (pr.depth < 90) return pr;
    drawTpsFighter(ctx, f, battle, pr, f === own);
    return pr;
  }

  // 3D 第三人称：己方画背身，对手画正面；出拳/踢腿朝镜头前方（准星方向）
  function drawTpsFighter(ctx, f, battle, pr, isOwn) {
    var hue = f.def.hue;
    var king = f.def.id === 'haokedong';
    var jamie = f.def.id === 'jamie';
    var ninja = NINJA_LOOK[f.def.id] || null;
    var burst = f.burstT > 0;
    var suit = king ? '#f2c53d' : 'hsl(' + hue + ',55%,42%)';
    var suitDark = king ? '#6b3fa8' : 'hsl(' + hue + ',45%,28%)';
    var skin = king ? '#f6d3b2' : '#e6b489';
    if (king && burst) { suit = '#fff6d2'; suitDark = '#e0a92a'; }
    if (jamie && burst) { suit = '#2fd6a8'; suitDark = '#0d6353'; }
    if (f.def.id === 'zouyuetian' && burst) { suit = '#4ecf6a'; suitDark = '#1d6b3a'; skin = '#c8eea0'; }
    var hair = ninja ? ninja.hair : '#17131c';
    var band = ninja ? ninja.band : 'hsl(' + hue + ',40%,40%)';

    var t = f.animT || 0;
    var crouch = f.crouch || f.state === 'crouch';
    var cy = crouch ? 36 : 0;
    var walk = f.state === 'walk' ? Math.sin(f.walkT * 12) : 0;
    var bob = Math.sin(t * 3.4) * 2;
    var hipY = -66 + cy + bob;
    var shY = -112 + cy + bob * 1.2;
    var headY = -136 + cy + bob;
    var airborne = f.airborne || f.state === 'jump';
    var liftL = 0, liftR = 0;
    if (f.state === 'walk') { liftL = Math.max(0, walk) * 6; liftR = Math.max(0, -walk) * 6; }
    var ext = 0, anim = '';
    if (f.state === 'attack' && f.move) { ext = moveExt(f.move); anim = f.move.anim || 'punch'; }
    var fade = Math.sin(Math.min(1, Math.max(0, ext)) * Math.PI);

    ctx.save();
    // 己方整体偏到画面左下，让出中心准星与对手
    ctx.translate(pr.x + (isOwn ? -96 : 0), pr.y + (isOwn ? 12 : 0));
    ctx.scale(pr.s, pr.s);

    // 地面影子：腾空时缩小变淡，落地时收紧变深
    var air = Math.max(0, GROUND - f.y);
    var sFade = Math.max(0.1, 1 - air / 300);
    var sW = 30 + air * 0.07;
    var sH = 9 + air * 0.03;
    var sg = ctx.createRadialGradient(0, 2, 2, 0, 2, sW);
    sg.addColorStop(0, 'rgba(0,0,0,' + (0.42 * sFade) + ')');
    sg.addColorStop(0.62, 'rgba(0,0,0,' + (0.2 * sFade) + ')');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.ellipse(0, 2, sW, sH, 0, 0, Math.PI * 2); ctx.fill();

    // 夕阳逆光：把角色从背景中分离出来
    var back = ctx.createRadialGradient(0, shY + 8, 6, 0, shY + 14, 74);
    back.addColorStop(0, 'rgba(255,206,138,.12)');
    back.addColorStop(0.65, 'rgba(255,170,96,.06)');
    back.addColorStop(1, 'rgba(255,150,80,0)');
    ctx.fillStyle = back;
    ctx.beginPath(); ctx.ellipse(0, shY + 16, 58, 82, 0, 0, Math.PI * 2); ctx.fill();

    // 气场 / 金身 / 爆发
    if (f.meter >= 100 || f.state === 'super') {
      var aura = ctx.createRadialGradient(0, -88, 10, 0, -88, 86);
      aura.addColorStop(0, 'hsla(' + hue + ',100%,65%,0)');
      aura.addColorStop(0.6, 'hsla(' + hue + ',100%,65%,.26)');
      aura.addColorStop(1, 'hsla(' + hue + ',100%,65%,0)');
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.ellipse(0, -86, 66, 104, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (f.golden > 0) {
      var ga = 0.32 + Math.sin(battle.t * 12) * 0.1;
      ctx.strokeStyle = 'rgba(255,220,120,' + (ga + 0.25) + ')';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, -82, 42, 86, 0, 0, Math.PI * 2); ctx.stroke();
    }
    if (burst) {
      ctx.strokeStyle = jamie ? 'rgba(70,240,190,.55)' : 'rgba(255,232,150,.55)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, shY + 6, 34, 12, 0, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.save();
    if (f.state === 'hit') { ctx.translate(-3, 3); ctx.rotate(-0.06); }
    if (f.state === 'ko') ctx.translate(0, 26);

    // 双腿
    var lk = { x: -13, y: -34 }, lf = { x: -16, y: -liftL };
    var rk = { x: 13, y: -34 }, rf = { x: 16, y: -liftR };
    if (airborne) {
      lk = { x: -16, y: -54 }; lf = { x: -13, y: -46 };
      rk = { x: 16, y: -58 }; rf = { x: 13, y: -48 };
    }
    if (crouch) {
      lk = { x: -20, y: -26 }; lf = { x: -23, y: 0 };
      rk = { x: 20, y: -26 }; rf = { x: 23, y: 0 };
    }
    limb(ctx, -9, hipY, lk.x, lk.y, 14, suitDark);
    limb(ctx, lk.x, lk.y, lf.x, lf.y, 12, suitDark);
    ctx.fillStyle = '#1b1b24';
    ctx.beginPath(); ctx.ellipse(lf.x, lf.y - 3, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
    limb(ctx, 9, hipY, rk.x, rk.y, 14, suit);
    limb(ctx, rk.x, rk.y, rf.x, rf.y, 12, suit);
    ctx.fillStyle = '#24242e';
    ctx.beginPath(); ctx.ellipse(rf.x, rf.y - 3, 13, 5, 0, 0, Math.PI * 2); ctx.fill();

    // 躯干
    ctx.fillStyle = suit;
    rr(ctx, -20, shY, 40, hipY - shY + 12, 12);
    ctx.fill();
    // 背部/胸前中缝
    ctx.strokeStyle = isOwn ? 'rgba(0,0,0,.32)' : 'rgba(255,255,255,.10)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, shY + 6); ctx.lineTo(0, hipY + 4); ctx.stroke();
    // 肩线
    ctx.strokeStyle = 'rgba(0,0,0,.20)';
    ctx.beginPath(); ctx.moveTo(-17, shY + 8); ctx.lineTo(17, shY + 8); ctx.stroke();
    // 腰带
    ctx.fillStyle = '#111117';
    ctx.fillRect(-21, hipY - 5, 42, 9);
    ctx.fillStyle = 'hsl(' + hue + ',55%,52%)';
    ctx.fillRect(-21, hipY - 2, 42, 2);
    // 夕阳侧轮廓光
    ctx.strokeStyle = 'rgba(255,208,146,.22)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(18.4, shY + 8); ctx.lineTo(18.4, hipY - 4); ctx.stroke();
    // 背部纹样
    ctx.fillStyle = 'rgba(255,255,255,.14)';
    ctx.font = '900 18px "PingFang SC", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.def.kanji || '', 0, shY + 40);

    // 手臂
    var aw = f.state === 'walk' ? walk * 10 : Math.sin(t * 3.4) * 2;
    var attackArm = false;
    if (ext > 0.02 && ext < 1) {
      if (anim === 'kick' || anim === 'multi') {
        // 踢腿：腿朝准星方向抬起
        limb(ctx, 9, hipY, 16, hipY - 16, 15, suit);
        limb(ctx, 16, hipY - 16, 8, hipY - 40 - 12 * fade, 13, suit);
        ctx.fillStyle = '#24242e';
        ctx.beginPath(); ctx.ellipse(8, hipY - 46 - 12 * fade, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
        attackArm = true;
      } else if (anim === 'uppercut') {
        limb(ctx, 12, shY + 7, 14, shY - 8, 11, suitDark);
        limb(ctx, 14, shY - 8, 6, shY - 40, 10, skin);
        ctx.fillStyle = skin;
        ctx.beginPath(); ctx.arc(6, shY - 44, 8, 0, Math.PI * 2); ctx.fill();
        attackArm = true;
      } else if (isOwn) {
        // 己方：拳头朝准星方向探出（画面右前方）
        limb(ctx, 12, shY + 7, 20, shY + 2, 11, suitDark);
        limb(ctx, 20, shY + 2, 24 + 14 * fade, shY - 10 - 6 * fade, 10, skin);
        ctx.fillStyle = skin;
        ctx.beginPath(); ctx.arc(24 + 14 * fade, shY - 12 - 6 * fade, 8 + 3 * fade, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.18 * fade) + ')';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(18, shY - 4, 20 + 14 * fade, -1.2, 0.7); ctx.stroke();
        attackArm = true;
      } else {
        // 对手：拳头朝镜头打来，拳头放大
        limb(ctx, 12, shY + 7, 9, shY + 20, 11, suitDark);
        ctx.fillStyle = skin;
        ctx.beginPath(); ctx.arc(9, shY + 27, 8 + 6 * fade, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.22 * fade) + ')';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(9, shY + 27, 14 + 10 * fade, 0, Math.PI * 2); ctx.stroke();
        attackArm = true;
      }
    }
    if (!attackArm || anim === 'kick' || anim === 'multi') {
      limb(ctx, -13, shY + 7, -22, hipY - 18 + aw, 10, suitDark);
      limb(ctx, -22, hipY - 18 + aw, -20, hipY - 2 + aw, 9, skin);
      ctx.fillStyle = skin;
      ctx.beginPath(); ctx.arc(-20, hipY - 2 + aw, 6, 0, Math.PI * 2); ctx.fill();
    }
    if (f.state === 'attack' || f.state === 'block' || f.state === 'parry') {
      // 另一只手护在胸前/前方
      limb(ctx, 13, shY + 7, 18, hipY - 20 - aw, 10, suitDark);
      limb(ctx, 18, hipY - 20 - aw, 12, hipY - 6 - aw, 9, skin);
      ctx.fillStyle = skin;
      ctx.beginPath(); ctx.arc(12, hipY - 6 - aw, 6, 0, Math.PI * 2); ctx.fill();
    } else {
      limb(ctx, 13, shY + 7, 22, hipY - 18 - aw, 10, suitDark);
      limb(ctx, 22, hipY - 18 - aw, 20, hipY - 2 - aw, 9, skin);
      ctx.fillStyle = skin;
      ctx.beginPath(); ctx.arc(20, hipY - 2 - aw, 6, 0, Math.PI * 2); ctx.fill();
    }

    // 头颈
    ctx.strokeStyle = skin;
    ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(0, shY + 2); ctx.lineTo(0, headY + 12); ctx.stroke();
    if (isOwn) {
      // 背身：只看到头发与头带
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.arc(0, headY, 17.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.06)';
      ctx.beginPath(); ctx.arc(0, headY - 5, 12, Math.PI * 1.1, Math.PI * 1.9); ctx.fill();
      ctx.strokeStyle = band;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-17, headY - 3); ctx.lineTo(17, headY - 3); ctx.stroke();
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-14, headY - 2);
      ctx.quadraticCurveTo(-27, headY + 4 + Math.sin(battle.t * 7) * 4, -34, headY + 16);
      ctx.stroke();
      if (king) {
        ctx.fillStyle = '#f2c53d';
        ctx.beginPath(); ctx.arc(0, headY - 12, 4, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // 正面：头发、眼睛、嘴
      ctx.fillStyle = skin;
      ctx.beginPath(); ctx.arc(0, headY, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = hair;
      ctx.beginPath(); ctx.arc(0, headY - 4, 17, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
      ctx.strokeStyle = band;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-17, headY - 3); ctx.lineTo(17, headY - 3); ctx.stroke();
      ctx.fillStyle = ninja && ninja.eye ? ninja.eye : '#0d0d12';
      ctx.fillRect(-8, headY - 2, 4, 3);
      ctx.fillRect(4, headY - 2, 4, 3);
      ctx.strokeStyle = 'rgba(60,30,20,.6)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-4, headY + 8); ctx.lineTo(4, headY + 8); ctx.stroke();
    }
    // 头部轮廓光
    ctx.strokeStyle = 'rgba(255,212,154,.26)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, headY, 17.5, -1.15, 0.7); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function drawAttackFxV(ctx, f, battle, cam, vp, own) {
    if (f.state !== 'attack' || !f.move) return;
    var ext = moveExt(f.move);
    if (ext <= 0.03 || ext >= 1) return;
    var fade = Math.sin(Math.min(1, ext) * Math.PI);
    var opp = battle.f[1 - f.player];
    var dx = opp.x - f.x, dz = (opp.z || 0) - (f.z || 0);
    var len = Math.sqrt(dx * dx + dz * dz) || 1;
    var ux = dx / len, uz = dz / len;
    var anim = f.move.anim || 'punch';
    var high = (anim === 'kick' || anim === 'multi') ? -64 : -112;
    var reach = (f.move.range || 80) * 0.75;
    var a = projectV((f.x - 640) * 0.9, f.y - GROUND + high, f.z || 0, cam, vp);
    var b = projectV((f.x + ux * reach - 640) * 0.9, f.y - GROUND + high, (f.z || 0) + uz * reach, cam, vp);
    if (a.depth < 90 || b.depth < 90) return;
    if (f === own) { a.x -= 96; a.y += 12; }
    var theta = Math.atan2(b.y - a.y, b.x - a.x);
    var r = Math.max(8, 26 * b.s) * (0.6 + 0.45 * fade);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.6, 'rgba(255,245,210,' + (0.28 * fade) + ')');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = Math.max(3, 16 * b.s);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    var g2 = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, r);
    g2.addColorStop(0, 'rgba(255,255,255,' + (0.55 * fade) + ')');
    g2.addColorStop(0.5, 'rgba(255,230,160,' + (0.28 * fade) + ')');
    g2.addColorStop(1, 'rgba(255,200,80,0)');
    ctx.fillStyle = g2;
    ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,180,' + (0.55 * fade) + ')';
    ctx.lineWidth = Math.max(2, 4 * b.s);
    ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.85, theta - Math.PI * 0.65, theta + Math.PI * 0.65); ctx.stroke();
    ctx.restore();
  }

  function drawFxV(ctx, battle, cam, vp) {
    var i;
    for (i = 0; i < battle.projectiles.length; i++) {
      var p = battle.projectiles[i];
      if (p.dead) continue;
      var pr = projectV((p.x - 640) * 0.9, p.y - GROUND, p.z || 0, cam, vp);
      if (pr.depth < 90) continue;
      var r = Math.max(3, p.r * pr.s);
      var g = ctx.createRadialGradient(pr.x, pr.y, 0, pr.x, pr.y, r * 1.8);
      g.addColorStop(0, 'hsl(' + p.hue + ',100%,90%)');
      g.addColorStop(0.45, 'hsl(' + p.hue + ',100%,64%)');
      g.addColorStop(1, 'hsla(' + p.hue + ',100%,55%,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, r * 1.8, 0, Math.PI * 2); ctx.fill();
    }

    for (i = 0; i < battle.sparks.length; i++) {
      var s = battle.sparks[i];
      if (s.life <= 0) continue;
      var sp = projectV((s.x - 640) * 0.9, s.y - GROUND, 0, cam, vp);
      if (sp.depth < 90) continue;
      var alpha = Math.max(0, Math.min(1, s.life / Math.max(0.01, s.max)));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, Math.max(1.5, s.size * sp.s * 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    for (i = 0; i < battle.pops.length; i++) {
      var q = battle.pops[i];
      if (q.life <= 0) continue;
      var qp = projectV((q.x - 640) * 0.9, q.y - GROUND, 0, cam, vp);
      if (qp.depth < 90) continue;
      var qa = Math.max(0, Math.min(1, q.life / Math.max(0.01, q.max)));
      ctx.save();
      ctx.globalAlpha = qa;
      ctx.fillStyle = q.color;
      ctx.font = '900 ' + Math.max(10, q.size * qp.s) + 'px "PingFang SC", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(q.text, qp.x, qp.y);
      ctx.restore();
    }
  }

  function drawViewport3D(ctx, battle, side, vp, now) {
    var own = battle.f[side];
    var opp = battle.f[1 - side];
    var cam = viewCamera(own, opp, side, battle);
    // 受击震屏：只晃镜头，HUD 保持稳定
    var shk = Math.min(16, battle.shake || 0);
    if (shk > 0.2) {
      cam.tx += Math.sin(now * 0.075) * shk * 0.9;
      cam.tz += Math.cos(now * 0.061) * shk * 0.9;
      cam.lookY += Math.sin(now * 0.09) * shk * 0.22;
    }
    var hue = own.def.hue;

    ctx.save();
    ctx.beginPath(); ctx.rect(vp.x, vp.y, vp.w, vp.h); ctx.clip();
    drawArenaV(ctx, cam, vp, hue, now);

    var order = [own, opp].sort(function (a, b) {
      var pa = projectV((a.x - 640) * 0.9, a.y - GROUND, a.z || 0, cam, vp);
      var pb = projectV((b.x - 640) * 0.9, b.y - GROUND, b.z || 0, cam, vp);
      return pb.depth - pa.depth;
    });
    for (var i = 0; i < order.length; i++) drawFighterV(ctx, order[i], battle, cam, vp, own);
    for (var j = 0; j < order.length; j++) drawAttackFxV(ctx, order[j], battle, cam, vp, own);
    drawFxV(ctx, battle, cam, vp);

    // 轻微暗角，让视线集中在准星与对手
    var vcx = vp.x + vp.w * 0.5, vcy = vp.y + vp.h * 0.54;
    var vig = ctx.createRadialGradient(vcx, vcy, vp.w * 0.22, vcx, vcy, vp.w * 0.78);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(0.72, 'rgba(0,0,0,.08)');
    vig.addColorStop(1, 'rgba(0,0,0,.36)');
    ctx.fillStyle = vig;
    ctx.fillRect(vp.x, vp.y, vp.w, vp.h);

    drawTpsHud(ctx, own, opp, cam, vp);

    // 半屏标识
    ctx.font = '700 12px "PingFang SC", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,.4)';
    ctx.fillText('P' + (side + 1) + ' · TPS 吃鸡视角', vp.x + 14, vp.y + vp.h - 12);
    ctx.restore();
  }

  function drawGame3D(ctx, battle, now) {
    ctx.fillStyle = '#040309';
    ctx.fillRect(0, 0, W, H);
    var halfW = W / 2;
    var vp0 = { x: 0, y: 0, w: halfW, h: H, k: 900 };
    var vp1 = { x: halfW, y: 0, w: halfW, h: H, k: 900 };
    drawViewport3D(ctx, battle, 0, vp0, now);
    drawViewport3D(ctx, battle, 1, vp1, now);

    // 中缝
    ctx.fillStyle = 'rgba(255,225,77,.55)';
    ctx.fillRect(halfW - 1, 0, 2, H);
    ctx.fillStyle = 'rgba(0,0,0,.55)';
    ctx.fillRect(halfW - 5, 0, 4, H);
    ctx.fillRect(halfW + 1, 0, 4, H);

    if (battle.superFlash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.85, battle.superFlash);
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  function draw(ctx, battle, now) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);

    var s = battle.superFx;
    var sh = battle.shake;
    if (sh > 0.2) {
      ctx.translate((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh);
    }

    if (s) {
      if (s.special === 'shootout') drawShootout(ctx, battle, s);
      else drawSuper3D(ctx, battle, s);
      return;
    }

    // 3D 分屏模式：左右半屏各自跟随一名玩家的视角
    if (battle.opts && battle.opts.view3d) {
      drawGame3D(ctx, battle, now);
      return;
    }

    drawStage(ctx, battle, now);

    var order = battle.f.slice().sort(function (a, b) { return a.y - b.y; });
    drawDiveMarkers(ctx, battle);
    drawGhosts(ctx, battle);
    for (var i = 0; i < order.length; i++) drawFighter(ctx, order[i], battle);
    for (var j = 0; j < order.length; j++) drawAttackFx(ctx, order[j], battle);

    drawProjectiles(ctx, battle);
    drawSparks(ctx, battle);
    drawPops(ctx, battle);
    drawCombo(ctx, battle);

    if (battle.superFlash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.85, battle.superFlash);
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // 胶片颗粒（极致化）
    ctx.save();
    ctx.globalAlpha = 0.03;
    for (var gi = 0; gi < 40; gi++) {
      var gx = Math.random() * W;
      var gy = Math.random() * H;
      ctx.fillStyle = Math.random() > 0.5 ? '#ffffff' : '#000000';
      ctx.fillRect(gx, gy, 1, 1);
    }
    ctx.restore();

    var vig = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 780);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,.55)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  window.Renderer = { draw: draw, W: W, H: H, GROUND: GROUND };
})();
