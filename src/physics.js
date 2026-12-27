function local(p, b) {
  return V.rotate(V.sub(p, b.position), -b.angle)
}
function closest(o, p = player.position) {
  const q = local(p, o.body),
    x = clamp(q.x, -o.w / 2, o.w / 2),
    y = clamp(q.y, -o.h / 2, o.h / 2)
  return { x, y, d: hypot(q.x - x, q.y - y) }
}
function nearby() {
  let best = 78,
    chosen
  for (const o of things)
    if (!o.done) {
      let v = closest(o).d + (o.order || demo ? 0 : 16)
      if (v < best) {
        best = v
        chosen = o
      }
    }
  return chosen
}
// Physical cargo gets a few very unprofessional special effects.
function mischief(o) {
  if (o.id < 12 || o.done || elapsed < (o.again || 0)) return
  o.again = elapsed + 1.5
  const { x, y } = o.body.position
  if (o.id === 13) {
    for (let i = 0; i < 18; i++) {
      fx.push({
        x,
        y: y - 50,
        vx: rand(-132, 132),
        vy: rand(-240, -90),
        floor: y + rand(-15, 80),
        age: 0,
        c: ['#ff5561', '#59c9ff', '#ffe351', '#9ae132', '#ff8aec'][i % 5],
      })
      if (i < 7) blip(360 + i * 65, 680 + i * 51, 0.095, i * 0.065, 'sine', 0.1)
    }
  } else if (o.id === 14) {
    floater(x, y - 137, 'QUACK!')
    blip(510, 250, 0.17, 0, 'sawtooth', 0.083)
    blip(595, 315, 0.18, 0.15, 'sawtooth', 0.067)
  } else if (o.id === 15) {
    for (let i = 0; i < 5; i++) blip(i % 2 ? 1080 : 430, i % 2 ? 430 : 1080, 0.17, i * 0.1, 'sine', 0.1)
    floater(x, y - 120, 'Bleep bloop!')
  } else if (o.id === 17) {
    floater(x, y - 143, 'RAWR!')
    blip(118, 46, 0.47, 0, 'sawtooth', 0.095)
    blip(145, 88, 0.25, 0.07, 'triangle')
  }
}
function drop(quiet = false) {
  if (!held) return
  if (held.id === 2) {
    // Set a carried parcel down on a free side and preserve its throwing speed.
    const b = held.body,
      base =
        V.magnitude(player.velocity) > 1
          ? Math.atan2(player.velocity.y, player.velocity.x)
          : face > 0
          ? 0
          : PI
    const blocks = Composite.allBodies(world).filter((q) => q !== b)
    const old = { ...b.position }
    for (const da of [0, PI / 2, -PI / 2, PI, PI / 4, -PI / 4, 0.75 * PI, -0.75 * PI]) {
      const a = base + da
      Body.setPosition(b, V.add(player.position, { x: 68 * cos(a), y: 68 * sin(a) }))
      if (!Query.collides(b, blocks).length) break
      Body.setPosition(b, old)
    }
  }
  if (!quiet && held.id === 16 && V.magnitude(held.body.velocity) > 4.25) {
    Body.setVelocity(held.body, V.mult(V.normalise(held.body.velocity), 13))
    held.launch = elapsed + 0.43
    floater(held.body.position.x, held.body.position.y - 140, 'Liftoff!')
    blip(110, 990, 0.45, 0, 'triangle')
  }
  held.slideUntil = elapsed + (held.id === 17 ? 0.85 : 0.24)
  held.body.collisionFilter.group = 0
  player.collisionFilter.group = 0
  if (!quiet) blip(220, 80, 0.15, 0, 'triangle')
  held = null
  handle = null
  rotation = 0
  stick = 0
}
function grab(o = nearby()) {
  if (held) {
    drop()
    return
  }
  if (!o || o.done || closest(o).d > 85) {
    speak('Step closer to a piece of furniture.')
    return
  }
  const p = closest(o),
    q = local(player.position, o.body)
  let v = V.normalise({ x: q.x - p.x, y: q.y - p.y })
  if (!v.x && !v.y) v = { x: 1, y: 0 }
  handle = { x: p.x + v.x * 29, y: p.y + v.y * 29 }
  if (o.id === 2) {
    handle = { x: 0, y: 0 }
    Body.setAngle(o.body, 0)
  }
  held = lastItem = o
  o.blocked = 0
  o.grabbedAt = elapsed
  if (o.id !== 13) mischief(o)
  player.collisionFilter.group = o.body.collisionFilter.group = -1
  guide = false
  blip(265, 580, 0.16)
  speak(
    demo
      ? 'Run it into a wall!'
      : o.fragile && !o.broken
      ? o.order
        ? 'Fragile cargo! Take the turns slowly.'
        : 'Fragile! Set it aside gently.'
      : o.id === 16
      ? 'Let go at a sprint for liftoff. Or don’t.'
      : o.id === 13
      ? 'Careful. That lid is just for show.'
      : o.id === 17
      ? 'He rolls a long way when you let go.'
      : o.id === 12
      ? 'Mind the peel on the way out.'
      : o.id === 2 && o.order
      ? 'Box overhead! Run it to the van.'
      : o.order
      ? 'Follow the arrows. Q and E turn the load.'
      : 'This stays here. Move it out of the way.',
    2.2
  )
}
function rescue() {
  const o = held || lastItem || nearby()
  if (!o || o.done) {
    speak('Grab the stuck item, then press R.')
    return
  }
  drop(true)
  target = null
  const [hx, hy, a] = o.home,
    b = o.body,
    old = { ...b.position },
    oldA = b.angle
  const blockers = Composite.allBodies(world).filter((v) => v !== b)
  Body.setAngle(b, a)
  // Find a free position without disturbing other pieces.
  for (let r = 0; r < 560; r += 25)
    for (let i = 0; i < (r ? 16 : 1); i++) {
      const p = { x: hx + r * cos((i * PI) / 8), y: hy + r * sin((i * PI) / 8) }
      if (p.x < 130 || p.x > job.door[0] - 20 || p.y < 195 || p.y > 820) continue
      Body.setPosition(b, p)
      if (Query.collides(b, blockers).length) continue
      Body.setVelocity(b, { x: 0, y: 0 })
      Body.setAngularVelocity(b, 0)
      burst(p.x, p.y, '#88e9ff')
      floater(p.x, p.y - 65, 'Rescued!')
      blip(380, 760, 0.26)
      lastItem = null
      return
    }
  Body.setAngle(b, oldA)
  Body.setPosition(b, old)
  speak('Make some room first.')
}
function finish() {
  drop(true)
  mode = 'finish'
  postMove = snapshot()
  const key = bestKey(stage, demo),
    speed = demo ? 0 : max(0, job.par - Math.floor(elapsed)) * 3
  const clean = !demo && !damage ? 125 : 0,
    total = tally() + clean + speed
  const stars = demo
    ? smashed === things.length
      ? 3
      : smashed >= things.length * 0.6
      ? 2
      : 1
    : damage === 0
    ? 3
    : damage < earned * 0.28
    ? 2
    : 1
  const prev = records[key]
  records[key] = { stars: max(prev?.stars || 0, stars), total: max(prev?.total ?? -Infinity, total) }
  save()
  cancelInput()
  mix()
  for (let i = 0; i < 4; i++) blip(370 + i * 140, 600 + i * 165, 0.32, 0.11 * i)
  receipt({ speed, clean, total, stars, record: !prev || total > prev.total })
  if (contract) postInvoice(total)
}
function load(o) {
  if (held === o) drop(true)
  if (lastItem === o) lastItem = null
  target = null
  o.done = true
  Composite.remove(world, o.body)
  loaded++
  earned += o.fee
  const y = job.door[1]
  burst(1320, y, '#63dfac', 30)
  floater(1290, y - 65, '+' + cash(o.fee))
  blip(500, 980, 0.2)
  blip(760, 1460, 0.23, 0.11)
  const next = things.find((t) => t.order && !t.done)
  if (!next) {
    finish()
    return
  }
  speak((o.broken ? 'It arrived. In pieces. ' : 'Loaded! ') + 'Next up: ' + next.name.toLowerCase() + '.', 3)
}
function impact(o, speed) {
  if (!o || o.done || o.next > elapsed || o.broken) return
  if (speed < (demo ? 3.55 : o.limit)) return
  o.next = elapsed + 0.52
  const b = o.body,
    { x, y } = b.position
  o.flash = 0.38
  o.broken = true
  const fine = round((o.fee * (o.order ? 0.42 : 0.68)) / 5) * 5
  if (demo) smashed++
  else {
    damage += fine
    losses.push(o.name)
  }
  // Contract pieces always stay deliverable, even after a smash.
  if (!o.order || demo) {
    if (o === held) drop(true)
    if (lastItem === o) lastItem = null
    if (target?.item === o) target = null
    o.done = true
    Composite.remove(world, b)
  }
  marks.push({ x, y, id: o.id, a: b.angle })
  if (o.id === 18) {
    for (let i = 0; i < 11; i++) {
      fx.push({
        x,
        y: y - 36,
        vx: rand(-105, 105),
        vy: rand(-240, -90),
        floor: y + rand(-5, 46),
        age: 0,
        c: '#ffca28',
      })
      if (i < 4) blip(850 + i * 170, 1090 + i * 170, 0.18, i * 0.08, 'sine', 0.13)
    }
  }
  burst(x, y - 14, o.id === 18 ? '#ff91b2' : o.fragile ? '#96e2ff' : o.id === 4 ? '#57a449' : '#ff9556', 17)
  floater(x, y - 75, demo ? '+100!' : o.name + ' −' + cash(fine), demo)
  if (!demo)
    speak(
      o.order
        ? o.fragile
          ? 'Cracked! It still goes on the truck.'
          : 'Dented! We still need to load it.'
        : [
            'I just heard our insurance go up.',
            'That was a family heirloom.',
            'We move it. Sometimes in pieces.',
          ][smashed++ % 3]
    )
  blip(150, 36, 0.22, 0, 'triangle', 0.34)
  for (let i = 0; i < 4; i++) blip(rand(580, 1500), rand(110, 560), 0.17, i * 0.039, 'sine', 0.1)
}
function crackWindow(body, wall, speed) {
  if (!wall.isStatic || !body.item || speed < 5 || body.before.y >= -3) return
  const { x, y } = body.position
  for (const pane of panes) {
    if (
      pane.broken ||
      abs(x - pane.x) > pane.w / 2 + body.item.w * 0.4 ||
      abs(wall.bounds.max.y - pane.edge) > 4 ||
      y < pane.edge
    )
      continue
    pane.broken = true
    burst(pane.x, pane.y, '#93dbff', 21)
    if (!demo) {
      damage += 85
      losses.push('Window')
    }
    floater(pane.x, pane.y, demo ? 'Crash!' : 'Glass −$85', demo)
    blip(1350, 450, 0.28)
    blip(1980, 660, 0.25, 0.08)
    break
  }
}
function collisions() {
  for (const { bodyA: a, bodyB: b, collision: c } of bumps) {
    const v = V.sub(a.before || { x: 0, y: 0 }, b.before || { x: 0, y: 0 })
    const speed = abs(V.dot(v, c.normal)) + 0.23 * abs(a.spin || 0) + 0.23 * abs(b.spin || 0)
    if (shortcut && (a === shortcut || b === shortcut) && speed > 5.6) {
      Composite.remove(world, shortcut)
      shortcut = null
      if (!demo) {
        damage += 95
        losses.push('Wall')
      }
      burst(658, 305, '#caa377', 44)
      blip(105, 31, 0.4, 0, 'triangle', 0.5)
      floater(658, 292, demo ? 'Shortcut!' : 'Wall −$95', demo)
      speak('An unauthorized doorway. How inventive.')
      continue
    }
    if (speed < 1.5) continue
    crackWindow(a, b, speed)
    crackWindow(b, a, speed)
    for (const body of [a, b]) {
      if (!body.item) continue
      const o = body.item
      if (!o.done && feedback <= 0) {
        blip(o.id === 8 ? 460 : 120, o.id === 8 ? 405 : 59, 0.13, 0, 'triangle', 0.12)
        feedback = 0.11
      }
      const bump = !demo && (a === player || b === player)
      if (speed > 2.1) mischief(o)
      impact(o, bump ? speed * 0.58 : speed)
    }
  }
  bumps.length = 0
}
function walkIntent() {
  let x =
    Number(keys.has('KeyD') || keys.has('ArrowRight')) - Number(keys.has('KeyA') || keys.has('ArrowLeft'))
  let y = Number(keys.has('KeyS') || keys.has('ArrowDown')) - Number(keys.has('KeyW') || keys.has('ArrowUp'))
  if (x || y) target = null
  if (target) {
    if (target.item && !target.item.done) {
      if (closest(target.item).d < 52) {
        const o = target.item
        target = null
        grab(o)
        return { x: 0, y: 0 }
      }
      x = target.item.body.position.x - player.position.x
      y = target.item.body.position.y - player.position.y
    } else {
      x = target.x - player.position.x
      y = target.y - player.position.y
    }
    if (hypot(x, y) < 6) {
      target = null
      return { x: 0, y: 0 }
    }
  }
  return V.normalise({ x, y })
}
// A walking cat can brush along a load, but only a grip can really move it.
// Limit the inward component before contact so sprinting can't bypass its weight.
function brushPast(drive, sprint) {
  for (const o of things) {
    if (o.done || o === held) continue
    const q = closest(o)
    if (q.d > 22 + V.magnitude(drive)) continue
    const edge = V.rotate({ x: q.x, y: q.y }, o.body.angle)
    const n = V.normalise(V.sub(V.add(o.body.position, edge), player.position))
    const into = V.dot(drive, n)
    if (into <= 0) continue
    // A direct sprint can smash glass even though we cap the shove.
    if (sprint && o.fragile && into > 6 && q.d <= 22 + into * 0.85) {
      impact(o, into * 0.72)
      if (o.done) continue
    }
    const give = 0.24 / (o.mass * o.mass)
    const allowed = max(0, q.d - (o.mass < 2 ? 21 : 22)) + into * give
    if (into > allowed) drive = V.sub(drive, V.mult(n, into - allowed))
  }
  return drive
}
// A corner can bite into the leading edge of a load. Turning or backing up
// immediately releases the extra drag, even if the edge is still touching.
function cornerDrag(o, dir, turn, dt) {
  if (demo || turn || o.id === 2 || (!dir.x && !dir.y)) {
    o.blocked = 0
    return 1
  }
  let caught = false
  for (const pair of engine.pairs.list) {
    if (!pair.isActive || (pair.bodyA !== o.body && pair.bodyB !== o.body)) continue
    const side = pair.bodyA === o.body ? -1 : 1
    if (side * V.dot(dir, pair.collision.normal) > 0.35 && V.dot(o.body.velocity, dir) < 1.45) {
      caught = true
      break
    }
  }
  o.blocked = caught ? o.blocked + dt : 0
  if (o.blocked >= 0.18 && o.blocked - dt < 0.18 && elapsed >= (o.hintAt || 0)) {
    o.hintAt = elapsed + 3
    floater(o.body.position.x, o.body.position.y - 82, 'Snag!')
    blip(138, 57, 0.15, 0, 'triangle')
    speak('Back up a step, then turn the load.', 2)
  }
  return o.blocked > 0.12 ? 0.44 : 1
}
function physics(dt) {
  elapsed += dt
  feedback -= dt
  const dir = walkIntent(),
    run = keys.has('ShiftLeft') || keys.has('ShiftRight') || pressing.run
  const turn = Number(keys.has('KeyE') || !!pressing.right) - Number(keys.has('KeyQ') || !!pressing.left)
  const moving = !!(dir.x || dir.y)
  let drive = V.mult(dir, (run ? 9.2 : 5.25) * (held ? 1.02 - held.mass * 0.084 : 1))
  const p = player.position
  if (held) {
    const o = held,
      b = o.body
    drive = V.mult(drive, cornerDrag(o, dir, turn, dt))
    // A grip follows the same physical point of the load as it turns.
    const arm = V.rotate(handle, b.angle),
      delta = V.sub(V.sub(p, b.position), arm)
    const separation = V.magnitude(delta)
    if (separation > 115) {
      drop()
      speak('Lost my grip. Grab it again!')
    } else {
      const shift = V.mult(delta, o.id === 2 ? 0.42 : 0.25)
      const desired = V.add(drive, shift)
      const blend = 0.46 - o.mass * 0.052
      Body.setVelocity(b, V.add(b.velocity, V.mult(V.sub(desired, b.velocity), blend)))
      const spin = turn * 0.043
      const torque = clamp((V.cross(arm, delta) / max(1300, V.magnitudeSquared(arm))) * 0.045, -0.022, 0.022)
      Body.setAngularVelocity(b, turn ? spin : b.angularVelocity * 0.62 + torque)
      drive = V.add(
        V.sub(drive, V.mult(delta, o.id === 2 ? 0.045 : 0.22)),
        V.mult({ x: -arm.y, y: arm.x }, spin)
      )
    }
  }
  Body.setVelocity(player, demo ? drive : brushPast(drive, run && moving))
  const old = { ...p }
  for (const b of [player, ...things.filter((o) => !o.done).map((o) => o.body)]) {
    if (b.item?.launch > elapsed && V.magnitude(b.velocity) > 2) {
      burst(b.position.x, b.position.y, '#ff852e', 2)
    }
    if (!demo && b.item) {
      const o = b.item
      b.frictionAir =
        held === o
          ? 0.08
          : elapsed < o.launch
          ? 0.038
          : elapsed < o.slideUntil
          ? o.id === 17
            ? 0.035
            : 0.11
          : min(0.32, 0.12 + 0.046 * o.mass)
    }
    b.before = { ...b.velocity }
    b.spin = (b.angularVelocity * (b.item?.w || 0)) / 2
  }
  if (held?.id === 13 && (run || turn) && moving && elapsed - (held.grabbedAt || 0) > 0.18) mischief(held)
  Engine.update(engine, dt * 1000)
  collisions()
  if (demo && (elapsed >= 90 || smashed === things.length)) {
    finish()
    return
  }
  if (!demo) {
    for (const o of things)
      if (o.order && !o.done) {
        const v = o.body.position
        if (
          v.x >= job.door[0] + 60 &&
          abs(v.y - job.door[1]) < 110 &&
          max(...o.body.vertices.map((t) => t.x)) > 1242
        ) {
          load(o)
          if (mode !== 'play') return
        }
      }
  }
  for (const o of things) o.flash = max(0, o.flash - dt)
  const dist = hypot(p.x - old.x, p.y - old.y)
  walkPhase += dist * 0.063
  if (abs(dir.x) > 0.16) face = Math.sign(dir.x)
  if (held && held.id !== 2) {
    face = held.body.position.x > p.x ? 1 : -1
    pose = 3
  } else pose = dist < 0.42 ? 0 : dir.y < -0.7 ? 4 : sin(walkPhase) < 0 ? 1 : 2
  walkDir = dist > 0.4 ? 1 : 0
  stick = moving && dist < 0.38 ? stick + dt : 0
  if (stick > 0.5) {
    speak(
      held ? 'Try Q or E to pivot. R rescues a stuck item.' : 'Steer around it or press Space to grab.',
      2
    )
    stick = -2
    if (target) target = null
  }
}
