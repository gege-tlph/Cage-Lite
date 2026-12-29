// The page reads the same without this script. With reduced motion the demos still work, but nothing moves by itself.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const $ = (sel, from = document) => from.querySelector(sel)
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const wait = ms => new Promise(done => setTimeout(done, ms))
// Calls step(seconds since the last frame) while the element is on screen.
const whileSeen = (el, step) => {
  let id = 0, last = 0
  const tick = now => { step(Math.min((now - last) / 1000, .05)); last = now; id = requestAnimationFrame(tick) }
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(id); id = 0
    if (e.isIntersecting) { last = performance.now(); id = requestAnimationFrame(tick) }
  }).observe(el)
}
const onceSeen = (el, threshold, run) => {
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); run() } }, { threshold })
  io.observe(el)
}
const jump = async crab => { crab.classList.add('jump'); await wait(290); crab.classList.remove('jump') }
for (const crab of document.querySelectorAll('.crab')) crab.addEventListener('click', () => jump(crab))
let mouse = null
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouse = [e.clientX, e.clientY] }, { passive: true })

// Folders: a click hands one to Claude or takes it back.
{
  const rooms = $('.rooms'), [mine, cage] = rooms.querySelectorAll('.shelf'), guest = $('.guest')
  const move = folder => {
    const all = [...rooms.querySelectorAll('.folder')], from = new Map(all.map(f => [f, f.getBoundingClientRect()]))
    const given = folder.parentNode === mine;
    (given ? cage : mine).append(folder); folder.setAttribute('aria-pressed', given)
    if (still) return
    for (const f of all) {
      const a = from.get(f), b = f.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top
      if (!dx && !dy) continue
      f.animate(f === folder
        ? [{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx / 2}px,${dy / 2 - 70}px) scale(1.15)`, offset: .5 }, { transform: 'none' }]
        : [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: f === folder ? 520 : 300, easing: 'cubic-bezier(.3,.7,.3,1)' })
    }
    if (given) wait(380).then(() => jump(guest))
  }
  for (const f of rooms.querySelectorAll('.folder')) { f.setAttribute('aria-pressed', f.parentNode === cage); f.addEventListener('click', () => { touched = true; move(f) }) }
  let touched = false
  if (!still) {
    const first = $('.folder', cage)
    mine.append(first)
    onceSeen(rooms, .5, async () => { await wait(700); if (!touched) move(first) })
  }
}

// The crab in three dimensions: cubes on the icon's own grid, drawn far to near.
{
  const canvas = $('#crab-3d'), ctx = canvas.getContext('2d'), cubes = new Map()
  const fill = (x0, x1, y0, y1, z0, z1) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) cubes.set(`${x},${y},${z}`, [x, y, z]) }
  fill(0, 10, 0, 6, 0, 5); fill(-1, -1, 3, 4, 2, 3); fill(11, 11, 3, 4, 2, 3)
  for (const x of [1, 3, 7, 9]) fill(x, x, 7, 8, 2, 3)
  const faces = []
  for (const [x, y, z] of cubes.values()) for (const [i, s] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) {
    const n = [0, 0, 0]; n[i] = s
    if (cubes.has(`${x + n[0]},${y + n[1]},${z + n[2]}`)) continue
    const mid = [x - 5, y - 4, z - 2.5], j = (i + 1) % 3, k = (i + 2) % 3
    const corners = [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].map(([a, b]) => { const c = [...mid]; c[i] += s / 2; c[j] += a; c[k] += b; return c })
    faces.push({ n, corners, eye: s === -1 && i === 2 && (x === 3 || x === 7) && (y === 1 || y === 2) })
  }
  let yaw = -.55, pitch = .22, speed = .5, grip = null, size = 1
  const draw = () => {
    const w = canvas.width, h = canvas.height, unit = Math.min(w / 17, h / 13)
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch)
    const turn = ([x, y, z]) => { const a = x * cy + z * sy, b = -x * sy + z * cy; return [a, y * cp - b * sp, y * sp + b * cp] }
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = 'rgb(5 24 66 / .45)'; ctx.beginPath()
    ctx.ellipse(w / 2, h / 2 + unit * 5.3, unit * (5.2 + Math.abs(cy)), unit * 1.25, 0, 0, 7); ctx.fill()
    const seen = []
    for (const f of faces) {
      const n = turn(f.n), pts = f.corners.map(turn), d = (pts[0][2] + pts[2][2]) / 2
      const c = [(pts[0][0] + pts[2][0]) / 2, (pts[0][1] + pts[2][1]) / 2]
      if (n[0] * c[0] + n[1] * c[1] + n[2] * (d + 30) >= 0) continue
      seen.push({ d, pts, eye: f.eye, light: clamp(.7 - n[1] * .34 - n[2] * .3 - n[0] * .24, .38, 1.12) })
    }
    seen.sort((a, b) => b.d - a.d)
    for (const f of seen) {
      const [r, g, b] = f.eye ? [34, 34, 33] : [246, 124, 80]
      ctx.fillStyle = ctx.strokeStyle = `rgb(${r * f.light} ${g * f.light} ${b * f.light})`
      ctx.beginPath()
      for (const [x, y, z] of f.pts) { const k = unit * 30 / (30 + z); ctx.lineTo(w / 2 + x * k, h / 2 + y * k) }
      ctx.closePath(); ctx.fill(); ctx.stroke()
    }
  }
  new ResizeObserver(() => {
    size = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(canvas.clientWidth * size); canvas.height = Math.round(canvas.clientHeight * size); draw()
  }).observe(canvas)
  canvas.addEventListener('pointerdown', e => { grip = [e.clientX, e.clientY, performance.now()]; canvas.setPointerCapture(e.pointerId) })
  canvas.addEventListener('pointermove', e => {
    if (!grip) return
    const now = performance.now(), dx = (e.clientX - grip[0]) * .011
    yaw -= dx; pitch = clamp(pitch + (e.clientY - grip[1]) * .006, -.35, .8)
    speed = clamp(-dx / Math.max((now - grip[2]) / 1000, .008), -9, 9); grip = [e.clientX, e.clientY, now]; draw()
  })
  for (const end of ['pointerup', 'pointercancel']) canvas.addEventListener(end, () => { grip = null })
  if (!still) whileSeen(canvas, dt => {
    if (grip) return
    speed += ((speed < 0 ? -.5 : .5) - speed) * Math.min(1, dt * 1.6); yaw += speed * dt; draw()
  })
}

if (!still) {
  // Terminal: covers over the screenshot's own text move away, so the typed letters are the real ones.
  const win = $('.win')
  const box = (cls = '') => { const i = document.createElement('i'); i.className = cls; win.append(i); return i }
  const rest = box(), line = box(), caret = box('caret')
  const put = (el, x, y, w, h) => { el.style.cssText = `left:${x / 19.94}%;top:${y / 11}%;width:${w / 19.94}%;height:${h / 11}%` }
  const lines = [[98, 38, 28, 2], [167, 76, 14, 1], [213, 21, 28, 2], [282, 11, 34, 1]] // y, letters, ms a letter, lines printed
  const type = async () => {
    for (const [y, letters, pace, printed] of lines) {
      put(rest, 409, y + 11.5, 1400, 345 - y - 11.5)
      const start = performance.now()
      await new Promise(done => {
        const step = now => {
          const n = clamp(Math.floor((now - start) / pace), 0, letters), x = 573 + n * 11
          put(line, x, y - 11.5, 1500 - x, 23); put(caret, x, y - 11, 11, 21)
          n < letters ? requestAnimationFrame(step) : done()
        }
        requestAnimationFrame(step)
      })
      await wait(220)
      const next = y + 23 * (printed + 1)
      put(rest, 409, next - 11.5, 1400, Math.max(0, 345 - next + 11.5))
      await wait(260)
    }
    line.remove(); rest.remove()
    put(caret, 573, 317, 11, 21); caret.classList.add('idle')
  }
  put(rest, 409, 80, 1400, 265); put(line, 0, 0, 0, 0); put(caret, 0, 0, 0, 0)
  wait(1200).then(type)

  // The crab walks along the window's top edge after the mouse.
  const pet = $('.pet'), perch = pet.parentNode, look = $('.look', pet)
  let x = 0
  pet.classList.add('climb')
  wait(1900).then(() => pet.classList.remove('climb'))
  $('.btn.main').addEventListener('pointerenter', () => jump(pet))
  whileSeen(perch, dt => {
    if (!mouse || pet.classList.contains('climb')) return
    const area = perch.getBoundingClientRect(), w = pet.getBoundingClientRect().width, home = area.width * .93 - w
    const gap = clamp(mouse[0] - area.left - w / 2, 0, area.width - w) - home - x
    const move = Math.abs(gap) < 3 ? 0 : clamp(gap * 4, -420, 420) * dt
    x += move
    pet.classList.toggle('walk', Math.abs(move) > dt * 30)
    pet.style.transform = `translateX(${x.toFixed(1)}px)`
    const cx = area.left + home + x + w / 2
    look.setAttribute('transform', `translate(${clamp((mouse[0] - cx) / 24, -11, 11).toFixed(1)} ${clamp((mouse[1] - area.bottom) / 36, -7, 9).toFixed(1)})`)
  })

  // The story: words darken as they are scrolled past.
  const story = $('.story p'), words = 'Segmenter' in Intl ? [...new Intl.Segmenter(document.documentElement.lang, { granularity: 'word' }).segment(story.textContent)].map(s => s.segment) : story.textContent.split(/(?<=\s)/)
  story.replaceChildren(...words.map(w => { const s = document.createElement('span'); s.textContent = w; return s }))
  const read = () => {
    const r = story.getBoundingClientRect(), done = clamp((innerHeight * .82 - r.top) / (r.height + innerHeight * .22), 0, 1) * words.length
    ;[...story.children].forEach((s, i) => { s.style.opacity = i < done ? 1 : .22 })
  }
  addEventListener('scroll', read, { passive: true }); addEventListener('resize', read); read()

  // The gate: packets queue behind the bars until all eleven checks have passed.
  const zh = document.documentElement.lang.startsWith('zh')
  const say = zh
    ? { shut: '外网已关闭', open: '外网已放行', cut: '代理断开，外网已关闭', button: '断开代理', names: ['环境外出站约束', '终端检测通道', 'DNS 与解析约束', '系统时区与语言', '浏览器时区与语言', '共享文件与宿主私有目录', '宿主管理接口', '代理故障关闭', 'UDP 出站约束', 'IPv6 出站约束', '出口符合已保存规则'] }
    : { shut: 'Internet access closed', open: 'Internet access open', cut: 'Proxy lost, internet access closed', button: 'Cut the proxy', names: ['Outbound limits', 'Terminal check channel', 'DNS and resolution limits', 'System time zone and language', 'Browser time zone and language', 'Shared files and private folders', 'Host management interface', 'Closed when the proxy fails', 'UDP outbound limits', 'IPv6 outbound limits', 'Exit matches the saved rule'] }
  const gate = $('.gate'), sitter = $('.guest').cloneNode(true)
  sitter.setAttribute('class', 'crab'); sitter.setAttribute('x', 62); sitter.setAttribute('y', 212); sitter.setAttribute('width', 187); sitter.setAttribute('height', 114); $('.hop', sitter).setAttribute('fill', '#fffdf8')
  gate.classList.add('shut')
  gate.innerHTML = `<svg class="scene" viewBox="0 0 700 380" aria-hidden="true">
<path fill="#f47a4e" d="M0 0h350v380H0z"/><path fill="#f3f2ee" d="M350 0h350v380H350z"/>
<g class="flow"></g>
<g class="globe"><circle cx="596" cy="170" r="84"/><g fill="none"><ellipse class="spin" cx="596" cy="170" rx="42" ry="84"/><path d="M512 170h168M526 124h140M526 216h140"/></g></g>
<path fill="#20201f" d="M0 326h700v54H0zM296 0h108v26H296z"/>
<g class="bolt" fill="#20201f"><path d="M306 0h18v330h-18zM341 0h18v330h-18zM376 0h18v330h-18z"/></g>
</svg><div class="steps" aria-hidden="true">${'<i></i>'.repeat(11)}</div><div class="say"><p></p><button type="button" id="cut-proxy" disabled></button></div>`
  $('.scene', gate).append(sitter)
  const text = $('p', gate), button = $('button', gate), marks = [...gate.querySelectorAll('.steps i')], flow = $('.flow', gate), spin = $('.spin', gate)
  text.textContent = say.shut; button.textContent = say.button
  let open = false, turn = 0
  const lanes = [62, 96, 130, 164, 190].map((y, i) => ({ y, speed: 120 + (i * 37) % 60, next: i * .22, bits: [] }))
  whileSeen(gate, dt => {
    for (const lane of lanes) {
      lane.next -= dt
      const tail = lane.bits.at(-1)
      if (lane.next <= 0 && (!tail || tail.x > 14)) {
        const el = document.createElementNS('http://www.w3.org/2000/svg', 'path')
        el.setAttribute('fill', '#20201f'); el.setAttribute('d', 'M0 0h14v14H0z'); flow.append(el)
        lane.bits.push({ el, x: -14 }); lane.next = .3 + Math.random() * .5
      }
      let limit = Infinity
      for (const bit of lane.bits) {
        const past = bit.x > 288, stop = open || past ? limit : Math.min(limit, 286)
        if (bit.x < stop) bit.x = Math.min(stop, bit.x + lane.speed * (past ? 1.7 : 1) * dt)
        limit = bit.x - 20
        bit.el.setAttribute('transform', `translate(${bit.x.toFixed(1)} ${(lane.y + (163 - lane.y) * clamp((bit.x - 400) / 120, 0, 1) * .6).toFixed(1)})`)
      }
      while (lane.bits[0]?.x > 560) lane.bits.shift().el.remove()
    }
    if (open) { turn += dt * 1.6; spin.setAttribute('rx', Math.abs(Math.cos(turn) * 84).toFixed(1)) }
  })
  const check = async () => {
    for (let i = 0; i < 11; i++) { text.textContent = `${i + 1}/11 ${say.names[i]}`; await wait(230); marks[i].classList.add('ok') }
    await wait(200)
    gate.classList.remove('shut'); open = true; text.textContent = say.open; button.disabled = false
    jump(sitter)
  }
  button.addEventListener('click', async () => {
    button.disabled = true; open = false; gate.classList.add('shut'); marks.forEach(m => m.classList.remove('ok'))
    text.textContent = say.cut; await wait(2200); check()
  })
  onceSeen(gate, .6, () => wait(900).then(check))

  // The race: both bars grow at one speed, 20 seconds of the measurement to a second here.
  const tracks = $('.tracks'), runs = [...tracks.querySelectorAll('.track')].map((el, i) => ({ bar: $('.lane i', el), crab: $('.runner', el), lane: $('.lane', el), end: i ? 54 : 80 }))
  const place = (r, s) => {
    const p = Math.min(s / r.end, 1), whole = r.lane.clientWidth * r.end / 80
    r.bar.style.transform = `scaleX(${p})`; r.crab.style.transform = `translateX(${Math.min(0, (p - 1) * whole + Math.max(0, 72 - p * whole))}px)`
  }
  runs.forEach(r => place(r, 0))
  onceSeen(tracks, .7, async () => {
    await wait(400); runs.forEach(r => r.crab.classList.add('walk'))
    const start = performance.now()
    const step = now => {
      const s = Math.max(0, now - start) / 1000 * 20
      for (const r of runs) { place(r, s); if (s >= r.end && r.crab.classList.contains('walk')) { r.crab.classList.remove('walk'); if (r.end === 54) jump(r.crab).then(() => wait(120)).then(() => jump(r.crab)) } }
      if (s < 80) requestAnimationFrame(step)
      else for (const r of runs) { r.bar.style.transform = r.crab.style.transform = '' }
    }
    requestAnimationFrame(step)
  })

  // Accounts fan out like cards.
  const fan = $('.fan')
  fan.classList.add('deck')
  onceSeen(fan, .6, () => wait(300).then(() => fan.classList.remove('deck')))

  // The Claude Desktop picture rises with the scroll and leans towards the mouse.
  const lean = $('.lean'), shot = $('img', lean)
  whileSeen(lean, () => {
    const r = lean.getBoundingClientRect(), rise = clamp((r.top - innerHeight * .35) / (innerHeight * .65), 0, 1)
    const on = mouse && mouse[0] > r.left && mouse[0] < r.right && mouse[1] > r.top && mouse[1] < r.bottom
    const tx = on ? (.5 - (mouse[1] - r.top) / r.height) * 5 : 0, ty = on ? ((mouse[0] - r.left) / r.width - .5) * 7 : 0
    shot.style.transform = `rotateX(${(rise * 28 + tx).toFixed(2)}deg) rotateY(${ty.toFixed(2)}deg) scale(${(1 - rise * .08).toFixed(3)})`
  })

  onceSeen($('.host'), .8, async () => { await wait(300); await jump($('.host')); await wait(140); jump($('.host')) })
}
