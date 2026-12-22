/* ==========================================================
   63 名角色数据
   字段：hp 体力 / atk 攻击 / def 防御 / spd 速度
   技能：n 名称 / c 驱动消耗 / cd 冷却 / p 威力系数 / e 效果 / d 说明
   效果：pierce 穿透防御 · unguard 无视防御姿态 · stun 眩晕
        bleed 流血 · burn 灼烧 · lifesteal 吸血 · multi 两段
        atkUp / defUp 增益 · heal 回复 · shield 护盾
        driveDrain 削驱动 · driveGain 补驱动 · superGain 补能量
        execute 处决 · counter 反击姿态 · cleanse 净化
        regen 持续回复 · armor 霸体减伤 · drainSuper 削能量
   ========================================================== */
window.ROSTER = [
  {
    id: 'ryu', name: '隆', en: 'RYU', style: '波动流空手道', tag: '均衡', kanji: '波动', hue: 22,
    hp: 100, atk: 11, def: 10, spd: 9,
    skills: [
      { n: '波动拳', c: 1, cd: 0, p: 1.25, e: ['pierce'], d: '远程气功波，防御只能挡下一半伤害' },
      { n: '升龙拳', c: 1, cd: 1, p: 1.5, e: ['counter'], d: '对空一击，命中后进入反击姿态' },
      { n: '旋风腿', c: 0, cd: 2, p: 0.95, e: ['multi'], d: '两段连踢，合计 1.6 倍伤害' },
      { n: '气功掌', c: 1, cd: 2, p: 1.2, e: ['driveDrain'], d: '贴身推掌，削减对手 1 格驱动' }
    ],
    super: { n: '真空波动拳', p: 3.1, e: ['pierce', 'unguard'], d: '超必杀 · 巨型气功，无视防御姿态' }
  },
  {
    id: 'ken', name: '肯', en: 'KEN', style: '升龙流空手道', tag: '速攻', kanji: '炎', hue: 8,
    hp: 96, atk: 12, def: 9, spd: 10,
    skills: [
      { n: '火焰波动拳', c: 1, cd: 0, p: 1.3, e: ['burn'], d: '燃烧的波动，附加灼烧' },
      { n: '升龙裂破', c: 1, cd: 1, p: 1.55, e: [], d: '升龙拳强化版，高伤害突进' },
      { n: '疾风脚', c: 0, cd: 1, p: 0.95, e: ['multi'], d: '两段风神腿，压制对手' },
      { n: '神龙拳', c: 2, cd: 3, p: 1.9, e: ['stun'], d: '重拳命中后使对手眩晕一回合' }
    ],
    super: { n: '神龙炎舞', p: 3.0, e: ['burn', 'multi'], d: '超必杀 · 烈焰升龙连段' }
  },
  {
    id: 'chunli', name: '春丽', en: 'CHUN-LI', style: '百裂脚', tag: '技巧', kanji: '百裂', hue: 46,
    hp: 96, atk: 11, def: 9, spd: 12,
    skills: [
      { n: '百裂脚', c: 0, cd: 1, p: 0.9, e: ['multi'], d: '超高速连踢，两段伤害' },
      { n: '气功掌', c: 1, cd: 0, p: 1.2, e: ['pierce'], d: '气功波掌，穿透防御' },
      { n: '鹰爪脚', c: 1, cd: 2, p: 1.4, e: ['driveDrain'], d: '垂直落踢，削减驱动' },
      { n: '天升脚', c: 2, cd: 3, p: 1.9, e: ['stun'], d: '倒立旋转踢，击中使对手眩晕' }
    ],
    super: { n: '千裂脚', p: 2.9, e: ['multi'], d: '超必杀 · 的百裂脚终极形态' }
  },
  {
    id: 'guile', name: '古烈', en: 'GUILE', style: '军用格斗术', tag: '均衡', kanji: '音速', hue: 200,
    hp: 102, atk: 10, def: 12, spd: 8,
    skills: [
      { n: '音速刀', c: 1, cd: 0, p: 1.3, e: ['pierce'], d: '音速手刀，穿透防御' },
      { n: '脚刀', c: 1, cd: 1, p: 1.45, e: ['counter'], d: '倒踢并进入反击姿态' },
      { n: '固守', c: 0, cd: 2, p: 0, e: ['shield', 'defUp'], d: '进入防御姿态并附加护盾' },
      { n: '音速风暴', c: 2, cd: 3, p: 0.9, e: ['multi', 'driveDrain'], d: '连续手刀，削驱动' }
    ],
    super: { n: '音速破坏', p: 2.8, e: ['multi', 'pierce'], d: '超必杀 · 无间断音速连射' }
  },
  {
    id: 'zangief', name: '桑吉尔夫', en: 'ZANGIEF', style: '红色旋风摔角', tag: '重装', kanji: '螺旋', hue: 0,
    hp: 122, atk: 14, def: 13, spd: 7,
    skills: [
      { n: '螺旋打桩', c: 1, cd: 1, p: 2.2, e: ['unguard'], d: '无法防御的摔投技' },
      { n: '双截踢', c: 0, cd: 1, p: 1.3, e: ['multi'], d: '重腿两段' },
      { n: '钢铁之躯', c: 0, cd: 2, p: 0, e: ['armor', 'defUp', 'regen'], d: '硬化肌肉，短时间减伤并回血' },
      { n: '巨熊抱', c: 2, cd: 3, p: 2.0, e: ['unguard', 'stun'], d: '熊抱重摔，无视防御并眩晕' },
      { n: '螺旋打桩机', c: 2, cd: 2, p: 2.6, range: 120, throwDist: 230, e: ['unguard', 'throw', 'stun'], d: '抓取后原地打桩摔，眩晕对手' }
    ],
    super: { n: '终极原子弹', p: 3.6, e: ['unguard', 'lifesteal'], d: '超必杀 · 螺旋打桩机终极版' }
  },
  {
    id: 'dhalsim', name: '达尔锡', en: 'DHALSIM', style: '瑜伽术', tag: '远程', kanji: '瑜伽', hue: 30,
    hp: 90, atk: 11, def: 8, spd: 9,
    skills: [
      { n: '瑜伽火焰', c: 1, cd: 0, p: 1.3, e: ['burn'], d: '喷射瑜伽火焰，附加灼烧' },
      { n: '长臂拳', c: 1, cd: 0, p: 1.3, e: ['pierce'], d: '伸缩长臂，穿透防御' },
      { n: '瑜伽冥想', c: 0, cd: 2, p: 0, e: ['heal', 'defUp'], d: '漂浮冥想，回复并强化防御' },
      { n: '瑜伽灾难', c: 2, cd: 3, p: 0.85, e: ['multi', 'drainSuper'], d: '连环长臂，削减对手能量' },
      { n: '瑜伽定身', c: 1, cd: 3, p: 1.2, k: 'slow', e: ['slow'], d: '命中后大幅降低对手移动速度' }
    ],
    super: { n: '瑜伽地狱', p: 2.9, e: ['burn', 'unguard'], d: '超必杀 · 瑜伽之火吞没对手' }
  },
  {
    id: 'blanka', name: '布兰卡', en: 'BLANKA', style: '野兽之力', tag: '速攻', kanji: '兽电', hue: 110,
    hp: 104, atk: 11, def: 9, spd: 9,
    skills: [
      { n: '雷霆放电', c: 1, cd: 1, p: 1.25, e: ['multi'], d: '电流缠身，两段电击' },
      { n: '野兽滚', c: 1, cd: 0, p: 1.4, e: [], d: '卷成球体高速突进' },
      { n: '丛林突袭', c: 0, cd: 2, p: 1.1, e: ['pierce'], d: '野性抓击，穿透防御' },
      { n: '闪电风暴', c: 2, cd: 3, p: 1.85, e: ['stun'], d: '全身放电，使对手麻痹眩晕' }
    ],
    super: { n: '野生之力', p: 2.9, e: ['multi', 'lifesteal'], d: '超必杀 · 野兽本能全面爆发' }
  },
  {
    id: 'honda', name: 'E.本田', en: 'E.HONDA', style: '相扑', tag: '重装', kanji: '百手', hue: 16,
    hp: 108, atk: 11, def: 12, spd: 5,
    skills: [
      { n: '百手击', c: 0, cd: 1, p: 0.9, e: ['multi'], d: '相扑连掌，两段伤害' },
      { n: '头槌', c: 1, cd: 0, p: 1.55, e: ['pierce'], d: '助跑头槌，穿透防御' },
      { n: '相扑推掌', c: 1, cd: 2, p: 1.4, e: ['driveDrain'], d: '推掌将对手推出场外' },
      { n: '大相扑', c: 2, cd: 3, p: 2.0, e: ['armor'], d: '全身压击并进入霸体' },
      { n: '土俵猛推', c: 1, cd: 2, p: 1.4, k: 'pull', range: 200, e: ['pull', 'driveDrain'], d: '把对手拉至身前并削减 1 格驱动' }
    ],
    super: { n: '富士山崩', p: 3.1, e: ['unguard', 'stun'], d: '超必杀 · 相扑终极压杀' }
  },
  {
    id: 'cammy', name: '嘉米', en: 'CAMMY', style: '暗杀术', tag: '速攻', kanji: '刺杀', hue: 56,
    hp: 86, atk: 11, def: 8, spd: 13,
    skills: [
      { n: '螺旋箭', c: 1, cd: 0, p: 1.35, e: [], d: '空中螺旋踢，速度极快' },
      { n: '加农踢', c: 1, cd: 1, p: 1.5, e: ['execute'], d: '对残血对手追加处决伤害' },
      { n: '疾速突袭', c: 0, cd: 1, p: 0.9, e: ['multi'], d: '快速二连踢' },
      { n: '陷阱伏击', c: 2, cd: 3, p: 1.85, e: ['counter'], d: '伏击并进入反击姿态' }
    ],
    super: { n: '加农打击', p: 3.0, e: ['execute', 'lifesteal'], d: '超必杀 · 暗杀术最终式' }
  },
  {
    id: 'bison', name: '维加', en: 'M.BISON', style: '精神力', tag: '均衡', kanji: '精神', hue: 282,
    hp: 106, atk: 12, def: 10, spd: 8,
    skills: [
      { n: '精神力冲击', c: 1, cd: 0, p: 1.3, e: ['pierce'], d: '精神能量弹，穿透防御' },
      { n: '双膝落', c: 1, cd: 1, p: 1.5, e: [], d: '凌空双膝重压' },
      { n: '精神力护罩', c: 0, cd: 2, p: 0, e: ['shield', 'armor'], d: '精神护罩吸收伤害' },
      { n: '精神爆破', c: 2, cd: 3, p: 1.9, e: ['drainSuper'], d: '引爆精神力，削减对手能量' }
    ],
    super: { n: '精神噩梦', p: 3.1, e: ['unguard', 'drainSuper'], d: '超必杀 · 精神力全面爆发' }
  },
  {
    id: 'vega', name: '巴洛克', en: 'VEGA', style: '爪术', tag: '技巧', kanji: '爪牙', hue: 320,
    hp: 100, atk: 12, def: 9, spd: 13,
    skills: [
      { n: '爪击', c: 0, cd: 0, p: 1.25, e: ['bleed'], d: '钢爪撕裂，造成流血' },
      { n: '空中爪', c: 1, cd: 1, p: 1.7, e: ['pierce'], d: '空中扑击，穿透防御' },
      { n: '蛇形闪避', c: 0, cd: 1, p: 0, e: ['counter', 'defUp'], d: '蛇形身法，进入反击姿态' },
      { n: '血色十字', c: 2, cd: 2, p: 2.1, e: ['bleed'], d: '十字斩，重创并流血' },
      { n: '血色收割', c: 1, cd: 2, p: 1.5, k: 'pull', range: 210, e: ['pull', 'bleed'], d: '爪链拉近对手并造成流血' }
    ],
    super: { n: '血之华尔兹', p: 3.1, e: ['multi', 'bleed'], d: '超必杀 · 华丽而致命的爪舞' }
  },
  {
    id: 'balrog', name: '拜森', en: 'BALROG', style: '拳击', tag: '速攻', kanji: '铁拳', hue: 210,
    hp: 108, atk: 12, def: 9, spd: 8,
    skills: [
      { n: '冲刺直拳', c: 1, cd: 0, p: 1.4, e: [], d: '冲刺重拳，正面压制' },
      { n: '勾拳', c: 1, cd: 1, p: 1.55, e: ['execute'], d: '致命勾拳，处决残血对手' },
      { n: '铁壁防守', c: 0, cd: 2, p: 0, e: ['armor', 'defUp'], d: '拳击护架，减伤并强化防御' },
      { n: '疯狂连拳', c: 2, cd: 3, p: 0.95, e: ['multi'], d: '暴风连拳，两段重击' }
    ],
    super: { n: '疯狂拳击', p: 3.0, e: ['multi', 'execute'], d: '超必杀 · 无尽重拳' }
  },
  {
    id: 'sagat', name: '沙加特', en: 'SAGAT', style: '帝王泰拳', tag: '远程', kanji: '帝王', hue: 36,
    hp: 104, atk: 12, def: 9, spd: 8,
    skills: [
      { n: '虎爪', c: 1, cd: 0, p: 1.3, e: ['bleed'], d: '虎爪撕裂，造成流血' },
      { n: '猛虎踢', c: 1, cd: 1, p: 1.5, e: [], d: '长腿重踢' },
      { n: '虎之高踢', c: 0, cd: 2, p: 1.1, e: ['pierce'], d: '高位膝撞，穿透防御' },
      { n: '猛虎炮', c: 2, cd: 3, p: 1.9, e: ['pierce'], d: '双手猛虎波，穿透防御' }
    ],
    super: { n: '猛虎破坏', p: 3.1, e: ['pierce', 'bleed'], d: '超必杀 · 帝王之怒' }
  },
  {
    id: 'akuma', name: '豪鬼', en: 'AKUMA', style: '修罗道', tag: '均衡', kanji: '修罗', hue: 350,
    hp: 94, atk: 13, def: 8, spd: 10,
    skills: [
      { n: '豪波动拳', c: 1, cd: 0, p: 1.4, e: ['pierce'], d: '暗黑波动，穿透防御' },
      { n: '修罗闪空', c: 1, cd: 1, p: 1.55, e: ['counter'], d: '瞬移反击' },
      { n: '百鬼袭', c: 0, cd: 2, p: 0.95, e: ['multi', 'drainSuper'], d: '空中连袭，削减能量' },
      { n: '恶鬼拳', c: 2, cd: 3, p: 2.0, e: ['lifesteal'], d: '吸取生命的重拳' }
    ],
    super: { n: '瞬狱杀', p: 3.4, e: ['unguard'], d: '超必杀 · 一瞬千击' }
  },
  {
    id: 'sakura', name: '樱', en: 'SAKURA', style: '春日野流', tag: '速攻', kanji: '春日', hue: 332,
    hp: 92, atk: 10, def: 9, spd: 11,
    skills: [
      { n: '春日野波动', c: 1, cd: 0, p: 1.25, e: ['pierce'], d: '小型波动拳，穿透防御' },
      { n: '樱花升龙', c: 1, cd: 1, p: 1.5, e: [], d: '升龙拳，对空强势' },
      { n: '春光脚', c: 0, cd: 1, p: 0.9, e: ['multi'], d: '两段踢击' },
      { n: '花之岚', c: 2, cd: 3, p: 1.85, e: ['multi'], d: '连续技终结，高段伤害' }
    ],
    super: { n: '春一番', p: 2.9, e: ['multi'], d: '超必杀 · 樱花满开连段' }
  },
  {
    id: 'dan', name: '丹', en: 'DAN', style: '最强流', tag: '技巧', kanji: '最强', hue: 300,
    hp: 94, atk: 10, def: 9, spd: 10,
    skills: [
      { n: '最强波动', c: 1, cd: 0, p: 0.9, e: ['pierce', 'superGain'], d: '传说中的弱势波动，但额外补充能量' },
      { n: '最强升龙', c: 1, cd: 1, p: 1.25, e: [], d: '自称最强的升龙拳' },
      { n: '自创拳法', c: 0, cd: 2, p: 0, e: ['heal', 'atkUp'], d: '摆姿势回复体力并提升攻击' },
      { n: '最强连击', c: 2, cd: 3, p: 1.5, e: ['multi'], d: '最强连击，两段伤害' }
    ],
    super: { n: '最强流奥义', p: 2.6, e: ['stun'], d: '超必杀 · 真·最强流奥义（使人眩晕）' }
  },
  {
    id: 'rose', name: '萝丝', en: 'ROSE', style: '灵魂力', tag: '远程', kanji: '灵魂', hue: 270,
    hp: 92, atk: 10, def: 9, spd: 9,
    skills: [
      { n: '灵魂火花', c: 1, cd: 0, p: 1.25, e: ['drainSuper'], d: '灵魂弹，削减对手能量' },
      { n: '灵魂滑步', c: 0, cd: 2, p: 0, e: ['counter', 'defUp'], d: '占卜闪避，进入反击姿态' },
      { n: '灵魂反射', c: 1, cd: 2, p: 0, e: ['shield', 'counter'], d: '灵魂屏障 + 反击准备' },
      { n: '灵魂幻影', c: 2, cd: 3, p: 1.8, e: ['multi', 'drainSuper'], d: '幻影连击，削减能量' },
      { n: '灵魂反射', c: 1, cd: 3, p: 0, k: 'reflect', e: [], d: '1.6 秒内把对手的飞行道具反弹回去' }
    ],
    super: { n: '灵魂幻象', p: 2.8, e: ['pierce', 'drainSuper'], d: '超必杀 · 灵魂之门' }
  },
  {
    id: 'karin', name: '卡琳', en: 'KARIN', style: '贵公子流', tag: '技巧', kanji: '千金', hue: 42,
    hp: 94, atk: 11, def: 9, spd: 11,
    skills: [
      { n: '烈风拳', c: 1, cd: 0, p: 1.3, e: [], d: '掌底冲击' },
      { n: '红莲脚', c: 1, cd: 1, p: 1.45, e: ['multi'], d: '两段玫瑰踢' },
      { n: '贵公子之步', c: 0, cd: 2, p: 0, e: ['atkUp', 'defUp'], d: '华丽步法，攻防同时提升' },
      { n: '紫电拳', c: 2, cd: 3, p: 1.9, e: ['stun'], d: '高压电击拳，眩晕对手' }
    ],
    super: { n: '华丽终结', p: 3.0, e: ['execute'], d: '超必杀 · 千金大小姐的处刑' }
  },
  {
    id: 'mika', name: '彩虹美华', en: 'R.MIKA', style: '摔角', tag: '重装', kanji: '彩虹', hue: 340,
    hp: 110, atk: 11, def: 10, spd: 7,
    skills: [
      { n: '麦克风摔', c: 1, cd: 1, p: 1.85, e: ['unguard'], d: '抓住对手猛摔，无法防御' },
      { n: '彩虹飞踢', c: 1, cd: 0, p: 1.35, e: [], d: '飞跃踢击' },
      { n: '应援', c: 0, cd: 2, p: 0, e: ['heal', 'atkUp'], d: '观众应援，回复并提升攻击' },
      { n: '大回旋摔', c: 2, cd: 3, p: 2.1, e: ['unguard'], d: '大回旋摔投' },
      { n: '大回旋摔', c: 1, cd: 3, p: 2.0, range: 118, throwDist: 172, e: ['unguard', 'throw', 'driveDrain'], d: '回旋抱摔，削减对手 1 格驱动' }
    ],
    super: { n: '彩虹台风', p: 3.1, e: ['unguard', 'multi'], d: '超必杀 · 彩虹台风连摔' }
  },
  {
    id: 'juri', name: '朱莉', en: 'JURI', style: '风水拳', tag: '速攻', kanji: '风水', hue: 292,
    hp: 92, atk: 11, def: 8, spd: 12,
    skills: [
      { n: '风水踢', c: 1, cd: 0, p: 1.3, e: ['bleed'], d: '风车踢，造成流血' },
      { n: '旋风掌', c: 1, cd: 1, p: 1.5, e: [], d: '旋风掌击' },
      { n: '风水眼', c: 0, cd: 2, p: 0, e: ['counter', 'superGain'], d: '观察破绽，反击并补充能量' },
      { n: '千手观音', c: 2, cd: 3, p: 0.85, e: ['multi', 'drainSuper'], d: '高速连踢，削减能量' }
    ],
    super: { n: '风水最终奥义', p: 2.9, e: ['multi', 'bleed'], d: '超必杀 · 风水引擎全开' }
  },
  {
    id: 'seth', name: '赛斯', en: 'SETH', style: '数据复制', tag: '均衡', kanji: '复制', hue: 190,
    hp: 100, atk: 11, def: 10, spd: 9,
    skills: [
      { n: '吸收掌', c: 1, cd: 0, p: 1.25, e: ['lifesteal'], d: '吸取对手体力' },
      { n: '音速冲击', c: 1, cd: 1, p: 1.45, e: ['pierce'], d: '复制音速拳，穿透防御' },
      { n: '数据护盾', c: 0, cd: 2, p: 0, e: ['shield', 'armor'], d: '数据屏障吸收伤害' },
      { n: '螺旋驱动', c: 2, cd: 3, p: 1.85, e: ['driveDrain'], d: '螺旋肘击，削减驱动' }
    ],
    super: { n: '完全吸收', p: 2.9, e: ['lifesteal', 'unguard'], d: '超必杀 · 吸收一切' }
  },
  {
    id: 'abel', name: '阿贝尔', en: 'ABEL', style: '混合格斗', tag: '重装', kanji: '无我', hue: 206,
    hp: 106, atk: 11, def: 11, spd: 7,
    skills: [
      { n: '混合连击', c: 1, cd: 0, p: 1.4, e: [], d: '拳肘膝组合连击' },
      { n: '巨人摔', c: 1, cd: 1, p: 1.9, e: ['unguard'], d: '强力摔投，无法防御' },
      { n: '铁壁', c: 0, cd: 2, p: 0, e: ['armor', 'defUp'], d: '硬抗，减伤并强化防御' },
      { n: '猛牛冲撞', c: 2, cd: 3, p: 2.0, e: ['stun'], d: '冲撞使对手眩晕' },
      { n: '巨人摔', c: 1, cd: 3, p: 2.1, range: 120, throwDist: 186, e: ['unguard', 'throw'], d: '巨人摔，把对手抛到身后' }
    ],
    super: { n: '无我之拳', p: 3.0, e: ['unguard'], d: '超必杀 · 舍弃一切的拳' }
  },
  {
    id: 'viper', name: 'C.毒蛇', en: 'C.VIPER', style: '战术格斗', tag: '技巧', kanji: '毒蛇', hue: 160,
    hp: 94, atk: 11, def: 9, spd: 11,
    skills: [
      { n: '雷霆之拳', c: 1, cd: 0, p: 1.3, e: ['burn'], d: '电热拳，附加灼烧' },
      { n: '烈焰踢', c: 1, cd: 1, p: 1.5, e: ['burn'], d: '火焰踢击' },
      { n: '战术回避', c: 0, cd: 2, p: 0, e: ['counter', 'armor'], d: '战术闪避，反击并减伤' },
      { n: '光学迷彩', c: 2, cd: 3, p: 0, e: ['atkUp', 'shield'], d: '隐身蓄势，强化攻击并加护盾' }
    ],
    super: { n: '燃烧雷霆', p: 2.9, e: ['burn', 'multi'], d: '超必杀 · 雷霆烈焰' }
  },
  {
    id: 'rufus', name: '鲁弗斯', en: 'RUFUS', style: '重量级', tag: '重装', kanji: '重量', hue: 50,
    hp: 114, atk: 10, def: 11, spd: 6,
    skills: [
      { n: '猛击突进', c: 1, cd: 0, p: 1.4, e: [], d: '体重压制突进' },
      { n: '空中重击', c: 1, cd: 1, p: 1.55, e: [], d: '空中膝撞' },
      { n: '重量防守', c: 0, cd: 2, p: 0, e: ['armor', 'defUp'], d: '厚实脂肪减伤' },
      { n: '汉堡之力', c: 2, cd: 3, p: 0, e: ['heal', 'regen'], d: '吃汉堡回复体力，持续回血' }
    ],
    super: { n: '重量级轰炸', p: 3.1, e: ['stun'], d: '超必杀 · 体重量级轰炸' }
  },
  {
    id: 'fuerte', name: '埃尔·福尔特', en: 'EL FUERTE', style: '疾跑', tag: '速攻', kanji: '疾风', hue: 26,
    hp: 100, atk: 11, def: 8, spd: 12,
    skills: [
      { n: '疾跑突袭', c: 1, cd: 0, p: 1.3, e: [], d: '高速冲刺攻击' },
      { n: '虎式飞踢', c: 1, cd: 1, p: 1.5, e: ['execute'], d: '飞踢处决残血对手' },
      { n: '烹饪灵感', c: 0, cd: 2, p: 0, e: ['heal', 'atkUp'], d: '灵感料理回复并提升攻击' },
      { n: '龙卷风摔', c: 2, cd: 3, p: 1.95, e: ['unguard'], d: '高速摔投' },
      { n: '龙卷风摔', c: 1, cd: 2, p: 1.9, range: 124, throwDist: 168, e: ['unguard', 'throw'], d: '疾跑抓取后旋风摔投' }
    ],
    super: { n: '超级墨西哥摔', p: 3.0, e: ['unguard'], d: '超必杀 · 摔角大绝' }
  },
  {
    id: 'cody', name: '科迪', en: 'CODY', style: '街头格斗', tag: '均衡', kanji: '街头', hue: 220,
    hp: 100, atk: 11, def: 9, spd: 9,
    skills: [
      { n: '犯罪连击', c: 1, cd: 0, p: 1.35, e: ['bleed'], d: '街头连击，造成流血' },
      { n: '碎石拳', c: 1, cd: 1, p: 1.6, e: [], d: '碎石重拳' },
      { n: '铁链防御', c: 0, cd: 2, p: 0, e: ['shield', 'counter'], d: '甩链防御并准备反击' },
      { n: '监狱暴动', c: 2, cd: 3, p: 2.0, e: ['stun'], d: '暴动冲拳，眩晕对手' },
      { n: '铁链拖拽', c: 1, cd: 2, p: 1.1, k: 'pull', range: 230, e: ['pull', 'stun'], d: '远距离铁链把对手拉到身前' }
    ],
    super: { n: '最终罪犯', p: 3.0, e: ['unguard', 'execute'], d: '超必杀 · 罪犯之王' }
  },
  {
    id: 'guy', name: '盖伊', en: 'GUY', style: '忍术', tag: '速攻', kanji: '疾影', hue: 150,
    hp: 94, atk: 10, def: 9, spd: 12,
    skills: [
      { n: '疾影拳', c: 1, cd: 0, p: 1.3, e: [], d: '影一般的高速拳' },
      { n: '隼踢', c: 1, cd: 1, p: 1.45, e: ['multi'], d: '两段隼踢' },
      { n: '忍者步伐', c: 0, cd: 2, p: 0, e: ['counter', 'atkUp'], d: '忍者步法，反击并提升攻击' },
      { n: '疾风连斩', c: 2, cd: 3, p: 0.85, e: ['multi', 'bleed'], d: '高速斩击，附加流血' },
      { n: '影分身·背袭', c: 2, cd: 3, p: 2.2, k: 'teleport', e: ['unguard'], d: '瞬移到对手背后发动不可防御的背袭' }
    ],
    super: { n: '影分身术', p: 2.9, e: ['multi'], d: '超必杀 · 分身连击' }
  },
  {
    id: 'ibuki', name: '伊吹', en: 'IBUKI', style: '忍术', tag: '技巧', kanji: '忍法', hue: 250,
    hp: 94, atk: 11, def: 8, spd: 13,
    skills: [
      { n: '苦无投掷', c: 0, cd: 0, p: 1.05, e: ['bleed'], d: '远程苦无，造成流血' },
      { n: '疾风踢', c: 1, cd: 1, p: 1.45, e: [], d: '高速踢击' },
      { n: '忍法替身', c: 0, cd: 2, p: 0, e: ['counter', 'cleanse'], d: '替身术，反击并净化负面状态' },
      { n: '风魔手里剑', c: 2, cd: 3, p: 1.8, e: ['multi'], d: '巨大手里剑连投' },
      { n: '瞬身苦无', c: 1, cd: 3, p: 1.8, k: 'teleport', e: ['bleed'], d: '瞬身至背后割击，造成流血' }
    ],
    super: { n: '忍法·千鸟', p: 2.8, e: ['multi', 'bleed'], d: '超必杀 · 千鸟乱舞' }
  },
  {
    id: 'makoto', name: '真琴', en: 'MAKOTO', style: '空手道', tag: '重装', kanji: '灭杀', hue: 100,
    hp: 102, atk: 12, def: 9, spd: 8,
    skills: [
      { n: '灭杀正拳', c: 1, cd: 1, p: 1.55, e: [], d: '全力正拳' },
      { n: '疾风冲拳', c: 1, cd: 0, p: 1.45, e: [], d: '冲身正拳' },
      { n: '空手之魂', c: 0, cd: 2, p: 0, e: ['atkUp', 'armor'], d: '气势提升攻击并获得霸体' },
      { n: '究极正拳', c: 2, cd: 3, p: 2.2, e: ['stun'], d: '究极一击，眩晕对手' }
    ],
    super: { n: '灭杀奥义', p: 3.2, e: [], d: '超必杀 · 灭杀奥义' }
  },
  {
    id: 'deejay', name: '迪杰', en: 'DEE JAY', style: '节奏踢拳', tag: '远程', kanji: '节奏', hue: 180,
    hp: 100, atk: 10, def: 9, spd: 10,
    skills: [
      { n: '节奏拳', c: 0, cd: 1, p: 0.9, e: ['multi'], d: '节奏二连拳' },
      { n: '双旋踢', c: 1, cd: 0, p: 1.4, e: [], d: '旋转双踢' },
      { n: '舞台魅力', c: 0, cd: 2, p: 0, e: ['heal', 'atkUp'], d: '舞台演出，回复并提升攻击' },
      { n: '音波轰炸', c: 2, cd: 3, p: 0.9, e: ['multi', 'drainSuper'], d: '音波连击，削减能量' }
    ],
    super: { n: '狂欢节', p: 2.9, e: ['multi', 'heal'], d: '超必杀 · 狂欢节连段' }
  },
  {
    id: 'hawk', name: 'T.霍克', en: 'T.HAWK', style: '战斧', tag: '重装', kanji: '战斧', hue: 18,
    hp: 112, atk: 12, def: 10, spd: 6,
    skills: [
      { n: '战斧冲撞', c: 1, cd: 0, p: 1.5, e: [], d: '战斧式冲撞' },
      { n: '空投摔', c: 1, cd: 1, p: 1.95, e: ['unguard'], d: '高空摔投，无法防御' },
      { n: '大地守护', c: 0, cd: 2, p: 0, e: ['armor', 'defUp'], d: '大地之力减伤' },
      { n: '鹰之俯冲', c: 2, cd: 3, p: 2.0, e: ['stun'], d: '俯冲重击，眩晕对手' },
      { n: '空投摔', c: 1, cd: 3, p: 2.0, range: 112, throwDist: 152, e: ['unguard', 'throw', 'stun'], d: '战斧空投，摔落后眩晕' }
    ],
    super: { n: '大地之怒', p: 3.1, e: ['unguard'], d: '超必杀 · 大地之怒' }
  },
  {
    id: 'feilong', name: '飞龙', en: 'FEI LONG', style: '截拳道', tag: '速攻', kanji: '炎龙', hue: 10,
    hp: 98, atk: 11, def: 9, spd: 10,
    skills: [
      { n: '烈火拳', c: 1, cd: 0, p: 1.3, e: ['burn'], d: '烈焰连拳，附加灼烧' },
      { n: '龙踢', c: 1, cd: 1, p: 1.5, e: [], d: '腾空龙踢' },
      { n: '截拳之道', c: 0, cd: 2, p: 0, e: ['counter', 'atkUp'], d: '截击反击并提升攻击' },
      { n: '烈焰连舞', c: 2, cd: 3, p: 0.85, e: ['multi', 'burn'], d: '烈焰连舞，附加灼烧' }
    ],
    super: { n: '炎龙乱舞', p: 2.9, e: ['multi', 'burn'], d: '超必杀 · 炎龙乱舞' }
  },
  {
    id: 'adon', name: '阿顿', en: 'ADON', style: '泰拳', tag: '速攻', kanji: '碎骨', hue: 64,
    hp: 94, atk: 12, def: 7, spd: 12,
    skills: [
      { n: '碎骨踢', c: 1, cd: 0, p: 1.45, e: [], d: '低扫碎骨踢' },
      { n: '虎牙拳', c: 1, cd: 1, p: 1.55, e: ['execute'], d: '虎牙重拳，处决残血' },
      { n: '泰拳架势', c: 0, cd: 2, p: 0, e: ['atkUp', 'counter'], d: '泰拳架势，攻击提升并反击' },
      { n: '灭杀连踢', c: 2, cd: 3, p: 0.9, e: ['multi'], d: '连环膝踢' }
    ],
    super: { n: '阿顿之牙', p: 3.0, e: ['execute'], d: '超必杀 · 撕咬之牙' }
  },
  {
    id: 'nash', name: '纳什', en: 'NASH', style: '特工格斗', tag: '均衡', kanji: '音速', hue: 186,
    hp: 96, atk: 11, def: 10, spd: 10,
    skills: [
      { n: '音速爆击', c: 1, cd: 0, p: 1.35, e: [], d: '音速拳击' },
      { n: '音速突袭', c: 1, cd: 1, p: 1.5, e: [], d: '音速突进' },
      { n: '特工防卫', c: 0, cd: 2, p: 0, e: ['shield', 'counter'], d: '特工防御并准备反击' },
      { n: '正义之拳', c: 2, cd: 3, p: 1.9, e: ['driveDrain'], d: '正义重拳，削减驱动' }
    ],
    super: { n: '音速终结', p: 2.9, e: ['pierce', 'stun'], d: '超必杀 · 音速终结' }
  },
  {
    id: 'urien', name: '尤里安', en: 'URIEN', style: '雷光', tag: '远程', kanji: '雷光', hue: 260,
    hp: 104, atk: 12, def: 10, spd: 8,
    skills: [
      { n: '雷光拳', c: 1, cd: 0, p: 1.35, e: ['pierce'], d: '雷光拳，穿透防御' },
      { n: '雷霆踢', c: 1, cd: 1, p: 1.5, e: [], d: '雷霆踢击' },
      { n: '雷光护甲', c: 0, cd: 2, p: 0, e: ['armor', 'defUp'], d: '雷光护甲减伤' },
      { n: '雷神之怒', c: 2, cd: 3, p: 2.0, e: ['stun'], d: '雷神之怒，眩晕对手' }
    ],
    super: { n: '雷霆审判', p: 3.1, e: ['unguard'], d: '超必杀 · 雷霆审判' }
  },
  {
    id: 'elena', name: '伊莲娜', en: 'ELENA', style: '治愈之风', tag: '技巧', kanji: '治愈', hue: 120,
    hp: 96, atk: 9, def: 10, spd: 11,
    skills: [
      { n: '治愈之风', c: 0, cd: 2, p: 0, e: ['heal', 'regen'], d: '回复体力并持续回血' },
      { n: '长腿踢', c: 1, cd: 0, p: 1.35, e: [], d: '长腿踢击' },
      { n: '治愈之舞', c: 1, cd: 2, p: 0, e: ['heal', 'cleanse'], d: '治愈之舞，净化负面状态' },
      { n: '自然之怒', c: 2, cd: 3, p: 1.85, e: ['multi'], d: '自然之力两段连击' }
    ],
    super: { n: '大地祝福', p: 2.4, e: ['heal', 'regen', 'armor'], d: '超必杀 · 大地祝福，回血并获得霸体' }
  },
  {
    id: 'luke', name: '卢克', en: 'LUKE', style: '现代格斗', tag: '均衡', kanji: '冲击', hue: 214,
    hp: 100, atk: 11, def: 10, spd: 9,
    skills: [
      { n: '冲击拳', c: 1, cd: 0, p: 1.35, e: [], d: '现代冲击拳' },
      { n: '沙袋连击', c: 1, cd: 1, p: 0.95, e: ['multi'], d: '沙袋二连击' },
      { n: '现代防守', c: 0, cd: 2, p: 0, e: ['armor', 'counter'], d: '现代防守，减伤并反击' },
      { n: '冲击弹', c: 2, cd: 3, p: 1.9, e: ['pierce', 'driveDrain'], d: '冲击弹，穿透并削驱动' }
    ],
    super: { n: '终极冲击', p: 3.0, e: ['execute'], d: '超必杀 · 终极冲击' }
  },
  {
    id: 'jamie', name: '杰米', en: 'JAMIE', style: '醉拳', tag: '技巧', kanji: '醉拳', hue: 168,
    hp: 110, atk: 12, def: 11, spd: 13, superStunResist: 0.5,
    skills: [
      { n: '醉拳连击', c: 0, cd: 1, p: 1.15, e: ['multi'], d: '醉步二连击，出手更快' },
      { n: '烈酒之拳', c: 1, cd: 0, p: 1.75, e: [], d: '烈酒强化拳，击退更远' },
      { n: '饮酒', c: 0, cd: 1, p: 0, e: ['atkUp', 'defUp', 'heal'], d: '饮酒提升攻防并回复体力' },
      { n: '醉龙拳', c: 2, cd: 2, p: 2.2, e: ['stun'], d: '醉龙拳，眩晕对手' },
      { n: '过肩摔', c: 1, cd: 2, p: 2.05, range: 134, throwDist: 178, e: ['unguard', 'throw', 'driveDrain'], d: '大范围抓取，过肩摔到身后，无视防御并削减 1 格驱动' }
    ],
    super: { n: '醉龙奥义', p: 3.4, e: ['unguard', 'lifesteal'], d: '超必杀 · 醉龙奥义', anim: 'drunken' },
    burst: { n: '醉龙觉醒', dur: 12 }
  },
  {
    id: 'yuxiangwei', name: '余祥伪', en: 'CHOUCHOU', style: '臭气格斗 · 臭臭', tag: '技巧', kanji: '臭', hue: 78,
    hp: 104, atk: 12, def: 11, spd: 12,
    skills: [
      { n: '臭气连打', c: 0, cd: 0, p: 1.5, e: ['multi'], d: '贴身连打，带起一阵臭气' },
      { n: '隔夜袜弹', c: 1, cd: 2, p: 1.6, k: 'slow', e: ['slow'], d: '扔出隔夜袜，命中后对手被熏得减速' },
      { n: '王从天降', c: 2, cd: 3, p: 2.6, k: 'dive', range: 150, e: ['unguard', 'stun'], d: '最多滞空 5 秒，可左右控制落点（地面显示预落点）；按跳跃键立即向下重击，落地范围伤害并眩晕' },
      { n: '臭屁云', c: 1, cd: 2, p: 1.9, e: ['burn', 'driveDrain'], d: '臭气云持续灼伤，并削减 1 格驱动' },
      { n: '臭气背摔', c: 1, cd: 3, p: 2.3, range: 124, throwDist: 185, e: ['unguard', 'throw', 'stun'], d: '抓取后把对手熏晕并摔到身后' }
    ],
    super: { n: '万臭归宗', p: 3.8, e: ['unguard', 'slow'], d: '超必杀 · 全场臭气爆发，命中后减速' }
  },
  {
    id: 'zhengguyuan', name: '正骨元', en: 'XIAO ZHENG', style: '正骨推拿 · 小证', tag: '重装', kanji: '正骨', hue: 42,
    hp: 114, atk: 13, def: 12, spd: 9,
    skills: [
      { n: '正骨推拿', c: 0, cd: 0, p: 1.4, e: ['driveDrain'], d: '推拿手法压制，削减对手 1 格驱动' },
      { n: '颈椎复位', c: 1, cd: 1, p: 1.7, e: ['stun'], d: '一记颈椎复位，命中后眩晕' },
      { n: '关节锁定', c: 2, cd: 2, p: 2.1, e: ['unguard', 'stun'], d: '锁住关节，无视防御并眩晕' },
      { n: '正骨铁壁', c: 0, cd: 2, p: 0, e: ['armor', 'defUp', 'regen'], d: '绷紧筋骨，短时间减伤并持续回血' },
      { n: '骨裂连击', c: 1, cd: 1, p: 1.7, e: ['multi', 'bleed'], d: '连续按击，造成流血' }
    ],
    super: { n: '全身正骨', p: 3.2, e: ['unguard', 'stun'], d: '超必杀 · 从头到脚的正骨连打' }
  },
  {
    id: 'haokedong', name: '豪轲栋', en: 'HAO KEDONG', style: '全能霸王流 · T0', tag: '均衡', kanji: '霸王', hue: 268,
    hp: 118, atk: 14, def: 13, spd: 14,
    skills: [
      { n: '霸王拳', c: 1, cd: 0, p: 3.0, e: ['pierce'], d: '穿透防御的霸王重拳（T0 强化伤害）' },
      { n: '天龙脚', c: 1, cd: 1, p: 2.7, e: ['counter'], d: '对空升天脚，命中后进入反击姿态' },
      { n: '全能架势', c: 0, cd: 1, p: 0, e: ['atkUp', 'defUp', 'armor', 'regen'], d: '同时提升攻防、减伤并持续回复' },
      { n: '破界一击', c: 2, cd: 1, p: 3.5, e: ['unguard', 'stun'], d: '无视格挡的一击，命中眩晕' },
      { n: '影分身·乱舞', c: 1, cd: 1, p: 3.2, k: 'multi', hits: 3, range: 140, e: ['unguard', 'bleed'], d: '召出两道影分身围杀，三段斩击并造成流血' }
    ],
    super: { n: '霸者天临', p: 5.0, e: ['unguard', 'lifesteal', 'stun'], d: '超必杀 · 霸者天临，无视防御、吸血并眩晕' },
    burst: { n: '霸者降临', dur: 12 }
  },
  {
    id: 'shenjishuai', name: '沈吉帅', en: 'SHEN JISHUAI', style: '篮球肘击流 · 肘王', tag: '均衡', kanji: '篮', hue: 205,
    hp: 106, atk: 13, def: 11, spd: 13,
    skills: [
      { n: '肘击', c: 0, cd: 0, p: 1.5, e: ['pierce'], d: '贴身重肘，穿透部分防御' },
      { n: '垫脚', c: 0, cd: 1, p: 1.3, e: ['slow', 'driveDrain'], d: '一脚踩住对手脚背，减速并削减 1 格驱动' },
      { n: '转身勾手', c: 1, cd: 2, p: 2.1, e: ['unguard'], d: '背身转身勾手，无视防御' },
      { n: '变向突破', c: 0, cd: 2, p: 0, e: ['atkUp', 'armor'], d: '体前变向过人，提升攻击并短暂霸体' },
      { n: '向前肘击', c: 1, cd: 2, p: 2.4, k: 'elbow', e: ['unguard', 'stun'], d: '向前顶肘，把对手肘飞出去并眩晕' }
    ],
    super: { n: '压哨绝杀', p: 3.3, e: ['pierce', 'stun'], d: '超必杀 · 把对手拉进投篮场比投篮，双方各自按键控制出手时机，我先命中则重创对手，对手先命中则我大量回血' }
  },
  {
    id: 'zouyuetian', name: '揍月田', en: 'ZOU YUETIAN', style: '蟾蜍格斗 · 蟾蜍', tag: '技巧', kanji: '蟾', hue: 118,
    hp: 112, atk: 13, def: 11, spd: 10,
    skills: [
      { n: '吐口水', c: 1, cd: 1, p: 1.9, k: 'projectile', e: ['slow'], d: '吐出粘稠口水，命中后减速' },
      { n: '长舌抽击', c: 1, cd: 2, p: 2.2, k: 'pull', range: 230, e: ['unguard'], d: '长舌远距离卷住对手，拉到身前' },
      { n: '蛤蟆跳', c: 1, cd: 2, p: 2.1, e: ['armor', 'stun'], d: '蛤蟆式跃起压击，带霸体并眩晕' },
      { n: '剧毒口水', c: 1, cd: 3, p: 2.0, k: 'projectile', e: ['burn', 'slow'], d: '剧毒口水，持续灼伤并减速' },
      { n: '蹬腿', c: 1, cd: 2, p: 2.7, e: ['stun'], d: '蟾蜍蹬腿，命中眩晕' }
    ],
    super: { n: '万蟾朝宗', p: 3.9, e: ['unguard', 'slow'], d: '超必杀 · 万蟾齐鸣' },
    burst: { n: '蟾蜍真身', dur: 12 }
  },
  {
    id: 'weidaishushu', name: '胃袋叔叔', en: 'UNCLE STOMACH', style: '大胃格斗 · 胃袋', tag: '重装', kanji: '胃', hue: 28,
    hp: 116, atk: 13, def: 12, spd: 6,
    skills: [
      { n: '肚皮顶', c: 0, cd: 1, p: 1.6, e: ['armor'], d: '挺着肚子硬顶过去，带霸体' },
      { n: '大胃吞噬', c: 2, cd: 3, p: 1.7, e: ['lifesteal', 'driveDrain'], d: '一口吞下攻击并回血，削对手 1 格驱动' },
      { n: '饱嗝冲击', c: 1, cd: 2, p: 1.3, k: 'projectile', e: ['slow'], d: '打出带酸味的饱嗝气团' },
      { n: '滚地肉弹', c: 2, cd: 3, p: 2.0, e: ['armor', 'unguard'], d: '缩成肉球滚撞，破防' },
      { n: '压顶屁股', c: 1, cd: 3, p: 2.1, e: ['unguard', 'stun'], d: '屁股坐压，命中眩晕' }
    ],
    super: { n: '无限胃口', p: 3.3, e: ['lifesteal', 'unguard'], d: '超必杀 · 把对手连人带气一起吃下' }
  },
  {
    id: 'zhangyichen', name: '章以琛', en: 'ZHANG YICHEN', style: '足球格斗 · 足球', tag: '技巧', kanji: '球', hue: 195,
    hp: 106, atk: 14, def: 11, spd: 14,
    skills: [
      { n: '抽射', c: 1, cd: 1, p: 2.4, k: 'projectile', e: ['pierce'], d: '把足球抽射出去，穿透部分防御' },
      { n: '倒钩', c: 1, cd: 2, p: 2.4, e: ['counter', 'unguard'], d: '倒挂金钩，对空反击并破防' },
      { n: '盘带过人', c: 0, cd: 2, p: 0, e: ['atkUp', 'armor'], d: '连续盘带，提升攻击力并短暂霸体' },
      { n: '任意球', c: 2, cd: 3, p: 2.9, k: 'projectile', e: ['stun'], d: '弧线任意球，命中眩晕' },
      { n: '滑铲', c: 1, cd: 2, p: 2.4, e: ['slow', 'driveDrain', 'unguard'], d: '贴地滑铲，破防、减速并削减 1 格驱动' }
    ],
    super: { n: '世界波', p: 3.9, e: ['pierce', 'stun'], d: '超必杀 · 凌空世界波' }
  },
  {
    id: 'naruto', name: '鸣人', en: 'NARUTO', style: '漩涡流忍术 · 九尾', tag: '均衡', kanji: '螺旋', hue: 30,
    hp: 106, atk: 13, def: 10, spd: 12,
    skills: [
      { n: '螺旋丸', c: 1, cd: 0, p: 2.1, e: ['pierce'], d: '手中凝聚查克拉球正面推击，穿透部分防御' },
      { n: '影分身之术', c: 0, cd: 2, p: 0, e: ['atkUp', 'counter'], d: '召出影分身协同作战，攻击提升并进入反击姿态' },
      { n: '影分身连弹', c: 1, cd: 1, p: 1.9, e: ['multi'], d: '影分身从两侧夹击，两段连打' },
      { n: '九尾查克拉', c: 0, cd: 2, p: 0, e: ['armor', 'regen', 'atkUp'], d: '借用九尾查克拉，减伤、回血并提升攻击' },
      { n: '大玉螺旋丸', c: 2, cd: 3, p: 2.6, e: ['unguard', 'stun'], d: '巨型螺旋丸碾压，无视格挡并眩晕' }
    ],
    super: { n: '螺旋手里剑', p: 3.5, e: ['pierce', 'stun'], d: '超必杀 · 风遁螺旋手里剑，穿透并眩晕' }
  },
  {
    id: 'sasuke', name: '佐助', en: 'SASUKE', style: '宇智波流忍术 · 写轮眼', tag: '速攻', kanji: '千鸟', hue: 265,
    hp: 100, atk: 13, def: 10, spd: 13,
    skills: [
      { n: '千鸟', c: 1, cd: 1, p: 2.0, e: ['pierce'], d: '雷遁查克拉聚于掌中突刺，穿透部分防御' },
      { n: '豪火球之术', c: 1, cd: 0, p: 1.8, k: 'projectile', e: ['burn'], d: '吐出巨大火球，命中后持续灼烧' },
      { n: '狮子连弹', c: 0, cd: 1, p: 1.0, e: ['multi'], d: '空中连续踢击，两段伤害' },
      { n: '写轮眼', c: 0, cd: 2, p: 0, e: ['counter', 'atkUp'], d: '看破对手动作，进入反击姿态并提升攻击' },
      { n: '天照', c: 2, cd: 3, p: 2.5, e: ['unguard', 'burn'], d: '黑炎燃起，无视格挡并附加灼烧' }
    ],
    super: { n: '麒麟', p: 3.5, e: ['pierce', 'stun'], d: '超必杀 · 引落天雷麒麟，穿透并眩晕' }
  },
  {
    id: 'haruno', name: '小樱', en: 'SAKURA', style: '怪力医疗忍术 · 百豪', tag: '重装', kanji: '怪力', hue: 335,
    hp: 112, atk: 13, def: 12, spd: 10,
    skills: [
      { n: '怪力拳', c: 1, cd: 0, p: 2.2, e: ['unguard'], d: '灌入查克拉的重拳，无视格挡' },
      { n: '樱花冲', c: 1, cd: 1, p: 1.8, e: ['pierce'], d: '压低身体向前冲拳，穿透部分防御' },
      { n: '医疗忍术', c: 0, cd: 2, p: 0, e: ['heal', 'regen'], d: '掌仙术回复体力并持续治疗' },
      { n: '替身术', c: 0, cd: 2, p: 0, e: ['counter', 'defUp'], d: '以替身木避开攻击，反击并强化防御' },
      { n: '百豪·裂地拳', c: 2, cd: 3, p: 2.6, e: ['unguard', 'stun'], d: '百豪解放的一拳砸裂地面，破防并眩晕' }
    ],
    super: { n: '百豪·樱花冲击', p: 3.4, e: ['unguard', 'heal'], d: '超必杀 · 百豪全开连续重拳并回复体力' }
  },
  {
    id: 'kakashi', name: '卡卡西', en: 'KAKASHI', style: '拷贝忍者 · 雷切', tag: '技巧', kanji: '雷切', hue: 205,
    hp: 100, atk: 12, def: 11, spd: 12,
    skills: [
      { n: '雷切', c: 1, cd: 1, p: 2.1, e: ['pierce'], d: '雷遁贯穿手，穿透部分防御' },
      { n: '水龙弹之术', c: 1, cd: 0, p: 1.8, k: 'projectile', e: ['pierce'], d: '水龙咆哮冲出，远程穿透' },
      { n: '土流壁', c: 0, cd: 2, p: 0, e: ['shield', 'defUp'], d: '升起土墙防御，获得护盾并强化防御' },
      { n: '写轮眼', c: 0, cd: 2, p: 0, e: ['counter', 'atkUp'], d: '复制对手动作，反击并提升攻击' },
      { n: '瞬身雷切', c: 2, cd: 3, p: 2.4, k: 'teleport', e: ['unguard'], d: '瞬身到对手背后以雷切贯穿，无法格挡' }
    ],
    super: { n: '雷遁·雷兽追牙', p: 3.5, e: ['pierce', 'stun'], d: '超必杀 · 雷犬追踪撕咬，穿透并眩晕' }
  },
  {
    id: 'gaara', name: '我爱罗', en: 'GAARA', style: '砂隐忍术 · 守鹤', tag: '远程', kanji: '砂', hue: 38,
    hp: 108, atk: 12, def: 13, spd: 9,
    skills: [
      { n: '砂手里剑', c: 1, cd: 0, p: 1.7, k: 'projectile', e: ['pierce'], d: '砂砾凝成手里剑射出，穿透部分防御' },
      { n: '砂缚柩', c: 1, cd: 2, p: 2.0, k: 'pull', range: 220, e: ['unguard'], d: '砂流远距离缠住对手并拉到身前，无视格挡' },
      { n: '砂之盾', c: 0, cd: 2, p: 0, e: ['shield', 'armor', 'defUp'], d: '自动砂盾护体，获得护盾、霸体与防御强化' },
      { n: '砂瀑送葬', c: 2, cd: 2, p: 2.4, e: ['unguard'], d: '巨量砂流压顶，无视格挡' },
      { n: '砂分身', c: 0, cd: 2, p: 0, e: ['counter', 'defUp'], d: '砂分身诱敌，进入反击姿态并强化防御' }
    ],
    super: { n: '砂瀑大葬', p: 3.5, e: ['unguard', 'stun'], d: '超必杀 · 砂海吞没对手，破防并眩晕' }
  },
  {
    id: 'hinata', name: '雏田', en: 'HINATA', style: '日向柔拳 · 白眼', tag: '技巧', kanji: '柔拳', hue: 250,
    hp: 98, atk: 12, def: 10, spd: 13,
    skills: [
      { n: '柔拳', c: 0, cd: 0, p: 1.35, e: ['driveDrain'], d: '点穴柔拳，削减对手 1 格驱动' },
      { n: '八卦六十四掌', c: 1, cd: 1, p: 1.1, hits: 4, e: ['multi'], d: '八卦掌连续点穴，四段伤害' },
      { n: '白眼', c: 0, cd: 2, p: 0, e: ['atkUp', 'counter'], d: '开启白眼洞察经络，攻击提升并反击' },
      { n: '柔拳·空掌', c: 1, cd: 2, p: 1.9, k: 'projectile', e: ['driveDrain'], d: '隔空打出柔拳掌力，削减驱动' },
      { n: '八卦·破山击', c: 2, cd: 3, p: 2.7, e: ['unguard', 'stun'], d: '双掌全力推出，破防并眩晕' }
    ],
    super: { n: '八卦·六十四掌·终', p: 3.4, e: ['unguard', 'driveDrain'], d: '超必杀 · 完整八卦掌连击，破防并削驱动' }
  },
  {
    id: 'obito', name: '带土', en: 'OBITO', style: '神威 · 写轮眼', tag: '技巧', kanji: '神威', hue: 14,
    hp: 102, atk: 13, def: 10, spd: 12,
    skills: [
      { n: '神威', c: 1, cd: 1, p: 2.0, k: 'teleport', e: ['unguard'], d: '把自己转入神威空间并绕到对手身后突袭，无视格挡' },
      { n: '火遁·豪火球之术', c: 1, cd: 0, p: 1.8, k: 'projectile', e: ['burn'], d: '吐出巨大火球，命中后持续灼烧' },
      { n: '写轮眼', c: 0, cd: 2, p: 0, e: ['counter', 'atkUp'], d: '以写轮眼看破动作，进入反击姿态并提升攻击' },
      { n: '木遁·树界降诞', c: 2, cd: 2, p: 2.3, e: ['unguard', 'stun'], d: '召唤巨木困住对手，破防并眩晕' },
      { n: '求道玉', c: 2, cd: 3, p: 2.5, k: 'projectile', e: ['pierce'], d: '掷出黑色求道玉，穿透部分防御' }
    ],
    super: { n: '神威·空间斩', p: 3.5, e: ['unguard', 'stun'], d: '超必杀 · 将对手拖入神威空间斩击，破防并眩晕' }
  },
  {
    id: 'jinzhengya', name: '津怔昊', en: 'SILENCE', style: '暗影快攻 · 沉默', tag: '速攻', kanji: '默', hue: 190,
    hp: 100, atk: 14, def: 10, spd: 14,
    skills: [
      { n: '无声突袭', c: 1, cd: 1, p: 2.0, k: 'teleport', e: ['unguard'], d: '瞬身贴近对手起手，无法格挡，适合快速抢攻' },
      { n: '碎影连打', c: 0, cd: 1, p: 1.0, hits: 3, e: ['multi'], d: '三段高速拳脚，衔接普攻压制' },
      { n: '封喉', c: 1, cd: 2, p: 1.6, k: 'slow', e: ['slow', 'driveDrain'], d: '短距离锁喉，减速并削减 1 格驱动' },
      { n: '静默架势', c: 0, cd: 2, p: 0, e: ['counter', 'atkUp'], d: '沉入静默，进入反击姿态并提升攻击' },
      { n: '终式·寂灭', c: 2, cd: 3, p: 2.5, e: ['unguard', 'stun'], d: '贴身终结连段，破防并眩晕' }
    ],
    super: { n: '无声终结', p: 3.4, e: ['pierce', 'stun'], d: '超必杀 · 从视野盲区切入的沉默处决' }
  },
  {
    id: 'zhoutianci', name: '洲甜刺', en: 'GUARD', style: '防控反击 · 甜刺', tag: '重装', kanji: '防', hue: 330,
    hp: 108, atk: 11, def: 14, spd: 9,
    skills: [
      { n: '防控屏障', c: 0, cd: 2, p: 0, e: ['shield', 'defUp'], d: '展开防控屏障，获得护盾并强化防御' },
      { n: '甜刺反击', c: 1, cd: 1, p: 1.4, e: ['counter', 'driveDrain'], d: '架开攻击后反刺，并削减对手驱动' },
      { n: '封锁线', c: 1, cd: 0, p: 1.5, k: 'projectile', e: ['slow'], d: '远程封锁弹，命中后降低对手移速' },
      { n: '反制擒拿', c: 1, cd: 2, p: 2.0, e: ['unguard', 'stun'], d: '近身反制擒拿，破防并眩晕' },
      { n: '全域防控', c: 2, cd: 3, p: 0, e: ['shield', 'armor', 'regen'], d: '短时间全防守护体，减伤并持续回复' }
    ],
    super: { n: '绝对防控', p: 2.8, e: ['unguard', 'heal', 'armor'], d: '超必杀 · 防反成功后回复体力并反击' }
  },
  {
    id: 'obito_youth', name: '少年带土', en: 'OBITO', style: '宇智波少年 · 火遁', tag: '速攻', kanji: '火', hue: 20,
    hp: 97, atk: 11, def: 9, spd: 11,
    skills: [
      { n: '豪火球之术', c: 1, cd: 0, p: 1.8, k: 'projectile', e: ['burn'], d: '大范围火遁，命中后持续灼烧' },
      { n: '锁链鞭打', c: 1, cd: 1, p: 1.7, k: 'pull', range: 210, e: ['unguard'], d: '锁链突进抓取，把对手拉到身前' },
      { n: '写轮眼', c: 0, cd: 2, p: 0, e: ['counter', 'atkUp'], d: '看破动作，反击并提升攻击' },
      { n: '凤仙火之术', c: 1, cd: 2, p: 1.2, hits: 3, e: ['multi', 'burn'], d: '三发火球连射，适合灌伤' },
      { n: '火遁爆发', c: 2, cd: 3, p: 2.2, e: ['unguard', 'burn'], d: '近身火遁爆发，破防并灼烧' }
    ],
    super: { n: '豪火灭却', p: 3.2, e: ['burn', 'unguard'], d: '超必杀 · 早期经典大范围火遁' }
  },
  {
    id: 'obito_tobi', name: '阿飞', en: 'TOBI', style: '炸弹陷阱 · 钻地', tag: '技巧', kanji: '爆', hue: 28,
    hp: 100, atk: 12, def: 10, spd: 11,
    skills: [
      { n: '空中轰炸', c: 1, cd: 0, p: 1.6, k: 'projectile', e: ['multi'], d: '空中投掷炸弹，远程压制' },
      { n: '钻地突进', c: 1, cd: 1, p: 1.7, k: 'teleport', e: ['unguard'], d: '钻入地下绕到对手身侧突袭' },
      { n: '炸弹陷阱', c: 1, cd: 2, p: 1.4, k: 'slow', e: ['stun', 'burn'], d: '埋设陷阱，触发后眩晕并灼烧' },
      { n: '起爆符连爆', c: 1, cd: 2, p: 1.2, hits: 3, e: ['multi', 'burn'], d: '连续引爆起爆符，拉扯战局' },
      { n: '大爆炸', c: 2, cd: 3, p: 2.3, e: ['unguard'], d: '近身大范围爆炸，破防击退' }
    ],
    super: { n: '炸弹雨', p: 3.3, e: ['multi', 'burn'], d: '超必杀 · 大范围炸弹雨覆盖' }
  },
  {
    id: 'obito_masked', name: '虎皮带土', en: 'MASKED', style: '神威 · 豪火灭失', tag: '均衡', kanji: '虎', hue: 16,
    hp: 104, atk: 13, def: 11, spd: 12,
    skills: [
      { n: '豪火灭失', c: 1, cd: 0, p: 2.0, k: 'projectile', e: ['burn'], d: '大范围火焰横扫，可扫地' },
      { n: '神威', c: 1, cd: 1, p: 2.0, k: 'teleport', e: ['unguard'], d: '虚化突进抓取，经典无敌位移' },
      { n: '龙炎放歌', c: 1, cd: 2, p: 1.3, hits: 2, e: ['multi', 'burn'], d: '火龙连段，压制与灌伤兼备' },
      { n: '虚化', c: 0, cd: 2, p: 0, e: ['counter', 'defUp'], d: '短时间虚化，反击并强化防御' },
      { n: '暴风乱舞', c: 2, cd: 3, p: 2.4, e: ['unguard', 'burn'], d: '火遁与神威配合的破防连段' }
    ],
    super: { n: '大火遁·豪火灭却', p: 3.5, e: ['burn', 'unguard'], d: '超必杀 · 老牌高伤大范围火遁' }
  },
  {
    id: 'obito_rage', name: '暴怒带土', en: 'RAGE', style: '暴走 · 木遁', tag: '重装', kanji: '怒', hue: 2,
    hp: 106, atk: 14, def: 11, spd: 12,
    skills: [
      { n: '暴走', c: 0, cd: 2, p: 0, e: ['armor', 'atkUp'], d: '开启虚化暴走，减伤并强化攻击' },
      { n: '木遁·扦插', c: 1, cd: 1, p: 1.9, e: ['unguard', 'stun'], d: '木遁长距离抓取，破防并眩晕' },
      { n: '暴走突进', c: 1, cd: 1, p: 2.2, k: 'teleport', e: ['unguard'], d: '暴走状态下突进抓取，压制力强' },
      { n: '皆布袋之术', c: 1, cd: 2, p: 1.3, hits: 3, e: ['multi'], d: '巨手连续拍击，范围压制' },
      { n: '暴走连击', c: 2, cd: 3, p: 2.4, e: ['unguard'], d: '暴走强化后的多段重击' }
    ],
    super: { n: '木遁·树界降诞', p: 3.6, e: ['unguard', 'stun'], d: '超必杀 · 木遁大范围重击' }
  },
  {
    id: 'obito_war', name: '破面带土', en: 'WAR', style: '十尾 · 神威', tag: '技巧', kanji: '破', hue: 280,
    hp: 104, atk: 14, def: 11, spd: 12,
    skills: [
      { n: '木遁·扦插', c: 1, cd: 0, p: 1.9, k: 'projectile', e: ['unguard'], d: '远程木刺起手，命中后压制' },
      { n: '神威', c: 0, cd: 2, p: 0, e: ['counter', 'atkUp'], d: '完美虚化反击，强化后续攻击' },
      { n: '黑棒突进', c: 1, cd: 1, p: 2.1, k: 'teleport', e: ['unguard'], d: '黑棒突进抓取，虚实切换起手' },
      { n: '爆风乱舞', c: 1, cd: 2, p: 1.35, hits: 3, e: ['multi', 'burn'], d: '火遁与木遁连携，多段灌伤' },
      { n: '超·神威', c: 2, cd: 3, p: 2.3, e: ['unguard', 'stun'], d: '强化神威抓取，破防并眩晕' }
    ],
    super: { n: '通灵十尾', p: 3.6, e: ['unguard', 'stun'], d: '超必杀 · 通灵十尾的大范围毁灭攻击' }
  },
  {
    id: 'obito_rednight', name: '红夜带土', en: 'REDNIGHT', style: '三段神威 · 剑气', tag: '速攻', kanji: '夜', hue: 300,
    hp: 100, atk: 13, def: 10, spd: 13,
    skills: [
      { n: '虚妄月华', c: 1, cd: 0, p: 1.9, k: 'projectile', e: ['pierce'], d: '向前斩出月华剑气，远程起手' },
      { n: '三段神威', c: 0, cd: 2, p: 0, e: ['counter', 'shield'], d: '多段虚化，规避攻击并获得护盾' },
      { n: '神威剑气', c: 1, cd: 1, p: 1.7, k: 'projectile', e: ['pierce'], d: '虚化中放出剑气，远程摸奖' },
      { n: '锁链抓取', c: 1, cd: 2, p: 1.8, k: 'pull', range: 210, e: ['unguard'], d: '锁链把对手拉近，衔接斩击' },
      { n: '永夜斩', c: 2, cd: 3, p: 2.4, e: ['unguard'], d: '多段虚化后的下劈重击' }
    ],
    super: { n: '永夜', p: 3.5, e: ['unguard', 'pierce'], d: '超必杀 · 永夜特写斩杀' }
  },
  {
    id: 'obito_ronin', name: '漂泊带土', en: 'RONIN', style: '武士刀 · 神威', tag: '技巧', kanji: '浪', hue: 210,
    hp: 102, atk: 13, def: 10, spd: 13,
    skills: [
      { n: '一瞬', c: 1, cd: 1, p: 1.8, k: 'teleport', e: ['unguard', 'atkUp'], d: '多方向瞬身，起手后提升攻击' },
      { n: '招架', c: 0, cd: 2, p: 0, e: ['counter', 'defUp'], d: '武士刀招架，成功后反击' },
      { n: '一闪', c: 1, cd: 0, p: 1.8, k: 'projectile', e: ['pierce'], d: '刀鞘与远程斩击，快速起手' },
      { n: '神威虚化', c: 0, cd: 2, p: 0, e: ['shield', 'armor'], d: '清空能量虚化，规避伤害' },
      { n: '天地斩', c: 2, cd: 3, p: 2.3, e: ['unguard'], d: '拔刀全力斩，破防击飞' }
    ],
    super: { n: '天地灭尽', p: 3.6, e: ['unguard', 'stun'], d: '超必杀 · 嘲讽状态下的居合斩' }
  },
  {
    id: 'obito_jubi', name: '十尾带土', en: 'JUBI', style: '六道 · 求道玉', tag: '均衡', kanji: '六', hue: 260,
    hp: 108, atk: 14, def: 12, spd: 11,
    skills: [
      { n: '求道焦土', c: 1, cd: 0, p: 2.0, k: 'projectile', e: ['pierce'], d: '求道玉光束远程摸奖，穿透防御' },
      { n: '阴阳遁', c: 0, cd: 2, p: 0, e: ['shield', 'armor', 'counter'], d: '多段格挡，成功后抓取反击' },
      { n: '十字奉火', c: 1, cd: 2, p: 1.3, hits: 3, e: ['multi', 'burn'], d: '大范围十字火焰，持续灼烧' },
      { n: '沼之矛', c: 1, cd: 2, p: 2.0, k: 'pull', range: 230, e: ['unguard', 'stun'], d: '求道玉化矛抓取，破防眩晕' },
      { n: '求道玉光束', c: 2, cd: 3, p: 2.2, e: ['pierce', 'driveDrain'], d: '求道玉光束扫射，削驱动' }
    ],
    super: { n: '六道·毁灭', p: 3.7, e: ['unguard', 'stun'], d: '超必杀 · 六道大范围毁灭攻击' }
  },
  {
    id: 'madara_whitemask', name: '白面具斑', en: 'WHITEMASK', style: '火龙卷 · 外道魔像', tag: '均衡', kanji: '白', hue: 220,
    hp: 106, atk: 13, def: 11, spd: 11,
    skills: [
      { n: '火龙卷', c: 1, cd: 0, p: 1.9, k: 'projectile', e: ['multi', 'burn'], d: '火龙卷推进，远程多段灼烧' },
      { n: '神威', c: 1, cd: 1, p: 1.9, k: 'teleport', e: ['unguard'], d: '虚化位移绕后，无法格挡' },
      { n: '外道魔像', c: 1, cd: 2, p: 2.1, k: 'pull', range: 230, e: ['unguard'], d: '魔像锁链抓取，拉到身前' },
      { n: '宇智波反弹', c: 0, cd: 2, p: 0, e: ['counter', 'defUp'], d: '以团扇反弹攻击，反击并强化防御' },
      { n: '火遁·龙炎', c: 2, cd: 3, p: 2.3, e: ['unguard', 'burn'], d: '近距离龙炎爆发，破防灼烧' }
    ],
    super: { n: '外道·魔像', p: 3.5, e: ['unguard', 'stun'], d: '超必杀 · 外道魔像大范围镇压' }
  }

];

