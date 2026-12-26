const ink = '#202c47',
  brown = '#59351d',
  paper = '#fff3bc',
  gold = '#ffd341'
let g = ctx,
  hover = '',
  cursor = { x: -1, y: -1 },
  hoverItem = null
function rect(x, y, w, h, r, fill, edge, line = 3) {
  g.beginPath()
  g.roundRect(x, y, w, h, r)
  g.fillStyle = fill
  g.fill()
  if (edge) {
    g.lineWidth = line
    g.strokeStyle = edge
    g.stroke()
  }
}
function oval(x, y, w, h, c, e, l = 3) {
  g.beginPath()
  g.ellipse(x, y, w, h, 0, 0, PI * 2)
  g.fillStyle = c
  g.fill()
  if (e) {
    g.lineWidth = l
    g.strokeStyle = e
    g.stroke()
  }
}
function path(points, fill, edge, width = 3) {
  g.beginPath()
  for (let i = 0; i < points.length; i += 2) g.lineTo(points[i], points[i + 1])
  if (fill) {
    g.closePath()
    g.fillStyle = fill
    g.fill()
  }
  if (edge) {
    g.lineJoin = 'round'
    g.lineCap = 'round'
    g.lineWidth = width
    g.strokeStyle = edge
    g.stroke()
  }
}
function txt(s, x, y, sz, c = ink, align = 'center', font = 'Fredoka', stroke = null) {
  g.font = sz + 'px ' + font
  g.textAlign = align
  g.textBaseline = 'middle'
  if (stroke) {
    g.lineWidth = 5
    g.strokeStyle = stroke
    g.strokeText(s, x, y)
  }
  g.fillStyle = c
  g.fillText(s, x, y)
}
function grad(y, h, ...colors) {
  const q = g.createLinearGradient(0, y, 0, y + h)
  colors.forEach((c, i) => q.addColorStop(i / (colors.length - 1), c))
  return q
}
function sprite(i, cut, x, y, w, h) {
  g.drawImage(images[i], ...cut, x, y, w, h)
}
function backdrop() {
  g.drawImage(images[job.map], 0, 0, 1536, 1024)
  const [x, y, w] = job.door
  if (stage === 1) {
    if (shortcut) {
      const crack = [657, 244, 647, 265, 659, 282, 649, 303, 670, 324, 657, 341, 663, 362]
      path(crack, null, '#422d22', 4)
      path([652, 305, 663, 298, 670, 303], null, '#422d22', 3)
      path([656, 278, 668, 267], null, '#422d22', 3)
    } else {
      rect(639, 242, 38, 129, 0, '#e2c094')
      for (let i = 0; i < 12; i++) rect(639, 243 + i * 10, 38, 2, 1, '#b98251')
      rect(638, 234, 40, 12, 3, '#edf1fa', ink)
      rect(636, 361, 43, 14, 3, '#edf1fa', ink)
    }
  }
  for (const p of panes)
    if (p.broken) {
      oval(p.x, p.y, 11, 9, '#43527b', ink, 2)
      for (let i = 0; i < 7; i++) {
        let a = i * 0.897
        const pts = [
          p.x,
          p.y,
          p.x + 15 * cos(a),
          p.y + 12 * sin(a),
          p.x + 20 * cos(a + 0.23),
          p.y + 18 * sin(a + 0.23),
          p.x + 30 * cos(a),
          p.y + 23 * sin(a),
        ]
        path(pts, null, ink, 3)
        path(pts, null, '#e2faff', 1.3)
      }
    }
  if (stage === 4) {
    // Floorboards through the door to the stargazing nook.
    rect(624, 718, 37, 105, 0, '#e3a868')
    for (let j = 0; j < 8; j++) rect(624, 721 + j * 14, 37, 2, 0, '#b67546')
    for (const y of [715, 821]) rect(619, y, 48, 9, 3, '#fbe1c3', brown, 2)
  }
  // Open the front door onto a striped folding truck ramp.
  const l = x - 7,
    t = y - w / 2,
    b = y + w / 2
  rect(l, t - 1, 65, w + 2, 0, '#f6cd94')
  for (let i = 0; i < 5; i++) rect(l + 3 + i * 12, t, 3, w, 0, '#db9857')
  rect(l + 48, t, 13, w, 1, '#bc7c3f', brown, 2)
  path([l + 61, t, l + 112, y - 43, l + 112, y + 43, l + 61, b], '#f0d6b8', '#72574c', 2)
  for (const j of [t - 5, b - 6]) rect(l - 3, j, 68, 13, 3, '#4179bd', ink)
  const rx = job.map === 3 ? 1316 : 1326
  for (let i = 0; i < 3; i++) {
    const dx = rx - 117 + 34 * i + sin(time * 5) * 5
    path(
      [dx, y - 16, dx + 12, y - 16, dx + 26, y, dx + 12, y + 16, dx, y + 16, dx + 12, y],
      '#ffde39',
      brown,
      3
    )
  }
  rect(rx - 38, y - 99, 102, 42, 12, '#0d7464', ink, 4)
  txt('LOAD', rx + 13, y - 77, 25, '#fffae2')
  if (stage === 0) {
    // Doormat and kitchen fixtures, clear of the haul route.
    oval(550, 744, 62, 16, '#294657')
    oval(550, 741, 60, 14, '#568ec9')
    oval(550, 741, 48, 11, '#88c8ec')
    oval(550, 741, 42, 9, '#3775bb')
  }
  for (const m of marks) {
    g.save()
    g.translate(m.x, m.y)
    g.rotate(m.a)
    for (let i = -3; i < 4; i++) {
      const x = sin(i * 19 + 2) * 27,
        y = cos(8 * i + 4) * 20
      path(
        [x, y, x + 4 + i, y - 9, x + 11, y + 4],
        m.id === 18
          ? '#ff8da9'
          : m.id >= 19
          ? i % 2
            ? '#a6eeff'
            : '#e0fcff'
          : m.id === 4
          ? '#5aab32'
          : i % 2
          ? '#ffdb91'
          : '#fcf3d7',
        '#81583b',
        1.6
      )
    }
    g.restore()
  }
}
function furnitureSheet(id) {
  return id >= 18 ? 8 : id >= 12 ? 7 : 1
}
// Standard wineglass packing mark, shared by furniture and load list.
function fragileTag(x, y) {
  g.save()
  g.translate(x, y)
  rect(-14, -15, 28, 30, 6, '#dd4238', brown, 2.5)
  path([-7, -10, 7, -10, 6, -2, 3, 1, -3, 1, -6, -2], '#fffbe0')
  path([0, 0, 0, 8], null, '#fffbe0', 3)
  path([-6, 8, 6, 8], null, '#fffbe0', 3)
  path([-2, -11, 1, -7, -2, -5, 1, -2], null, '#dd4238', 2)
  g.restore()
}
function renderObject(o, mark) {
  let { body: b, id, w, h, width } = o
  const c = types[id][1],
    height = (width * c[3]) / c[2]
  const rotate = [0, 5, 8, 11, 12, 15, 17].includes(id)
  g.save()
  g.translate(b.position.x, b.position.y)
  g.save()
  g.rotate(b.angle)
  oval(1, 6, w * 0.54, h * 0.43, '#63281442')
  if (!mark && (held === o || (nearbyObject === o && !held) || hoverItem === o || inspection === o)) {
    const col = held === o ? '#7bffc1' : '#fff469'
    g.setLineDash([10, 6])
    rect(-w / 2 - 7, -h / 2 - 6, w + 14, h + 12, 18, col + '4a', col, 5)
    g.setLineDash([])
  }
  g.restore()
  const lift = rotate ? min(20, (height - h) * 0.32) : height / 2 - h * 0.36
  g.save()
  if (id === 15 && held === o) {
    const w = 68 + sin(9 * time) * 14
    path([-39, -45, 39, -45, w, 6, -w, 6], '#63f8ff88')
    oval(0, 6, w, 16, '#8dfaff81', '#ceffff', 3)
    g.translate(0, -14 + sin(8 * time) * 6)
  }
  g.translate(0, -lift)
  g.rotate((rotate ? b.angle : sin(b.angle) * 0.1) + (o.flash ? 0.09 * sin(time * 41) : 0))
  if (!mark && (inspection === o || (nearbyObject === o && !held) || held === o)) {
    g.shadowColor = held === o ? '#5cffdb' : '#fff788'
    g.shadowBlur = 11
  }
  sprite(furnitureSheet(id), c, -width / 2, -height / 2, width, height)
  g.shadowBlur = 0
  if (o.broken) {
    path([-10, -23, 1, -8, -7, -3, 8, 10, 3, 22], null, ink, 4)
    path([1, -8, 11, -18], null, ink, 3)
  }
  g.restore()
  if (!mark && o.fragile && !demo && !o.broken) fragileTag(width * 0.4, 3)
  if (!mark && o.order && !demo && o !== held) {
    // Removable packing labels float above requested items.
    const y =
      -lift -
      (rotate ? (abs(sin(b.angle)) * width + abs(cos(b.angle)) * height) / 2 : height / 2) -
      16 +
      sin(time * 3 + o.j) * 3
    g.save()
    g.translate(0, y)
    path([-9, 7, 0, 17, 10, 7], '#ffd24f', '#4a2b20', 3)
    rect(-19, -18, 38, 30, 9, grad(-18, 30, '#fff592', '#ffb531'), '#583320', 3)
    txt(String(o.j + 1), 0, -2, 22, brown)
    g.restore()
  }
  g.restore()
}
function painter() {
  const { x, y } = player.position,
    part = actors[pose]
  g.save()
  g.translate(x, y)
  oval(0, 2, 34, 12, '#57220d53')
  let h = pose === 3 ? 116 : 124,
    w = (h * part[2]) / part[3]
  if (face === 1 && pose !== 4) g.scale(-1, 1)
  const bounce = walkDir ? abs(sin(walkPhase)) * 6 : sin(time * 3) * 1.3
  g.translate(0, -bounce)
  sprite(0, part, -w / 2, -h + 9, w, h)
  g.restore()
}
function frameScene(photo = false) {
  backdrop()
  nearbyObject = held ? null : nearby()
  const list = things.filter((o) => !o.done)
  if (!photo) list.push({ actor: true, body: player })
  list.sort((a, b) => a.body.position.y - b.body.position.y)
  for (const o of list) {
    if (o.actor) painter()
    else {
      if (held === o && !photo && held.id === 2) continue
      if (held === o && !photo) {
        const p = V.add(o.body.position, V.rotate(handle, o.body.angle))
        path([player.position.x, player.position.y - 40, p.x, p.y - 40], null, brown, 6)
      }
      renderObject(o, photo)
    }
  }
  if (!photo && held?.id === 2) {
    const { x, y } = player.position
    g.save()
    g.translate(x, y - 138)
    g.rotate(0.05 * sin(walkPhase))
    sprite(1, types[2][1], -34, -36, 68, 72)
    g.restore()
  }
}
let nearbyObject = null
function snapshot() {
  const cv = document.createElement('canvas')
  cv.width = 960
  cv.height = 552
  g = cv.getContext('2d')
  g.scale(0.625, 0.625)
  frameScene(true)
  g = ctx
  return cv.toDataURL('image/jpeg', 0.88)
}
function effects(dt) {
  if (target && !target.item) {
    oval(target.x, target.y, 13, 9, '#fff7', '#fff', 3)
    oval(target.x, target.y, 4, 3, ink)
  }
  for (const a of fx) {
    a.age += dt
    a.x += a.vx * dt
    a.y += a.vy * dt
    a.vy += 570 * dt
    g.save()
    g.translate(a.x, a.y)
    if (a.floor !== undefined) {
      if (a.y > a.floor) {
        a.y = a.floor
        a.vy = -abs(a.vy) * 0.59
        a.vx *= 0.78
      }
      g.globalAlpha = clamp((2.2 - a.age) * 2, 0, 1)
      oval(0, a.floor - a.y + 3, 8, 3, '#38102d44')
      oval(0, 0, 7, 7, a.c, brown, 1.8)
      oval(-2, -2, 2, 2, '#fff')
      g.restore()
      continue
    }
    g.rotate(a.age * 7)
    g.globalAlpha = clamp(2 - a.age * 3, 0, 1)
    rect(-a.size / 2, -a.size / 2, a.size, a.size, 2, a.c, brown, 1)
    g.restore()
  }
  fx = fx.filter((a) => a.age < (a.floor === undefined ? 0.7 : 2.2))
  for (const m of words) {
    m.age += dt
    const y = m.y - 55 * m.age
    g.save()
    g.globalAlpha = clamp((1.48 - m.age) * 3, 0, 1)
    txt(m.label, m.x, y, 33, m.good ? '#aaff8c' : '#ffad79', 'center', 'Fredoka', ink)
    g.restore()
  }
  words = words.filter((m) => m.age < 1.5)
  if (!held && nearbyObject && !demo && (guide || !walkDir)) {
    let p = player.position
    const cy = p.y - 135 + sin(time * 5) * 3
    rect(p.x - 88, cy - 19, 176, 39, 15, '#203551ef', ink)
    txt(touch ? 'Tap to grab' : 'Space · Grab', p.x, cy + 1, 23, '#fff1ae')
  }
}
function hit(id, x, y, w, h) {
  buttons.push({ id, x, y, w, h })
  return id === hover || pressing[id]
}
const blue = ['#8ad8fc', '#378fdb', '#2567ad'],
  yellow = ['#fff899', '#ffda40', '#f29614'],
  green = ['#b2f489', '#49c985', '#168066']
