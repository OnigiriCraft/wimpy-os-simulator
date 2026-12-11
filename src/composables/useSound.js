import { ref } from 'vue'

const muted = ref(false)
const volume = ref(0.75)

const SOUND_PATHS = {
  boot: '/audio/boot.mp3',
  error: '/audio/error.mp3',
  warning: '/audio/warning.mp3',
  info: '/audio/info.mp3'
}

function playFallbackTone(type) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)

    const now = ctx.currentTime
    gain.gain.setValueAtTime(Math.max(0.01, volume.value * 0.2), now)

    if (type === 'boot') {
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(320, now)
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.35)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45)
      osc.start(now)
      osc.stop(now + 0.46)
    } else if (type === 'error') {
      osc.type = 'sine'
      osc.frequency.setValueAtTime(980, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
      osc.start(now)
      osc.stop(now + 0.31)
    } else if (type === 'warning') {
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(260, now)
      osc.frequency.linearRampToValueAtTime(190, now + 0.28)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
      osc.start(now)
      osc.stop(now + 0.31)
    } else {
      osc.type = 'sine'
      osc.frequency.setValueAtTime(520, now)
      osc.frequency.setValueAtTime(680, now + 0.08)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22)
      osc.start(now)
      osc.stop(now + 0.23)
    }
  } catch {
    // Ignore audio context restrictions
  }
}

export function useSound() {
  const playSound = (key) => {
    if (muted.value) return
    if (key === 'shutdown') return // Shutdown has no sound

    const src = SOUND_PATHS[key]
    if (!src) return

    const audio = new Audio(src)
    audio.volume = Math.min(1, Math.max(0, volume.value))
    audio.play().catch(() => {
      playFallbackTone(key)
    })
  }

  return {
    muted,
    volume,
    playSound,
    playBoot: () => playSound('boot'),
    playError: () => playSound('error'),
    playWarning: () => playSound('warning'),
    playInfo: () => playSound('info')
  }
}
