import './style.css'

const MODES = {
  focus: { label: 'Focus', minutes: 25, color: '#e74c3c' },
  short: { label: 'Short Break', minutes: 5, color: '#27ae60' },
  long: { label: 'Long Break', minutes: 15, color: '#3498db' },
}

let mode = 'focus'
let timeLeft = MODES.focus.minutes * 60
let isRunning = false
let intervalId = null
let sessions = 0

const app = document.querySelector('#app')

function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function getProgress() {
  const total = MODES[mode].minutes * 60
  return 1 - timeLeft / total
}

function playAlarm() {
  const ctx = new AudioContext()
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.frequency.value = 880
  gain.gain.setValueAtTime(0.3, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
  osc.start(ctx.currentTime)
  osc.stop(ctx.currentTime + 0.5)
}

function tick() {
  if (timeLeft <= 0) {
    stop()
    playAlarm()
    if (mode === 'focus') {
      sessions++
      document.title = 'Session complete!'
    } else {
      document.title = 'Break over!'
    }
    render()
    return
  }
  timeLeft--
  document.title = `${formatTime(timeLeft)} — ${MODES[mode].label}`
  render()
}

function start() {
  if (isRunning) return
  isRunning = true
  intervalId = setInterval(tick, 1000)
  render()
}

function stop() {
  isRunning = false
  clearInterval(intervalId)
  intervalId = null
}

function pause() {
  stop()
  render()
}

function reset() {
  stop()
  timeLeft = MODES[mode].minutes * 60
  document.title = 'Pomodoro Timer'
  render()
}

function switchMode(newMode) {
  mode = newMode
  reset()
}

function render() {
  const { label, color } = MODES[mode]
  const progress = getProgress()
  const circumference = 2 * Math.PI * 120
  const dashOffset = circumference * (1 - progress)

  app.innerHTML = `
    <main class="timer" style="--accent: ${color}">
      <header class="header">
        <h1>Pomodoro</h1>
        <p class="sessions">${sessions} session${sessions !== 1 ? 's' : ''} completed</p>
      </header>

      <nav class="modes" role="tablist">
        ${Object.entries(MODES)
          .map(
            ([key, { label: l }]) => `
          <button
            role="tab"
            aria-selected="${mode === key}"
            class="mode-btn ${mode === key ? 'active' : ''}"
            data-mode="${key}"
          >${l}</button>
        `,
          )
          .join('')}
      </nav>

      <div class="display">
        <svg class="ring" viewBox="0 0 260 260" aria-hidden="true">
          <circle class="ring-bg" cx="130" cy="130" r="120" />
          <circle
            class="ring-progress"
            cx="130"
            cy="130"
            r="120"
            style="stroke-dasharray: ${circumference}; stroke-dashoffset: ${dashOffset}"
          />
        </svg>
        <span class="time" aria-live="polite">${formatTime(timeLeft)}</span>
        <span class="mode-label">${label}</span>
      </div>

      <div class="controls">
        <button class="btn btn-primary" id="toggle">
          ${isRunning ? 'Pause' : timeLeft < MODES[mode].minutes * 60 ? 'Resume' : 'Start'}
        </button>
        <button class="btn btn-secondary" id="reset">Reset</button>
      </div>
    </main>
  `

  app.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchMode(btn.dataset.mode))
  })

  app.querySelector('#toggle').addEventListener('click', () => {
    isRunning ? pause() : start()
  })

  app.querySelector('#reset').addEventListener('click', reset)
}

render()
