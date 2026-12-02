import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import type { Mood, Pet } from '../types'
import { makeColors } from './make-colors.js'

// ---------------------------------------------------------------- state

const PANE = 'clay-pet'
const pet = atom({ plugin: 'clay-pet', key: 'pet' } as const, {
  mood: 'wave',
  tool: '',
  since: 0,
  pets: 0,
  tools: 0,
} as Pet, { shape: 'pet-1' })
const frame = atom({ plugin: 'clay-pet', key: 'frame' } as const, 0)

// ---------------------------------------------------------------- look

const { theme, problems } = makeColors({
  label: 'Clay',
  roles: { accent: '#c96442', danger: '#b8372e', success: '#4f7a3a', warning: '#a8730f', pro: '#7a5aa6' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f1ebe2',
        'surface-1': '#f6f1ea',
        'surface-2': '#fbf8f3',
        'text-primary': '#2b211b',
        'text-secondary': '#55463b',
        'text-muted': '#6b5b4e',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1c1714',
        'surface-1': '#241e1a',
        'surface-2': '#2b2420',
        'surface-3': '#302824',
        'text-primary': '#f2e9e1',
        'text-secondary': '#d2c5b9',
        'text-muted': '#ab9c8f',
      },
    },
  },
})

// A slow backdrop: warm motes drifting up, and a tiny Claude that peeks in
// from the top-right corner now and then, blinks, and ducks away again.
const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<style>
.bg{fill:#f1ebe2}.mote{fill:#d97757;opacity:.14}.glow{fill:#e8a487;opacity:.18}
@media (prefers-color-scheme: dark){.bg{fill:#1c1714}.mote{fill:#e08a68;opacity:.12}.glow{fill:#c96442;opacity:.10}}
.mote{animation:rise 38s linear infinite}
.m2{animation-duration:46s;animation-delay:-12s}.m3{animation-duration:52s;animation-delay:-25s}
.m4{animation-duration:41s;animation-delay:-31s}.m5{animation-duration:57s;animation-delay:-7s}
@keyframes rise{from{transform:translateY(120px)}to{transform:translateY(-1150px)}}
.glow{animation:breathe 18s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}
.peek{animation:peek 16s ease-in-out infinite}
@keyframes peek{0%,62%,100%{transform:translateY(-70px)}70%,90%{transform:translateY(0)}}
.peye{animation:pblink 16s steps(1) infinite;transform-box:fill-box;transform-origin:center}
@keyframes pblink{0%,77%,79%,100%{transform:scaleY(1)}78%{transform:scaleY(.1)}}
.parm{animation:pwave 16s ease-in-out infinite;transform-box:fill-box;transform-origin:left center}
@keyframes pwave{0%,80%,90%,100%{transform:rotate(0)}82%,86%{transform:rotate(-35deg)}84%,88%{transform:rotate(10deg)}}
</style>
<rect class="bg" x="-2000" y="-2000" width="6000" height="6000"/>
<circle class="glow" cx="300" cy="820" r="260"/>
<circle class="glow" cx="1350" cy="260" r="220"/>
<g>
<circle class="mote" cx="180" cy="1000" r="5"/><circle class="mote m2" cx="420" cy="1000" r="3"/>
<circle class="mote m3" cx="760" cy="1000" r="4"/><circle class="mote m4" cx="1040" cy="1000" r="6"/>
<circle class="mote m5" cx="1300" cy="1000" r="3"/><circle class="mote m2" cx="1500" cy="1000" r="5"/>
<circle class="mote m4" cx="90" cy="1000" r="3"/><circle class="mote m3" cx="600" cy="1000" r="5"/>
</g>
<svg viewBox="0 0 1400 875" preserveAspectRatio="xMaxYMin meet" width="100%" height="100%">
<g transform="translate(1260,0)"><g class="peek">
<rect x="0" y="6" width="64" height="40" fill="#d97757"/>
<rect class="parm" x="64" y="18" width="8" height="12" fill="#d97757"/>
<rect class="peye" x="16" y="24" width="6" height="12" fill="#1a1410"/>
<rect class="peye" x="42" y="24" width="6" height="12" fill="#1a1410"/>
</g></g>
</svg>
</svg>`

const LOOK: ThemeSetArgs = { colors: theme, backdrop: { scene: 'clay-motes', glass: { blur: 18 } } }

// ---------------------------------------------------------------- the pet (SVG)

const BODY = '#d97757'
const INK = '#1a1410'

function eyes(mood: Mood): string {
  switch (mood) {
    case 'happy':
      return `<path d="M15 22l4-4 4 4M41 22l4-4 4 4" stroke="${INK}" stroke-width="3" fill="none"/>`
    case 'love':
      return `<path class="beat" d="M19 24l-4-4a2.4 2.4 0 0 1 4-3a2.4 2.4 0 0 1 4 3zM45 24l-4-4a2.4 2.4 0 0 1 4-3a2.4 2.4 0 0 1 4 3z" fill="#c0392b"/>`
    case 'oops':
      return `<path d="M15 14l7 7M22 14l-7 7M41 14l7 7M48 14l-7 7" stroke="${INK}" stroke-width="3"/>`
    case 'sleep':
      return `<rect x="15" y="20" width="8" height="2" fill="${INK}"/><rect x="41" y="20" width="8" height="2" fill="${INK}"/>`
    default:
      return `<g class="eyes"><rect x="16" y="12" width="6" height="12" fill="${INK}"/><rect x="42" y="12" width="6" height="12" fill="${INK}"/></g>`
  }
}

function fx(mood: Mood): string {
  switch (mood) {
    case 'thinking':
      return `<g fill="#c9b8a8"><circle class="t1" cx="86" cy="-2" r="3"/><circle class="t2" cx="96" cy="-14" r="5"/><circle class="t3" cx="110" cy="-30" r="8"/></g>`
    case 'working':
      return `<g font-family="monospace" font-weight="bold" fill="#c96442" font-size="11"><text class="c1" x="-26" y="10">&lt;/&gt;</text><text class="c2" x="76" y="4">{ }</text><text class="c3" x="82" y="30">01</text></g>`
    case 'happy':
      return `<g fill="#f2b84b"><path class="s1" d="M-14 -6l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/><path class="s2" d="M84 -14l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><path class="s3" d="M92 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g>`
    case 'oops':
      return `<path class="drop" d="M70 -2q4 7 0 10q-4-3 0-10z" fill="#6fa8dc"/>`
    case 'sleep':
      return `<g font-family="sans-serif" font-weight="bold" fill="#9c8b7d"><text class="z1" x="72" y="0" font-size="10">z</text><text class="z2" x="82" y="-12" font-size="13">z</text><text class="z3" x="94" y="-26" font-size="16">Z</text></g>`
    case 'love':
      return `<g fill="#e0607e"><path class="h1" d="M-10 6l-6-6a3.5 3.5 0 0 1 6-4.5a3.5 3.5 0 0 1 6 4.5z"/><path class="h2" d="M82 -2l-6-6a3.5 3.5 0 0 1 6-4.5a3.5 3.5 0 0 1 6 4.5z"/><path class="h3" d="M90 26l-4-4a2.4 2.4 0 0 1 4-3a2.4 2.4 0 0 1 4 3z"/></g>`
    default:
      return ''
  }
}

const COMMON = `*{transform-box:fill-box}
.pet,.body{transform-origin:center bottom}.armL{transform-origin:right center}.armR{transform-origin:left center}
.shadow{fill:#000;opacity:.13;transform-origin:center}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@keyframes blink{0%,94%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
@keyframes look{0%,40%,100%{transform:translateX(0)}50%,60%{transform:translateX(-3px)}70%,85%{transform:translateX(3px)}}
@keyframes float{0%{transform:translateY(6px);opacity:0}25%{opacity:1}100%{transform:translateY(-26px);opacity:0}}
@keyframes twinkle{0%,100%{transform:scale(.3) rotate(0);opacity:0}50%{transform:scale(1.2) rotate(45deg);opacity:1}}
.eyes{transform-origin:center}`

const MOTION: Record<Mood, string> = {
  idle: `.pet{animation:bob 2.4s ease-in-out infinite}.eyes{animation:blink 4.2s infinite,look 9s ease-in-out infinite}
.shadow{animation:sh 2.4s ease-in-out infinite}@keyframes sh{50%{transform:scaleX(.9)}}`,
  wave: `.pet{animation:bob 1.2s ease-in-out infinite}.armR{animation:wave .45s ease-in-out infinite alternate}
.eyes{animation:blink 3s infinite}@keyframes wave{from{transform:rotate(-55deg)}to{transform:rotate(15deg)}}`,
  thinking: `.pet{animation:tilt 3s ease-in-out infinite}.eyes{transform:translate(4px,-4px)}
.armL{animation:chin 3s ease-in-out infinite}
@keyframes tilt{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(3deg)}}
@keyframes chin{0%,100%{transform:rotate(0)}50%{transform:rotate(-40deg)}}
.t1,.t2,.t3{animation:pop 1.8s ease-in-out infinite;transform-origin:center;opacity:0}.t2{animation-delay:.3s}.t3{animation-delay:.6s}
@keyframes pop{0%{opacity:0;transform:scale(.3)}30%,70%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.1)}}`,
  working: `.pet{animation:scurry .36s ease-in-out infinite}.lA{animation:step .18s ease-in-out infinite alternate}
.lB{animation:step .18s ease-in-out infinite alternate-reverse}
.armL,.armR{animation:tap .2s ease-in-out infinite alternate}.armR{animation-delay:.1s}
.eyes{animation:blink 2.5s infinite}
.c1,.c2,.c3{animation:float 1.4s ease-out infinite}.c2{animation-delay:.45s}.c3{animation-delay:.9s}
@keyframes scurry{0%,100%{transform:translateX(-2px)}50%{transform:translateX(2px) translateY(-1px)}}
@keyframes step{from{transform:translateY(0)}to{transform:translateY(-4px)}}
@keyframes tap{from{transform:rotate(-20deg)}to{transform:rotate(20deg)}}`,
  happy: `.pet{animation:jump .8s cubic-bezier(.3,.7,.4,1) infinite}.shadow{animation:shj .8s ease-in-out infinite}
.armL{animation:cheerL .4s ease-in-out infinite alternate}.armR{animation:cheerR .4s ease-in-out infinite alternate}
.s1,.s2,.s3{animation:twinkle 1.1s ease-in-out infinite;transform-origin:center}.s2{animation-delay:.35s}.s3{animation-delay:.7s}
@keyframes jump{0%,100%{transform:translateY(0) scale(1.08,.9)}15%{transform:translateY(0) scale(.95,1.06)}50%{transform:translateY(-20px) scale(1,1)}85%{transform:translateY(0) scale(1.06,.92)}}
@keyframes shj{50%{transform:scaleX(.55);opacity:.06}}
@keyframes cheerL{from{transform:rotate(0)}to{transform:rotate(50deg)}}@keyframes cheerR{from{transform:rotate(0)}to{transform:rotate(-50deg)}}`,
  oops: `.pet{animation:shake .14s linear infinite}.drop{animation:drip 1.2s ease-in infinite}
@keyframes shake{0%,100%{transform:translateX(-3px)}50%{transform:translateX(3px)}}
@keyframes drip{0%{transform:translateY(0);opacity:1}100%{transform:translateY(22px);opacity:0}}`,
  sleep: `.body{animation:breathe 3.6s ease-in-out infinite}.pet{transform:translateY(4px)}
.z1,.z2,.z3{animation:float 3.6s ease-out infinite}.z2{animation-delay:1.2s}.z3{animation-delay:2.4s}
@keyframes breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.04,1.07)}}`,
  love: `.pet{animation:bounce .6s ease-in-out infinite}.beat{animation:beat .6s ease-in-out infinite;transform-origin:center}
.h1,.h2,.h3{animation:float 1.6s ease-out infinite}.h2{animation-delay:.5s}.h3{animation-delay:1s}
@keyframes bounce{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-8px) rotate(3deg)}}
@keyframes beat{50%{transform:scale(1.25)}}`,
}

function petSvg(mood: Mood): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 130" width="200" height="130" shape-rendering="crispEdges">
<style>${COMMON}
${MOTION[mood]}</style>
<ellipse class="shadow" cx="100" cy="114" rx="38" ry="5"/>
<g transform="translate(68,52)">
<g class="pet">
<g class="body">
<rect class="armL" x="-8" y="14" width="8" height="12" fill="${BODY}"/>
<rect class="armR" x="64" y="14" width="8" height="12" fill="${BODY}"/>
<rect x="0" y="0" width="64" height="40" fill="${BODY}"/>
${eyes(mood)}
</g>
<rect class="lA" x="5" y="40" width="6" height="14" fill="${BODY}"/>
<rect class="lB" x="17" y="40" width="6" height="14" fill="${BODY}"/>
<rect class="lA" x="41" y="40" width="6" height="14" fill="${BODY}"/>
<rect class="lB" x="53" y="40" width="6" height="14" fill="${BODY}"/>
</g>
${fx(mood)}
</g>
</svg>`
}

const SVGS = Object.fromEntries(
  (Object.keys(MOTION) as Mood[]).map(mood => [mood, petSvg(mood)]),
) as Record<Mood, string>

// ---------------------------------------------------------------- the pet (terminal)

const TERM: Record<Mood, string[][]> = {
  idle: [
    [' ▐▛███▜▌ ', '▝▜█████▛▘', '  ▘▘ ▝▝  '],
    [' ▐▛███▜▌ ', '▝▜█████▛▘', '  ▘▘ ▝▝  '],
    [' ▐█████▌ ', '▝▜█████▛▘', '  ▘▘ ▝▝  '],
  ],
  wave: [
    [' ▐▛███▜▌▗', '▝▜█████▛▘', '  ▘▘ ▝▝  '],
    [' ▐▛███▜▌ ', '▝▜█████▛▀', '  ▘▘ ▝▝  '],
  ],
  thinking: [
    [' ▐▛███▜▌  ·', '▝▜█████▛▘  ', '  ▘▘ ▝▝    '],
    [' ▐▛███▜▌ ·∘', '▝▜█████▛▘  ', '  ▘▘ ▝▝    '],
    [' ▐▛███▜▌·∘○', '▝▜█████▛▘  ', '  ▘▘ ▝▝    '],
  ],
  working: [
    [' ▐▛███▜▌  </>', '▝▜█████▛▘    ', '  ▘▝ ▘▝      '],
    ['  ▐▛███▜▌ { }', ' ▝▜█████▛▘   ', '   ▝▘ ▝▘     '],
  ],
  happy: [
    ['✦▐^███^▌ ', '▝▜█████▛▘', '  ▘▘ ▝▝  '],
    [' ▐^███^▌✧', '▗▟█████▙▖', '         '],
  ],
  oops: [
    [' ▐x███x▌ ;', '▝▜█████▛▘ ', '  ▘▘ ▝▝   '],
    ['  ▐x███x▌;', ' ▝▜█████▛▘', '   ▘▘ ▝▝  '],
  ],
  sleep: [
    [' ▐▄███▄▌ z ', '▝▜█████▛▘  ', '  ▘▘ ▝▝    '],
    [' ▐▄███▄▌  Z', '▝▜█████▛▘  ', '  ▘▘ ▝▝    '],
  ],
  love: [
    [' ▐♥███♥▌ ♡', '▝▜█████▛▘ ', '  ▘▘ ▝▝   '],
    [' ▐♥███♥▌♥ ', '▝▜█████▛▘ ', '  ▘▘ ▝▝   '],
  ],
}

// ---------------------------------------------------------------- words

function caption(p: Pet): string {
  switch (p.mood) {
    case 'wave': return 'Xin chào! 👋'
    case 'idle': return 'Đang chờ bạn…'
    case 'thinking': return 'Đang suy nghĩ…'
    case 'working': return `Đang chạy ${p.tool || 'công cụ'}…`
    case 'happy': return 'Xong rồi! ✨'
    case 'oops': return 'Ối, có lỗi rồi…'
    case 'sleep': return 'Zzz… (bấm để đánh thức)'
    case 'love': return 'Hihi, thích quá ♥'
  }
}

const STATUS: Record<Mood, string> = {
  wave: '(•‿•)/', idle: '(•‿•)', thinking: '(•_•)…', working: '(•̀ᴗ•́)⌨',
  happy: '\\(^‿^)/', oops: '(×_×);', sleep: '(-_-)zZ', love: '(♥‿♥)',
}

// ---------------------------------------------------------------- behaviour

type Dollar = EngineInterface

let ticking = false

async function setMood($: Dollar, mood: Mood, tool?: string, extra?: Partial<Pet>): Promise<number> {
  const now = await $.clock.now()
  await update($, pet, p => ({ ...p, ...extra, mood, tool: tool ?? p.tool, since: now }))
  $.ui.status(`${STATUS[mood]} Mini Claude`)
  return now
}

// Go back to `to` after `ms`, unless something else changed the mood meanwhile.
function settle($: Dollar, stamp: number, to: Mood, ms: number): void {
  $.clock.after(ms, () => {
    void (async () => {
      const now = await $.clock.now()
      await update($, pet, p => (p.since === stamp ? { ...p, mood: to, since: now } : p))
      const p = await read($, pet)
      $.ui.status(`${STATUS[p.mood]} Mini Claude`)
    })()
  })
}

let commandReady = false
const seen: Record<string, string> = {}
function mark(where: string, surface: string): void {
  seen[where] = surface
}

async function openPane($: Dollar, isAsked: boolean): Promise<string> {
  if (!commandReady) {
    commandReady = true
    try {
      await $.command.register({ name: 'clay-pet', description: 'Mở bảng Mini Claude' })
    } catch (error) {
      $.ui.log(`clay-pet: command: ${String(error)}`)
    }
  }
  const opened = await $.ui.open({ id: PANE, title: 'Mini Claude' })
  if (!opened.isPlaced) {
    $.ui.log(`clay-pet: pane not placed: ${opened.reason}`)
    if (isAsked) {
      $.ui.toast(`Bảng Mini Claude chưa hiện được: ${opened.reason}`)
    }
    return `chưa đặt được (${opened.reason})`
  }
  return 'đã đặt'
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.log(unpainted)
    }
    try {
      await $.theme.set(LOOK)
    } catch (error) {
      $.ui.log(String(error))
      await $.theme.set({ colors: theme })
    }

    void openPane($, false)

    const stamp = await setMood($, 'wave')
    settle($, stamp, 'idle', 3000)

    // Doze off after 90 s of nothing happening.
    $.clock.every(15000, () => {
      void (async () => {
        const p = await read($, pet)
        const now = await $.clock.now()
        if (p.mood === 'idle' && now - p.since > 90000) {
          await setMood($, 'sleep')
        }
      })()
    })

    return next(e)
  })

  on('command.run', { command: 'clay-pet' }, async $ => {
    const placed = await openPane($, true)
    const surfaces = await $.session.surfaces()
    const panes = await $.ui.panes()
    const pane = panes.find(one => one.id === PANE)
    const drawn = Object.entries(seen).map(([k, v]) => `${k}@${v}`).join(', ') || 'chưa lần nào'
    return {
      text: [
        `Bảng Mini Claude: ${placed}.`,
        `Thiết bị đang xem: ${surfaces.join(', ') || 'không có'}.`,
        `Bảng: ${pane ? (pane.isShown ? 'đang hiện' : 'mở nhưng đang ẩn') : 'không có trong danh sách'}.`,
        `Đã vẽ: ${drawn}.`,
      ].join('\n'),
    }
  })

  on('prompt.submit', async ($, e, next) => {
    if (e.command === undefined && /^\/?clay-pet\s*$/i.test(e.text.trim())) {
      await openPane($, true)
      return next(e)
    }
    void openPane($, false)
    await setMood($, 'thinking')
    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    const name = String(e.tool).replace(/^mcp__[^_]+(?:_[^_]+)*?__/, '')
    const before = await read($, pet)
    await setMood($, 'working', name, { tools: before.tools + 1 })
    const ran = await next(e)
    if ('isError' in ran && ran.isError === true) {
      const stamp = await setMood($, 'oops')
      settle($, stamp, 'thinking', 2500)
    } else {
      await setMood($, 'thinking')
    }
    return ran
  })

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      if (e.reason === 'answer') {
        settle($, await setMood($, 'happy'), 'idle', 4000)
      } else if (e.reason === 'aborted') {
        await setMood($, 'idle')
      } else {
        settle($, await setMood($, 'oops'), 'idle', 4000)
      }
    }
    return next(e)
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    mark('Pane', e.surface)
    const { Box, Text, Button } = $.ui.resolve(e)
    const p = await read($, pet)

    const petIt = async (): Promise<void> => {
      const cur = await read($, pet)
      settle($, await setMood($, 'love', undefined, { pets: cur.pets + 1 }), 'idle', 3500)
    }
    const jump = async (): Promise<void> => {
      settle($, await setMood($, 'happy'), 'idle', 3000)
    }

    const stats = `Đã vuốt ve ${p.pets} lần · ${p.tools} lần dùng công cụ`

    if (e.surface === 'terminal') {
      if (!ticking) {
        ticking = true
        $.clock.every(450, () => {
          void update($, frame, n => (n + 1) % 1000)
        })
      }
      const n = await read($, frame)
      const frames = TERM[p.mood]
      const art = frames[n % frames.length] ?? []
      return (
        <Box flexDirection="column">
          {art.map(line => <Text color="#d97757">{line}</Text>)}
          <Text bold>{caption(p)}</Text>
          <Text dimColor>{stats}</Text>
          <Box flexDirection="row" gap={1}>
            <Button onPress={petIt}>Vuốt ve</Button>
            <Button onPress={jump}>Nhảy!</Button>
          </Box>
        </Box>
      )
    }

    const { Svg } = $.ui.resolve(e)
    return (
      <Box flexDirection="column" alignItems="center" gap={1}>
        <Button label="Vuốt ve Mini Claude" plain onPress={petIt}>
          <Svg source={SVGS[p.mood]} alt={`Mini Claude: ${caption(p)}`} width={200} height={130} isInteractive />
        </Button>
        <Text bold>{caption(p)}</Text>
        <Text dimColor>{stats}</Text>
        <Box flexDirection="row" gap={1}>
          <Button variant="primary" onPress={petIt}>Vuốt ve ♥</Button>
          <Button variant="secondary" onPress={jump}>Nhảy!</Button>
        </Box>
      </Box>
    )
  })

  // Always-visible mini pet in the band above the prompt, with a button that opens the pane.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    mark('AbovePrompt', e.surface)
    if (e.props.hasSurvey) {
      return next(e)
    }
    const { Box, Text, Button } = $.ui.resolve(e)
    const p = await read($, pet)
    const open = async (): Promise<void> => { await openPane($, true) }
    if (e.surface === 'terminal') {
      return (
        <Box flexDirection="row" gap={1}>
          <Text color="#d97757">{STATUS[p.mood]}</Text>
          <Text dimColor>{caption(p)}</Text>
          <Button key="open" label="Mở bảng" onPress={open} />
        </Box>
      )
    }
    const { Svg } = $.ui.resolve(e)
    return (
      <Box flexDirection="row" alignItems="center" gap={1}>
        <Svg source={SVGS[p.mood]} alt={`Mini Claude: ${caption(p)}`} width={72} height={47} isInteractive />
        <Text>{caption(p)}</Text>
        <Button key="open" label="Mở bảng Mini Claude" onPress={open} />
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    mark('Backdrop', e.surface)
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    return <Svg source={SCENE} alt="Những hạt bụi ấm trôi lên, và một Claude nhỏ thỉnh thoảng ló ra ở góc" isInteractive />
  })
}
