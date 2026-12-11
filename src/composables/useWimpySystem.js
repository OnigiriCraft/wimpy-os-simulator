import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useSound } from './useSound'

const STORAGE_KEY = 'wimpy_os_state_v1'

const DEFAULT_WEW_CONFIG = {
  windowType: 'custom', // 'custom' | 'native' | 'dialog'
  theme: 'wimpy-dark',
  accent: 'sky',
  width: 720,
  height: 480
}

export function useWimpySystem() {
  const { muted, volume, playBoot, playError, playWarning, playInfo } = useSound()

  const phase = ref('boot') // 'boot' | 'oobe' | 'desktop' | 'restarting' | 'shutdown'
  const viewportWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1280)

  const settings = ref({
    theme: 'wimpy-dark',
    defaultWindowType: 'custom', // 'custom' | 'native' | 'dialog'
    responsiveMode: 'auto', // 'auto' | 'mobile' | 'desktop'
    uacEnabled: true,
    userName: 'Guest',
    oobeCompleted: false
  })

  const license = ref({
    activated: false,
    edition: 'Wimpy 11 Sim Edition (Trial)',
    key: ''
  })

  const workloads = ref({
    '.Wimp': true,
    WimpyForms: true,
    WMPF: true,
    WMUI3: false,
    Winilonia: false
  })

  const virtualFiles = ref({
    'Wimpy:\Wimpy\SystemWimpy\wimpykernel.sys': {
      type: 'system',
      content: 'Wimpy Kernel Simulation v1.0 (SystemWimpy)'
    },
    'Wimpy:\Wimpy\SystemWimpy\default.wmi': {
      type: 'wmi',
      content: JSON.stringify(DEFAULT_WEW_CONFIG, null, 2)
    },
    'Wimpy:\Users\Guest\Desktop\welcome.wiml': {
      type: 'wiml',
      content: '<wimpy-page title="Welcome to Wimpy Net"><h1>Hello from Wimpy!</h1><p>This page is rendered as .wiml inside Widge.</p></wimpy-page>'
    },
    'Wimpy:\Projects\WimpyStudio\MainWindow.w#': {
      type: 'wsharp',
      content: `window MainWindow : WimpyWindow {
  title = "WMPF Custom TitleBar App";
  customTitleBar = true;

  on Click(btn) {
    showInfo("W# Event Fired!");
  }
}`
    },
    'Wimpy:\Projects\WimpyStudio\window-preset.wew': {
      type: 'wew',
      content: JSON.stringify({ windowType: 'custom', width: 680, height: 460 }, null, 2)
    }
  })

  const customApps = ref([])
  const windows = ref([])
  const zCounter = ref(10)
  const uacRequest = ref(null) // { title, description, onApprove, onReject }
  const dialogModal = ref(null) // { kind: 'info'|'warning'|'error', title, message }

  const isMobile = computed(() => {
    if (settings.value.responsiveMode === 'mobile') return true
    if (settings.value.responsiveMode === 'desktop') return false
    return viewportWidth.value < 640
  })

  const saveState = () => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          settings: settings.value,
          license: license.value,
          workloads: workloads.value,
          virtualFiles: virtualFiles.value,
          customApps: customApps.value,
          muted: muted.value,
          volume: volume.value
        })
      )
    } catch {
      // Ignore storage quota errors
    }
  }

  const loadState = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const data = JSON.parse(raw)
      if (data.settings) settings.value = { ...settings.value, ...data.settings }
      if (data.license) license.value = { ...license.value, ...data.license }
      if (data.workloads) workloads.value = { ...workloads.value, ...data.workloads }
      if (data.virtualFiles) virtualFiles.value = { ...virtualFiles.value, ...data.virtualFiles }
      if (Array.isArray(data.customApps)) customApps.value = data.customApps
      if (typeof data.muted === 'boolean') muted.value = data.muted
      if (typeof data.volume === 'number') volume.value = data.volume
    } catch {
      // Ignore corrupt storage
    }
  }

  watch([settings, license, workloads, virtualFiles, customApps, muted, volume], saveState, {
    deep: true
  })

  const showDialog = (kind, title, message) => {
    if (kind === 'error') playError()
    else if (kind === 'warning') playWarning()
    else playInfo()
    dialogModal.value = { kind, title, message }
  }

  const requestElevation = (title, description, onApprove) => {
    if (!settings.value.uacEnabled) {
      onApprove?.()
      return
    }
    playWarning() // UAC plays warning sound ("Negative 15")
    uacRequest.value = {
      title,
      description,
      onApprove: () => {
        uacRequest.value = null
        onApprove?.()
      },
      onReject: () => {
        uacRequest.value = null
      }
    }
  }

  const openWindow = (appId, opts = {}) => {
    const launch = (asAdmin) => {
      const id = `${appId}-${Date.now()}-${Math.floor(Math.random() * 1000)}`
      zCounter.value += 1
      const offset = (windows.value.length % 6) * 24
      windows.value.push({
        id,
        appId,
        title: opts.title || appId,
        asAdmin: Boolean(asAdmin),
        windowType: opts.windowType || settings.value.defaultWindowType,
        minimized: false,
        maximized: false,
        zIndex: zCounter.value,
        initialPos: opts.initialPos || { x: 70 + offset, y: 56 + offset },
        width: opts.width || 720,
        height: opts.height || 480,
        payload: opts.payload || null
      })
    }

    if (opts.asAdmin) {
      requestElevation(
        `${opts.title || appId} — 管理者として実行`,
        'このアプリを仮想の管理者権限 (Wimpy\Administrator) で起動しますか？',
        () => launch(true)
      )
    } else {
      launch(false)
    }
  }

  const focusWindow = (id) => {
    const win = windows.value.find((w) => w.id === id)
    if (!win) return
    win.minimized = false
    zCounter.value += 1
    win.zIndex = zCounter.value
  }

  const closeWindow = (id) => {
    windows.value = windows.value.filter((w) => w.id !== id)
  }

  const minimizeWindow = (id) => {
    const win = windows.value.find((w) => w.id === id)
    if (win) win.minimized = true
  }

  const toggleMaximizeWindow = (id) => {
    const win = windows.value.find((w) => w.id === id)
    if (win) win.maximized = !win.maximized
  }

  const parseWewOrWmi = (rawJson) => {
    const parsed = JSON.parse(rawJson)
    if (parsed.windowType) settings.value.defaultWindowType = parsed.windowType
    if (parsed.theme) settings.value.theme = parsed.theme
    playInfo()
    return parsed
  }

  const startBootSequence = (targetAfterBoot) => {
    phase.value = 'boot'
    playBoot()
    setTimeout(() => {
      if (targetAfterBoot) {
        phase.value = targetAfterBoot
      } else {
        phase.value = settings.value.oobeCompleted ? 'desktop' : 'oobe'
      }
    }, 1800)
  }

  const restartSystem = () => {
    phase.value = 'restarting'
    windows.value = []
    setTimeout(() => {
      startBootSequence(settings.value.oobeCompleted ? 'desktop' : 'oobe')
    }, 1500)
  }

  const shutdownSystem = () => {
    // Shutdown intentionally has no sound
    phase.value = 'shutdown'
    windows.value = []
  }

  const resetAllSimulation = () => {
    localStorage.removeItem(STORAGE_KEY)
    window.location.reload()
  }

  const onResize = () => {
    viewportWidth.value = window.innerWidth
  }

  onMounted(() => {
    loadState()
    window.addEventListener('resize', onResize)
    startBootSequence()
  })

  onUnmounted(() => {
    window.removeEventListener('resize', onResize)
  })

  return {
    phase,
    viewportWidth,
    isMobile,
    settings,
    license,
    workloads,
    virtualFiles,
    customApps,
    windows,
    uacRequest,
    dialogModal,
    muted,
    volume,
    playBoot,
    playError,
    playWarning,
    playInfo,
    showDialog,
    requestElevation,
    openWindow,
    focusWindow,
    closeWindow,
    minimizeWindow,
    toggleMaximizeWindow,
    parseWewOrWmi,
    startBootSequence,
    restartSystem,
    shutdownSystem,
    resetAllSimulation
  }
}