/* ==========================================================
   超必杀独特动作映射：每个角色一套不同的演出动作
   类型：
     hadouken  气功波（隆/肯/樱/飞龙）
     shoryuken 升龙（肯/阳）
     tatsumaki 旋风腿（春丽/盖伊）
     sonic     音速连射（古烈/纳什）
     bison     精神力冲刺（维加）
     zangief   螺旋打桩（桑吉尔夫）
     dhalsim   瑜伽火焰（达尔锡）
     blanka    野兽翻滚（布兰卡）
     honda    百手裂（本田）
     cammy     螺旋箭（嘉米）
     vega      爪击（巴洛克）
     balrog   连续拳（拜森）
     sagat     猛虎膝（沙加特）
     akuma     灭波动（豪鬼）
     dan       模仿拳（丹）
     rose      灵魂球（萝丝）
     karin     千金拳（卡琳）
     mika      炸弹摔（彩虹美华）
     juri      风水刃（朱莉）
     seth      丹田（赛斯）
     abel      冲锋拳（阿贝尔）
     viper     炸药（C.毒蛇）
     rufus     飞扑（鲁弗斯）
     fuerte    飞踢（福尔特）
     cody      刀刺（科迪）
     ibuki     手里剑（伊吹）
     makoto    强化突（真琴）
     deejay    旋转踢（迪杰）
     hawk      战斧摔（霍克）
     adon      泰拳膝（阿顿）
     urien     电球（尤里安）
     elena     旋风踢（伊莲娜）
     luke      冲击弹（卢克）
     jamie     醉龙（杰米）
   ========================================================== */
