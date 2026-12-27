let touch = matchMedia('(pointer:coarse)').matches
function show(title, html, ranked = false) {
  $('paper').classList.toggle('ranked', ranked)
  $('card').innerHTML = '<div class="eyebrow">Shwimp’s Moving Company</div><h1>' + title + '</h1>' + html
  $('overlay').hidden = false
  $('overlay').classList.remove('later')
  cancelInput()
  mix()
  $('paper').querySelector('button')?.focus({ preventScroll: true })
}
// The shared scoreboards. Offline, a job waits on this device and the game carries on as usual.
const scores = ShwimpScores.create({ game: 'shwimps-moving-company' }),
  boards = ['bungalow', 'loft', 'estate', 'arcade', 'observatory']
let contract,
  waiting = false
// The invoice opens complete, so it waits for its scoreboard. Never for long, and offline not at all.
async function postInvoice(total) {
  const id = boards[stage],
    board = document.querySelector('score-board')
  board.setAttribute('board', id)
  waiting = true
  $('overlay').classList.add('later')
  document.activeElement.blur() // or a key could press the first button unseen
  const posted = contract.finish({ [id]: total })
  let stop
  const drawn = new Promise((done) => {
    let status, rows
    const check = () => (status === 'local' || (status && rows)) && done()
    const options = { period: board.getAttribute('period') ?? 'today', limit: 3 }
    stop = scores.watch(id, options, () => {
      rows = true
      check()
    })
    posted.then((result) => {
      status = result.status
      if (status === 'posted') rows = false // from before this score. The next ones are on their way.
      check()
    })
  })
  await Promise.race([drawn, new Promise((done) => setTimeout(done, 800))])
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  stop()
  waiting = false
  $('overlay').classList.remove('later')
  if (mode === 'finish') $('card').querySelector('button').focus({ preventScroll: true })
}
function button(id, title, blue = false) {
  return '<button data-act="' + id + '" class="' + (blue ? 'blue' : '') + '">' + title + '</button>'
}
function pause(kind = 'help') {
  if (!['play', 'ready'].includes(mode)) return
  pausedFrom = mode
  mode = 'pause'
  let content =
    kind === 'reset'
      ? '<p>Restart this job? Your current invoice will be cleared.</p><div class="tools">' +
        button('resume', 'Keep playing') +
        button('restart', 'Restart', true) +
        '</div>'
      : (kind === 'audio'
          ? ''
          : '<p>' +
            (demo
              ? 'Smash all the furniture in 90 seconds. Sprint into things or shove them into walls!'
              : 'Move numbered items to the van. Red tags mean fragile! Walk past them and avoid hard hits. Cracked cargo still counts.') +
            '</p><div class="rules"><div><b>WASD / Arrows</b>Move · Hold Shift to run</div><div><b>Space</b>Grab nearby or let go</div><div><b>Q / E</b>Turn your load</div><div><b>R</b>Rescue a stuck piece</div></div><p>Or tap a piece to grab it, then tap or drag to steer. Use the toolbox buttons to turn or release.</p>') +
        '<label class="row">Music<input type="range" id="musicVol" value="' +
        round(musicVol * 100) +
        '"></label><label class="row">Effects<input type="range" id="sfxVol" value="' +
        round(sfxVol * 100) +
        '"></label>' +
        '<div class="tools">' +
        button('resume', 'Resume') +
        button('choose', 'Jobs', true) +
        button('restart', 'Restart', true) +
        '</div>'
  if (held && kind === 'help')
    content += '<div class="tools">' + button('rescue', 'Rescue ' + held.name, true) + '</div>'
  show(kind === 'audio' ? 'Sound check' : kind === 'reset' ? 'Start over?' : 'Moving manual', content)
}
function resume() {
  $('overlay').hidden = true
  mode = pausedFrom
  mix()
  canvas.focus()
}
function select() {
  if (mode !== 'jobs') {
    pausedFrom = mode
    selectMode = demo
  }
  mode = 'jobs'
  show(
    'Choose a job',
    '<div class="mode">' +
      button('cozy', 'Cozy Contracts', selectMode) +
      button('demo', 'Demolition Day', !selectMode) +
      '</div><p>' +
      (selectMode
        ? '90 seconds. Smash every piece. We’ll send the bill to somebody else.'
        : 'Take your time. Earn a clean-move bonus and extra cash for a quick delivery.') +
      '</p>' +
      jobs
        .map((j, i) => {
          const r = records[bestKey(i, selectMode)]
          return (
            '<button class="job" data-act="start' +
            i +
            '"><i style="background-image:url(' +
            images[j.map].src +
            ')"></i><span>' +
            j.name +
            '<small>' +
            (r
              ? '★'.repeat(r.stars) + ' · Best ' + (selectMode ? r.total + ' pts' : cash(r.total))
              : selectMode
              ? j.cargo.length + j.decor.length + ' breakables'
              : j.sub) +
            '</small></span></button>'
          )
        })
        .join('') +
      '<div class="tools">' +
      button('back', 'Back', true) +
      '</div>'
  )
}
let receiptHTML
function receipt({ speed, clean, total, stars, record }) {
  const parts = (a, b, c = '') =>
    '<div class="row ' + c + '"><span>' + a + '</span><strong>' + b + '</strong></div>'
  receiptHTML =
    '<h2>' +
    job.name +
    ' · ' +
    '★'.repeat(stars) +
    '☆'.repeat(3 - stars) +
    '</h2>' +
    '<div class="photos"><div data-act="before"><img src="' +
    preMove +
    '">BEFORE</div><div data-act="after"><img src="' +
    postMove +
    '">AFTER</div></div>' +
    '<div class="receipt">' +
    (demo
      ? parts('Items smashed', smashed + ' / ' + things.length) + parts('Time', Math.ceil(elapsed) + 's')
      : parts('Loaded ' + loaded + ' items', cash(earned)) +
        parts(
          losses.length && losses.length <= 2 ? 'Damage · ' + losses.join(', ') : 'Property damage',
          cash(-damage),
          damage ? 'bad' : ''
        ) +
        parts('Clean move + speed', cash(clean) + ' + ' + cash(speed))) +
    parts(
      record ? 'Personal best!' : demo ? 'Points' : 'Net profit',
      demo ? total + ' pts' : cash(total),
      'total' + (total < 0 ? ' bad' : '')
    ) +
    '</div><p>“' +
    (demo
      ? smashed === things.length
        ? 'At last. A business model that fits.'
        : 'You missed a spot.'
      : damage === 0
      ? 'No damages? I’ll check the van.'
      : stars === 2
      ? 'Let’s call it a renovation.'
      : 'We did technically move everything.') +
    '” — Catherine</p>' +
    '<div class="tools">' +
    button('next', stage < jobs.length - 1 ? 'Next job' : demo ? 'Contracts' : 'Demolition Day') +
    button('restart', 'Replay', true) +
    button('choose', 'Jobs', true) +
    '</div>'
  show(demo ? 'Damage report' : 'Final invoice', receiptHTML, !demo)
}
$('paper').onclick = (e) => {
  const id = e.target.closest('[data-act]')?.dataset.act
  if (!id) return
  unlock()
  if (id === 'back' && pausedFrom === 'finish') {
    mode = 'finish'
    show(demo ? 'Damage report' : 'Final invoice', receiptHTML, !demo)
    mix()
    return
  }
  if (id === 'before' || id === 'after') {
    $('zoom').hidden = false
    $('zoom').innerHTML = '<img alt="Move snapshot" src="' + (id === 'before' ? preMove : postMove) + '">'
    return
  }
  if (id === 'resume' || id === 'back') resume()
  else if (id === 'rescue') {
    resume()
    rescue()
  } else if (id === 'choose') select()
  else if (id === 'restart') start(stage, demo)
  else if (id === 'next') start((stage + 1) % jobs.length, stage === jobs.length - 1 ? !demo : demo)
  else if (id === 'cozy' || id === 'demo') {
    selectMode = id === 'demo'
    select()
  } else if (id.startsWith('start')) start(Number(id.at(-1)), selectMode)
}
$('zoom').onclick = () => ($('zoom').hidden = true)
$('paper').oninput = (e) => {
  if (e.target.id === 'musicVol') musicVol = e.target.valueAsNumber / 100
  else sfxVol = e.target.valueAsNumber / 100
  save()
  mix()
}
$('paper').onchange = (e) => {
  if (e.target.id === 'sfxVol') blip(400, 630)
}
const moves = [
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ShiftLeft',
  'ShiftRight',
  'KeyQ',
  'KeyE',
]
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || mode === 'loading') return
  const k = e.code
  if (k === 'Escape' || k === 'KeyP') {
    if (e.repeat) return
    if (!$('zoom').hidden) {
      $('zoom').hidden = true
      return
    }
    if (mode === 'pause') resume()
    else if (mode === 'jobs') $('paper').querySelector('[data-act="back"]').click()
    else pause()
    return
  }
  if (mode === 'finish' || mode === 'pause' || mode === 'jobs') {
    if (k === 'KeyR' && !e.repeat) start(stage, demo)
    // Choosing a name or a period leaves nothing focused. Enter still means the next job.
    if (
      k === 'Enter' &&
      !e.repeat &&
      mode === 'finish' &&
      !waiting &&
      $('zoom').hidden &&
      document.activeElement === document.body
    )
      $('card').querySelector('button').click()
    return
  }
  if (![...moves, 'Space', 'KeyR', 'KeyM'].includes(k)) return
  e.preventDefault()
  if (e.repeat) return
  unlock()
  if (k === 'KeyM') {
    musicVol = musicVol ? 0 : 0.32
    mix()
    save()
    return
  }
  go()
  if (k === 'Space') {
    target = null
    grab()
  } else if (k === 'KeyR') rescue()
  else keys.add(k)
})
addEventListener('keyup', (e) => keys.delete(e.code))
addEventListener('blur', () => {
  if (mode === 'play') pause()
})
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'play') pause()
  mix()
})
function point(e) {
  const r = canvas.getBoundingClientRect()
  return { x: ((e.clientX - r.x) * W) / r.width, y: ((e.clientY - r.y) * H) / r.height }
}
function itemAt(p) {
  return things
    .filter(
      (o) =>
        !o.done &&
        (closest(o, p).d < 9 ||
          (abs(p.x - o.body.position.x) < o.width * 0.42 &&
            o.body.position.y - p.y < (o.width * types[o.id][1][3]) / types[o.id][1][2] - 0.25 * o.h &&
            p.y < o.body.position.y))
    )
    .sort((a, b) => b.body.position.y - a.body.position.y)[0]
}
function buttonAt(p) {
  return buttons.find((b) => p.x >= b.x && p.y >= b.y && p.x <= b.x + b.w && p.y <= b.y + b.h)?.id
}
function aim(p) {
  if (p.x > job.door[0] + 28) p = { x: 1380, y: job.door[1] }
  target = p
}
canvas.onpointerdown = (e) => {
  if (!['play', 'ready'].includes(mode) || e.button !== 0) return
  touch = e.pointerType === 'touch'
  const p = point(e),
    id = buttonAt(p)
  unlock()
  if (id === 'jobs') {
    select()
    return
  }
  if (['pause', 'help', 'audio', 'reset'].includes(id)) {
    pause(id)
    return
  }
  if (id?.startsWith('item')) {
    inspection = things[Number(id.at(-1))]
    speak(
      inspection.name +
        (inspection.done
          ? ' is already on board.'
          : (inspection.fragile ? ' • Fragile' : '') + ' • ' + cash(inspection.fee) + ' on delivery.')
    )
    return
  }
  go()
  canvas.setPointerCapture(e.pointerId)
  if (id) {
    pressing[id] = e.pointerId
    if (id === 'grab') {
      target = null
      grab()
    }
    return
  }
  dragID = e.pointerId
  inspection = null
  const o = itemAt(p)
  if (o && !held && !demo) {
    if (closest(o).d < 78) {
      target = null
      grab(o)
    } else target = { ...o.body.position, item: o }
  } else if (o === held && held) {
    drop()
    target = null
  } else aim(p)
}
canvas.onpointermove = (e) => {
  cursor = point(e)
  hover = buttonAt(cursor)
  hoverItem = itemAt(cursor)
  canvas.style.cursor = hover ? 'pointer' : hoverItem ? 'grab' : 'default'
  if (e.pointerId === dragID && e.buttons && !target?.item) aim(cursor)
}
function release(e) {
  if (e.pointerId === dragID) dragID = null
  for (const [id, pid] of Object.entries(pressing)) if (pid === e.pointerId) delete pressing[id]
}
canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = release
canvas.onpointerleave = () => {
  hover = ''
  hoverItem = null
}
let last = 0,
  acc = 0
function tick(now) {
  const dt = min(0.08, (now - last) / 1000)
  last = now
  if (mode === 'play' || mode === 'ready' || waiting) {
    time += dt
    acc += dt
    while (acc >= 1 / 60) {
      if (mode === 'play') physics(1 / 60)
      acc -= 1 / 60
    }
    if (time > speakUntil) inspection = null
    render(dt)
  }
  requestAnimationFrame(tick)
}
txt('Opening the truck…', W / 2, H / 2, 44)
Promise.all([
  document.fonts.load('30px Fredoka'),
  document.fonts.load('24px Nunito'),
  ...artURLs.map((uri, i) => {
    const img = (images[i] = new Image())
    img.src = uri
    return img.decode()
  }),
]).then(() => {
  start()
  requestAnimationFrame(tick)
})
