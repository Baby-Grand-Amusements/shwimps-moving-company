const $ = (id) => document.getElementById(id),
  canvas = $('game'),
  ctx = canvas.getContext('2d')
const { Engine, Bodies, Body, Composite, Events, Query, Vector: V } = Matter
const { min, max, hypot, sin, cos, abs, round, PI } = Math
const clamp = (n, a, b) => max(a, min(n, b)),
  rand = (a, b) => a + Math.random() * (b - a)
const W = 1536,
  H = 1060,
  images = []
const actors = [
  [110, 22, 306, 451],
  [556, 23, 392, 450],
  [1089, 25, 366, 450],
  [39, 539, 430, 452],
  [585, 520, 312, 480],
  [1045, 528, 462, 464],
]
// Texture bounds, footprint, draw width, weight, fee, fragile impact speed.
const types = [
  ['Sofa', [2, 104, 370, 215], 236, 91, 251, 4, 250, 9],
  ['Television', [422, 20, 249, 336], 85, 57, 102, 2, 175, 5.1],
  ['Box', [796, 99, 220, 238], 62, 59, 73, 1, 75, 8],
  ['Vase', [1185, 22, 165, 333], 44, 42, 59, 1, 95, 3.2],
  ['Fern', [30, 398, 309, 305], 57, 48, 110, 1.4, 85, 4.3],
  ['Bed', [416, 384, 256, 334], 103, 130, 125, 4, 225, 8],
  ['Fridge', [796, 380, 216, 332], 82, 70, 99, 5, 280, 7.4],
  ['Lamp', [1174, 374, 187, 347], 43, 43, 68, 1, 100, 3.7],
  ['Piano', [14, 766, 338, 293], 157, 75, 184, 5, 355, 7.2],
  ['Fish tank', [408, 778, 276, 281], 98, 63, 120, 2.8, 215, 4.9],
  ['Armchair', [741, 759, 327, 305], 98, 75, 119, 2.7, 155, 7.6],
  ['Desk', [1090, 788, 349, 260], 153, 68, 174, 3.6, 205, 7.8],
  ['Banana sofa', [16, 120, 531, 327], 221, 80, 239, 4.2, 315, 8],
  ['Gumball machine', [636, 29, 265, 454], 79, 68, 99, 3.4, 230, 5.6],
  ['Giant duck', [1064, 68, 360, 399], 113, 88, 137, 1.3, 140, 10],
  ['Flying saucer', [24, 596, 490, 387], 164, 82, 188, 4.5, 420, 7.3],
  ['Rocket', [610, 527, 313, 473], 91, 74, 108, 3.6, 335, 6],
  ['Roller Rex', [972, 540, 546, 453], 157, 70, 185, 3, 275, 7.2],
  ['Piggy bank', [58, 32, 533, 536], 54, 46, 74, 1.25, 145, 3.45],
  ['Fine china', [660, 20, 516, 558], 57, 48, 76, 1.65, 165, 3.15],
  ['Gilt mirror', [90, 584, 470, 648], 66, 46, 92, 2.5, 205, 3.7],
  ['Saturn globe', [684, 614, 454, 615], 56, 48, 76, 1.7, 185, 3.45],
]
// Rooms use the artwork's native pixel coordinates. Each wall is left,top,right,bottom.
const jobs = [
  {
    name: 'Biscuit’s Bungalow',
    sub: 'First move · A straight shot',
    map: 2,
    door: [1112, 446, 141],
    start: [530, 445],
    par: 65,
    walls: [
      [0, 0, 640, 217],
      [640, 0, 1130, 184],
      [0, 0, 103, 797],
      [0, 753, 1117, 875],
      [636, 0, 666, 368],
      [637, 320, 679, 369],
      [774, 321, 1142, 369],
      [636, 522, 677, 756],
      [772, 522, 1148, 562],
      [635, 549, 665, 758],
      [1096, 529, 1134, 760],
      [1116, 0, 1156, 376],
    ],
    cargo: [
      [0, 367, 445, 0],
      [2, 200, 650],
      [1, 183, 285],
    ],
    decor: [
      [3, 189, 400],
      [4, 492, 261],
      [5, 891, 253],
      [7, 1010, 237],
      [6, 1022, 633],
      [2, 292, 683],
      [18, 408, 585],
      [19, 829, 640],
      [10, 514, 658],
      [4, 742, 686],
    ],
  },
  {
    name: 'Mochi’s Seaside Loft',
    sub: 'Two bedrooms · Tight turns',
    map: 3,
    door: [1131, 570, 157],
    start: [667, 573],
    par: 100,
    walls: [
      [0, 0, 1210, 243],
      [0, 0, 100, 433],
      [0, 406, 129, 839],
      [0, 830, 1190, 919],
      [643, 88, 673, 244],
      [643, 365, 673, 393],
      [59, 368, 275, 430],
      [460, 368, 827, 430],
      [1007, 368, 1197, 430],
      [1182, 0, 1215, 422],
      [1128, 407, 1166, 490],
      [1129, 649, 1169, 860],
    ],
    cargo: [
      [11, 382, 308, 0.06],
      [9, 911, 303],
      [10, 338, 702],
      [2, 840, 738],
      [20, 976, 722],
    ],
    decor: [
      [7, 167, 305],
      [4, 565, 309],
      [2, 741, 289],
      [4, 1098, 305],
      [0, 627, 724],
      [3, 480, 488],
      [7, 1090, 727],
      [19, 718, 481],
      [18, 265, 777],
      [4, 205, 512],
      [1, 1044, 475],
    ],
  },
  {
    name: 'Reginald’s Estate',
    sub: 'Grand piano · Priceless antiques',
    map: 4,
    door: [1144, 449, 154],
    start: [802, 562],
    par: 120,
    walls: [
      [0, 0, 433, 271],
      [427, 0, 1171, 338],
      [0, 0, 90, 459],
      [0, 448, 417, 640],
      [0, 441, 80, 798],
      [0, 752, 1170, 885],
      [397, 447, 445, 551],
      [445, 732, 477, 800],
      [1145, 0, 1194, 369],
      [1145, 526, 1198, 788],
    ],
    cargo: [
      [8, 724, 434, 0.025],
      [6, 211, 364],
      [9, 272, 689],
      [11, 887, 679, -0.11],
      [2, 551, 693],
    ],
    decor: [
      [3, 988, 409],
      [20, 1082, 702],
      [19, 690, 566],
      [3, 521, 414],
      [10, 592, 554],
      [3, 991, 584],
      [4, 331, 335],
      [21, 150, 692],
      [4, 693, 686],
    ],
  },
  {
    name: 'Beans’ Arcade',
    sub: 'Banana sofa · Loose candy',
    map: 5,
    door: [1134, 522, 163],
    start: [395, 545],
    par: 105,
    walls: [
      [0, 0, 465, 384],
      [465, 0, 1180, 312],
      [0, 0, 87, 870],
      [0, 838, 1190, 925],
      [448, 0, 475, 483],
      [448, 608, 475, 860],
      [739, 745, 763, 854],
      [1133, 422, 1188, 442],
      [1133, 603, 1188, 627],
    ],
    cargo: [
      [12, 242, 546],
      [13, 787, 399],
      [14, 595, 715],
      [1, 222, 752],
      [18, 842, 701],
    ],
    decor: [
      [9, 210, 424],
      [7, 381, 423],
      [4, 376, 769],
      [2, 535, 370],
      [11, 959, 382],
      [3, 676, 637],
      [10, 975, 724],
      [4, 1091, 694],
      [2, 878, 788],
      [19, 955, 625],
      [21, 607, 409],
    ],
  },
  {
    name: 'Void’s Observatory',
    sub: 'Flying saucer · Roller Rex',
    map: 6,
    door: [1115, 469, 170],
    start: [993, 466],
    par: 115,
    walls: [
      [0, 0, 561, 234],
      [561, 0, 1170, 263],
      [0, 0, 105, 842],
      [0, 823, 1190, 923],
      [90, 330, 206, 377],
      [420, 330, 575, 377],
      [551, 0, 575, 352],
      [628, 564, 656, 717],
      [646, 564, 1145, 719],
      [1114, 353, 1158, 385],
    ],
    cargo: [
      [15, 853, 468],
      [16, 313, 303],
      [17, 342, 691, -0.39],
      [9, 873, 767],
      [21, 260, 591],
    ],
    decor: [
      [7, 158, 289],
      [2, 478, 280],
      [4, 157, 454],
      [10, 162, 736],
      [3, 552, 632],
      [8, 752, 325],
      [4, 1041, 335],
      [14, 1051, 775],
      [20, 469, 628],
      [19, 932, 350],
    ],
  },
]
let panes = [],
  shortcut,
  losses = [],
  job,
  stage = 0,
  demo = false,
  selectMode = false,
  engine,
  world,
  player,
  held,
  lastItem,
  target,
  handle,
  things = [],
  walls = [],
  fx = [],
  words = [],
  marks = [],
  buttons = [],
  preMove,
  postMove,
  mode = 'loading',
  time = 0,
  elapsed = 0,
  speech = '',
  speakUntil = 0,
  damage = 0,
  earned = 0,
  loaded = 0,
  smashed = 0,
  bumps = [],
  face = -1,
  pose = 0,
  walkPhase = 0,
  warn = 0,
  stick = 0,
  walkDir = 0,
  rotation = 0,
  feedback = 0,
  inspection = null,
  guide = true