window.SUPER_ANIM = {
  ryu: 'hadouken', ken: 'shoryuken', chunli: 'tatsumaki', guile: 'sonic',
  zangief: 'zangief', dhalsim: 'dhalsim', blanka: 'blanka', honda: 'honda',
  cammy: 'cammy', bison: 'bison', vega: 'vega', balrog: 'balrog',
  sagat: 'sagat', akuma: 'akuma', sakura: 'hadouken', dan: 'dan',
  rose: 'rose', karin: 'karin', mika: 'mika', juri: 'juri',
  seth: 'seth', abel: 'abel', viper: 'viper', rufus: 'rufus',
  fuerte: 'fuerte', cody: 'cody', guy: 'tatsumaki', ibuki: 'ibuki',
  makoto: 'makoto', deejay: 'deejay', hawk: 'hawk', feilong: 'hadouken',
  adon: 'adon', nash: 'sonic', urien: 'urien', elena: 'elena',
  luke: 'luke', jamie: 'jamie', yuxiangwei: 'stink', zhengguyuan: 'bone', haokedong: 'king',
  shenjishuai: 'elbow', zouyuetian: 'toad', weidaishushu: 'belly', zhangyichen: 'soccer',
  naruto: 'rasengan', sasuke: 'chidori', haruno: 'sakura', kakashi: 'raikiri', gaara: 'sand', hinata: 'gentle',
  obito: 'kamui', jinzhengya: 'rush', zhoutianci: 'buff', obito_youth: 'hadouken', obito_tobi: 'viper',
  obito_masked: 'kamui', obito_rage: 'zangief', obito_war: 'kamui', obito_rednight: 'raikiri',
  obito_ronin: 'kamui', obito_jubi: 'seth', madara_whitemask: 'akuma'
};