function bevel(x, y, w, h, r, colors, hovered) {
  rect(x, y + 5, w, h, r, '#11335b', ink, 4)
  rect(x, y, w, h, r, grad(y, h, ...colors), ink, 4)
  rect(x + 5, y + 5, w - 10, h - 12, r - 4, hovered ? '#ffffff3f' : '#ffffff04', '#ffffff83', 3)
}
function hud() {
  buttons = []
  g.save()
  g.lineJoin = 'round'
  txt('Shwimp’s Moving Co.', 712, 51, 43, '#602f24', 'center', 'Fredoka', '#512624')
  txt('Shwimp’s Moving Co.', 712, 45, 43, '#ffdb58', 'center', 'Fredoka', '#4d2928')
  g.restore()
  const has = hit('jobs', 24, 13, 423, 68)
  bevel(24, 13, 423, 64, 23, blue, has)
  rect(33, 20, 84, 50, 16, '#163a6a', '#87c7ef', 2)
  txt(demo ? 'BASH' : 'JOB ' + (stage + 1), 75, 46, 23, '#fff192')
  txt(job.name, 261, 46, 27, 'white')
  path([403, 39, 426, 39, 414, 53], paper)
  bevel(982, 13, 273, 64, 23, blue, false)
  if (demo) {
    txt(Math.ceil(90 - elapsed) + 's', 1036, 46, 29, paper)
    txt(smashed + ' / ' + things.length + ' hit', 1170, 46, 26, 'white')
  } else {
    txt('EARNINGS', 1063, 46, 21, '#e0f4ff')
    txt(cash(tally()), 1191, 46, 30, '#fff39d')
  }
  for (const [x, id] of [
    [1270, 'audio'],
    [1348, 'pause'],
    [1426, 'reset'],
  ]) {
    bevel(x, 13, 66, 63, 24, yellow, hit(id, x, 13, 66, 66))
    if (id === 'pause') {
      rect(x + 20, 30, 10, 30, 3, brown)
      rect(x + 36, 30, 10, 30, 3, brown)
    } else if (id === 'reset') {
      g.beginPath()
      g.arc(x + 34, 45, 15, -2.18, 2.8)
      g.lineWidth = 6
      g.strokeStyle = brown
      g.stroke()
      path([x + 16, 40, x + 23, 22, x + 35, 37], brown)
    } else {
      path([x + 14, 38, x + 22, 38, x + 33, 29, x + 33, 61, x + 22, 52, x + 14, 52], brown)
      for (const r of [11, 18]) {
        g.beginPath()
        g.arc(x + 30, 45, r, -0.79, 0.79)
        g.strokeStyle = brown
        g.lineWidth = 4
        g.stroke()
      }
      if (!musicVol && !sfxVol) path([x + 14, 60, x + 50, 27], null, '#b42523', 5)
    }
  }
  // Enamel toolbox and clipped packing list.
  rect(-3, 891, W + 6, 187, 16, grad(891, 177, '#a9e6ff', '#3a9add', '#2573c4', '#204b98'), ink, 6)
  rect(0, 905, W, 6, 1, '#a3dcfb')
  rect(0, 1046, W, 5, 1, '#123a71')
  for (const x of [21, 1513])
    for (const y of [924, 1027]) {
      oval(x, y, 10, 10, '#bed8ef', ink, 3)
      path([x - 4, y - 4, x + 4, y + 4], null, '#516389', 3)
    }
  const talk = hit('help', 34, 884, 162, 170)
  oval(116, 971, 90, 90, '#143467', ink, 5)
  oval(116, 965, 86, 86, talk ? '#fff397' : gold, brown, 4)
  g.save()
  g.beginPath()
  g.arc(116, 965, 81, 0, PI * 2)
  g.clip()
  g.translate(116, 967)
  g.rotate(
    (time < speakUntil ? 0.041 * sin(4 * time) : 0) + (words.some((w) => !w.good) ? 0.12 * sin(time * 18) : 0)
  )
  sprite(0, actors[5], -84, -83, 174, 178)
  g.restore()
  const message =
    touch && mode === 'ready' && !demo
      ? 'Tap a piece, then tap or drag to steer.'
      : time < speakUntil
      ? speech
      : demo
      ? 'Break every item before time runs out.'
      : held
      ? 'Shift to sprint. Space to release.'
      : 'Pick up the numbered items and load the van.'
  g.font = '24px Nunito'
  const tw = min(870, g.measureText(message).width + 36)
  const ty = job.map === 3 ? 873 : 843
  if (stage === 1 || stage >= 3) {
    rect(72, 838, tw, 49, 17, paper, brown, 4)
    txt(message, 88, 864, 23, brown, 'left', 'Nunito')
  } else {
    rect(70, ty - 26, tw, 54, 18, '#fffae6', brown, 4)
    path([110, ty + 26, 125, ty + 49, 146, ty + 26], '#fffae6', brown, 4)
    path([111, ty + 25, 145, ty + 25], null, '#fffae6', 5)
    txt(message, 87, ty + 2, 24, brown, 'left', 'Nunito')
  }
  rect(223, 911, 548, 130, 16, '#274579', ink)
  rect(220, 905, 548, 129, 15, grad(905, 129, '#fff7c9', '#ffe486'), brown, 4)
  for (const x of [257, 729]) {
    oval(x, 894, 12, 12, '#b7d1eb', ink, 4)
    oval(x, 894, 5, 5, '#456184')
    rect(x - 25, 902, 50, 14, 4, '#91a4bf', ink, 3)
  }
  if (demo) {
    txt('DEMOLITION DAY', 494, 946, 33, brown)
    rect(266, 978, 458, 26, 12, '#94614b', brown)
    if (smashed) rect(269, 981, (452 * smashed) / things.length, 20, 10, '#94f261')
    txt(smashed * 100 + ' points', 494, 1016, 20, brown)
  } else {
    const n = job.cargo.length
    txt('LOAD LIST   •   ' + loaded + ' / ' + n, 494, 928, 22, '#814023')
    for (let i = 0; i < n; i++) {
      const o = things[i],
        x = 494 + (i - (n - 1) / 2) * min(160, 518 / n),
        cut = types[o.id][1],
        scale = min(69 / cut[2], 68 / cut[3])
      if (hit('item' + i, x - 53, 944, 106, 82)) rect(x - 50, 946, 100, 78, 15, '#fffac8')
      sprite(
        furnitureSheet(o.id),
        cut,
        x - (cut[2] * scale) / 2 + 4,
        984 - (cut[3] * scale) / 2,
        cut[2] * scale,
        cut[3] * scale
      )
      oval(x - 34, 959, 14, 14, o.done ? '#5ec65e' : '#ffcb44', brown, 2)
      txt(String(i + 1), x - 34, 960, 18, brown)
      if (o.fragile && !o.done && !o.broken) fragileTag(x + 33, 1006)
      if (o.done) {
        path([x - 22, 986, x - 4, 1003, x + 29, 965], null, '#fcfff6', 16)
        path([x - 22, 986, x - 4, 1003, x + 29, 965], null, '#128449', 10)
      }
    }
  }
  for (const [id, x, w, k, t] of [
    ['grab', 793, 214, 'SPACE', held ? 'Release' : 'Grab'],
    ['left', 1024, 98, 'Q', 'Left'],
    ['right', 1133, 98, 'E', 'Right'],
    ['run', 1249, 122, 'SHIFT', 'Run'],
    ['help', 1396, 94, '?', ''],
  ]) {
    const h = hit(id, x, 924, w, 103)
    bevel(
      x,
      924,
      w,
      98,
      id === 'help' ? 46 : 21,
      id === 'grab' ? (held ? green : yellow) : id === 'help' ? yellow : blue,
      h
    )
    const c = id === 'help' || (id === 'grab' && !held) ? brown : 'white'
    txt(k, x + w / 2, id === 'help' ? 976 : 955, id === 'help' ? 62 : 26, c)
    if (t) txt(t, x + w / 2, 993, 25, c)
  }
}
function render(dt) {
  frameScene()
  effects(dt)
  hud()
}