let keys = new Set(),
  dragID = null,
  pressing = {},
  music,
  ac,
  musicVol = 0.32,
  sfxVol = 0.55,
  records = {},
  pausedFrom
const pref = 'movingCo1'
try {
  const p = JSON.parse(localStorage.getItem(pref))
  if (p) {
    records = p.records || {}
    musicVol = p.musicVol ?? 0.32
    sfxVol = p.sfxVol ?? 0.55
  }
} catch {}
function save() {
  try {
    localStorage.setItem(pref, JSON.stringify({ records, musicVol, sfxVol }))
  } catch {}
}
function unlock() {
  try {
    if (!music) {
      music = new Audio(tune)
      music.loop = true
    }
    ac ??= new AudioContext()
    if (ac.state === 'suspended') ac.resume()
    mix()
  } catch {}
}
function mix() {
  if (!music) return
  music.volume = musicVol * (mode === 'finish' ? 0.42 : 1)
  if (!musicVol || document.hidden || mode === 'jobs') music.pause()
  else if (music.paused) music.play().catch(() => {})
}
function blip(f, end, t = 0.13, delay = 0, type = 'sine', strength = 0.18) {
  if (!ac || !sfxVol) return
  const o = ac.createOscillator(),
    a = ac.createGain(),
    s = ac.currentTime + delay
  o.type = type
  o.frequency.setValueAtTime(f, s)
  o.frequency.exponentialRampToValueAtTime(end, s + t)
  a.gain.setValueAtTime(0.0001, s)
  a.gain.exponentialRampToValueAtTime(sfxVol * strength, s + 0.008)
  a.gain.exponentialRampToValueAtTime(0.0001, s + t)
  o.connect(a).connect(ac.destination)
  o.start(s)
  o.stop(s + t + 0.01)
}
function speak(t, d = 2.6) {
  speech = t
  speakUntil = time + d
}
function cash(n) {
  return (n < 0 ? '−' : '') + '$' + Math.abs(n)
}
function burst(x, y, col, n = 14) {
  for (let i = 0; i < n; i++)
    fx.push({
      x,
      y,
      vx: rand(-175, 175),
      vy: rand(-305, -80),
      age: 0,
      c: i % 3 ? col : '#fff4a0',
      size: rand(4, 11),
    })
}
function floater(x, y, label, good = true) {
  words.push({ x: clamp(x, 115, 1420), y: max(160, y), age: 0, label, good })
}
function tally() {
  return demo ? smashed * 100 : earned - damage
}
function bestKey(i, d) {
  return (d ? 'd' : 'c') + i
}
function cancelInput() {
  keys.clear()
  target = null
  dragID = null
  pressing = {}
}
function start(i = 0, smash = false) {
  cancelInput()
  stage = i
  job = jobs[i]
  demo = selectMode = smash
  mode = 'ready'
  $('overlay').hidden = true
  $('zoom').hidden = true
  engine = Engine.create({ positionIterations: 10, velocityIterations: 8, gravity: { x: 0, y: 0, scale: 0 } })
  world = engine.world
  things = []
  walls = []
  fx = []
  words = []
  marks = []
  bumps = []
  elapsed = damage = earned = loaded = smashed = walkPhase = pose = stick = feedback = rotation = warn = 0
  guide = true
  held = inspection = lastItem = null
  face = -1
  const [door, dy, gap] = job.door
  for (const [x, y, r, b] of [
    ...job.walls,
    [door, -30, door + 32, dy - gap / 2],
    [door, dy + gap / 2, door + 32, 935],
    [door + 8, 0, 1540, dy - 106],
    [door + 8, dy + 106, 1540, 950],
    [1415, 0, 1600, 1030],
  ]) {
    const wall = Bodies.rectangle((x + r) / 2, (y + b) / 2, r - x, b - y, {
      isStatic: true,
      friction: demo ? 0 : 0.22,
      restitution: 0.03,
    })
    walls.push(wall)
    Composite.add(world, wall)
  }
  losses = []
  // Center of glass, height of the matching physical wall, and pane width.
  panes = [
    [
      [329, 153, 217, 111],
      [924, 535, 562, 68],
    ],
    [
      [337, 175, 243, 101],
      [971, 176, 243, 116],
    ],
    [
      [205, 185, 271, 127],
      [748, 240, 338, 81],
      [915, 242, 338, 80],
      [208, 564, 640, 119],
    ],
    [
      [276, 258, 384, 119],
      [779, 222, 312, 150],
    ],
    [
      [329, 158, 234, 128],
      [1086, 184, 263, 67],
      [899, 647, 719, 156],
    ],
  ][i].map(([x, y, edge, w]) => ({ x, y, edge, w }))
  shortcut = null
  if (stage === 1) {
    shortcut = Bodies.rectangle(658, 304, 30, 122, { isStatic: true, friction: 0 })
    Composite.add(world, shortcut)
  }
  for (const [j, [id, x, y, a = 0]] of [...job.cargo, ...job.decor].entries()) {
    const [name, , w, h, width, mass, fee, limit] = types[id]
    const body = Bodies.rectangle(x, y, w, h, {
      angle: a,
      friction: demo ? 0.045 : 0.24,
      frictionAir: 0.08,
      restitution: id === 14 ? 0.69 : 0.19,
      chamfer: { radius: min(demo ? 10 : 6, h / 6) },
    })
    Body.setMass(body, demo ? mass : mass * (1.5 + mass))
    const obj = {
      body,
      id,
      j,
      name,
      w,
      h,
      width,
      mass,
      fee,
      limit,
      home: [x, y, a],
      order: j < job.cargo.length,
      fragile: limit < 4,
      broken: false,
      done: false,
      flash: 0,
      next: 0,
    }
    body.item = obj
    things.push(obj)
    Composite.add(world, body)
  }
  player = Bodies.circle(...job.start, 22, { friction: 0, frictionAir: 0.15, restitution: 0 })
  Body.setMass(player, 2)
  Body.setInertia(player, Infinity)
  Composite.add(world, player)
  Events.on(engine, 'collisionStart', ({ pairs }) => bumps.push(...pairs))
  if (demo) speak('Run into everything! You have 90 seconds.', Infinity)
  else
    speak(
      [
        'Move with WASD or arrows. Mind the red tags!',
        'That cracked wall looks awfully tempting.',
        'The piano is insured. The vases aren’t.',
        'Beans paid us in quarters. All 8,000 of them.',
        'The pilot insists he counts as carry-on.',
      ][i],
      Infinity
    )
  mix()
  preMove = snapshot()
}
function go() {
  if (mode === 'ready') {
    mode = 'play'
    contract = demo ? null : scores.start()
    speakUntil = time + 4
    mix()
  }
}
