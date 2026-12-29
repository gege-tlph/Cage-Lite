// Decoration only: without this script, or with reduced motion, the page shows the plain screenshots.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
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

  // Terminal: covers over the screenshot's own text move away, so the typed letters are the real ones.
  const win = document.querySelector('.win')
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
          const n = Math.min(letters, Math.floor((now - start) / pace)), x = 573 + n * 11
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
  const pet = document.querySelector('.pet'), perch = pet.parentNode, hop = pet.querySelector('.hop'), look = pet.querySelector('.look')
  let x = 0, aim = 0, phase = 0, mouse = null
  pet.classList.add('climb')
  wait(1900).then(() => pet.classList.remove('climb'))
  const jump = () => { pet.classList.add('jump'); setTimeout(() => pet.classList.remove('jump'), 300) }
  pet.addEventListener('click', jump)
  document.querySelector('.btn.main').addEventListener('pointerenter', jump)
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') mouse = [e.clientX, e.clientY] }, { passive: true })
  whileSeen(perch, dt => {
    if (!mouse || pet.classList.contains('climb')) return
    const area = perch.getBoundingClientRect(), w = pet.getBoundingClientRect().width, home = area.width * .93 - w
    aim = clamp(mouse[0] - area.left - w / 2, 0, area.width - w) - home
    const gap = aim - x, move = Math.abs(gap) < 3 ? 0 : clamp(gap * 4, -460, 460) * dt
    x += move
    phase = move ? phase + dt * 16 : 0
    const bob = Math.round(Math.abs(Math.sin(phase)) * 5)
    pet.style.transform = `translate(${x.toFixed(1)}px,${-bob}px)`
    const cx = area.left + home + x + w / 2
    look.setAttribute('transform', `translate(${clamp((mouse[0] - cx) / 6, -46, 46).toFixed(1)} ${clamp((mouse[1] - area.bottom) / 9, -26, 40).toFixed(1)})`)
  })

  // The gate: packets queue behind the bars until all eleven checks have passed.
  const zh = document.documentElement.lang.startsWith('zh')
  const say = zh
    ? { shut: '外网已关闭', open: '外网已放行', cut: '代理断开，外网已关闭', button: '断开代理', check: (i, n) => `${i}/11 ${n}`, names: ['环境外出站约束', '终端检测通道', 'DNS 与解析约束', '系统时区与语言', '浏览器时区与语言', '共享文件与宿主私有目录', '宿主管理接口', '代理故障关闭', 'UDP 出站约束', 'IPv6 出站约束', '出口符合已保存规则'] }
    : { shut: 'Internet access closed', open: 'Internet access open', cut: 'Proxy lost, internet access closed', button: 'Cut the proxy', check: (i, n) => `${i}/11 ${n}`, names: ['Outbound limits', 'Terminal check channel', 'DNS and resolution limits', 'System time zone and language', 'Browser time zone and language', 'Shared files and private folders', 'Host management interface', 'Closed when the proxy fails', 'UDP outbound limits', 'IPv6 outbound limits', 'Exit matches the saved rule'] }
  const gate = document.querySelector('.gate')
  gate.classList.add('shut')
  gate.innerHTML = `<svg class="scene" viewBox="0 0 700 380" aria-hidden="true">
<path fill="#f47a4e" d="M0 0h350v380H0z"/><path fill="#f3f2ee" d="M350 0h350v380H350z"/>
<g class="flow"></g>
<g class="globe"><circle cx="596" cy="170" r="84"/><g fill="none"><ellipse class="spin" cx="596" cy="170" rx="42" ry="84"/><path d="M512 170h168M526 124h140M526 216h140"/></g></g>
<path fill="#20201f" d="M0 326h700v54H0zM296 0h108v26H296z"/>
<g class="bolt" fill="#20201f"><path d="M306 0h18v330h-18zM341 0h18v330h-18zM376 0h18v330h-18z"/></g>
<svg x="58" y="216" width="190" height="110" viewBox="116 274 694 402" overflow="hidden"><g class="hop" fill="#fffdf8"><path d="M190 274h547v700H190z"/><path class="claw" d="M116 441h76v94h-76z"/><path class="claw" d="M735 441h75v94h-75z"/><path class="eyes" fill="#20201f" d="M338 345h51v95h-51zM537 345h51v95h-51z"/></g></svg>
</svg><div class="steps" aria-hidden="true">${'<i></i>'.repeat(11)}</div><div class="say"><p></p><button type="button" id="cut-proxy" disabled></button></div>`
  const text = gate.querySelector('p'), button = gate.querySelector('button'), marks = [...gate.querySelectorAll('.steps i')]
  const flow = gate.querySelector('.flow'), crab = gate.querySelector('.hop'), spin = gate.querySelector('.spin')
  text.textContent = say.shut; button.textContent = say.button
  let open = false, turn = 0
  const lanes = [66, 104, 142, 180, 218].map((y, i) => ({ y, speed: 120 + (i * 37) % 60, next: i * .22, bits: [] }))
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
        const stop = open || bit.x > 288 ? limit : Math.min(limit, 286)
        if (bit.x < stop) bit.x = Math.min(stop, bit.x + lane.speed * (bit.x > 288 ? 1.7 : 1) * dt)
        limit = bit.x - 20
        const pull = clamp((bit.x - 400) / 120, 0, 1)
        bit.el.setAttribute('transform', `translate(${bit.x.toFixed(1)} ${(lane.y + (163 - lane.y) * pull * .6).toFixed(1)})`)
      }
      while (lane.bits[0]?.x > 560) lane.bits.shift().el.remove()
    }
    if (open) { turn += dt * 1.6; spin.setAttribute('rx', Math.abs(Math.cos(turn) * 84).toFixed(1)) }
  })
  const check = async () => {
    marks.forEach(m => m.classList.remove('ok'))
    for (let i = 0; i < 11; i++) { text.textContent = say.check(i + 1, say.names[i]); await wait(230); marks[i].classList.add('ok') }
    await wait(200)
    gate.classList.remove('shut'); open = true; text.textContent = say.open; button.disabled = false
    crab.style.transform = 'translateY(-110px)'; await wait(280); crab.style.transform = ''
  }
  button.addEventListener('click', async () => {
    button.disabled = true; open = false; gate.classList.add('shut'); marks.forEach(m => m.classList.remove('ok'))
    text.textContent = say.cut; await wait(2200); check()
  })
  const first = new IntersectionObserver(([e]) => { if (e.isIntersecting) { first.disconnect(); wait(900).then(check) } }, { threshold: .6 })
  first.observe(gate)

  // The Claude Desktop picture leans towards the mouse.
  const shot = document.querySelector('.row.flip>img')
  shot.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return
    const r = shot.getBoundingClientRect()
    shot.style.transform = `perspective(1200px) rotateY(${((e.clientX - r.left) / r.width - .5) * 9}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 7}deg)`
  })
  shot.addEventListener('pointerleave', () => { shot.style.transform = '' })
}
