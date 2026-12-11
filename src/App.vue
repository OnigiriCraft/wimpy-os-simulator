<script setup>
import { ref } from 'vue'
import { useWimpySystem } from './composables/useWimpySystem'
import WindowFrame from './components/WindowFrame.vue'
import UacModal from './components/UacModal.vue'
import WidgeBrowser from './apps/WidgeBrowser.vue'
import WimpyStudioApp from './apps/WimpyStudioApp.vue'
import WimpyStudioInstaller from './apps/WimpyStudioInstaller.vue'
import TerminalApp from './apps/TerminalApp.vue'
import ExplorerApp from './apps/ExplorerApp.vue'
import SettingsApp from './apps/SettingsApp.vue'
import SimpleSuiteApp from './apps/SimpleSuiteApp.vue'

const {
  phase,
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
} = useWimpySystem()

const startMenuOpen = ref(false)

const presetApps = [
  { id: 'widge', label: 'Widge' },
  { id: 'wimilot', label: 'Wimilot' },
  { id: 'studio', label: 'Wimpy Studio' },
  { id: 'installer', label: 'Studio Installer' },
  { id: 'word', label: 'Wimpy Word' },
  { id: 'point', label: 'Wimpy Point' },
  { id: 'explorer', label: 'エクスプローラー' },
  { id: 'terminal', label: 'ターミナル' },
  { id: 'taskmgr', label: 'タスクマネージャー' },
  { id: 'settings', label: '設定' }
]

const handleLaunchApp = (appId, asAdmin = false, customApp = null) => {
  startMenuOpen.value = false
  if (customApp) {
    openWindow('custom', {
      title: customApp.name,
      asAdmin,
      payload: customApp
    })
    return
  }
  const found = presetApps.find((a) => a.id === appId)
  openWindow(appId, {
    title: found ? found.label : appId,
    asAdmin
  })
}

const completeOobe = () => {
  settings.value.oobeCompleted = true
  phase.value = 'desktop'
  playInfo()
}
</script>

<template>
  <div class="relative w-screen h-[100dvh] overflow-hidden bg-slate-950 text-slate-100">
    <!-- Boot / Restart Screen -->
    <div
      v-if="phase === 'boot' || phase === 'restarting'"
      class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-white gap-4 p-6 text-center"
    >
      <div class="w-12 h-12 rounded-full border-4 border-sky-400/30 border-t-sky-400 animate-spin" />
      <div class="text-lg font-bold tracking-wide">
        {{ phase === 'restarting' ? 'Wimpy を再起動しています…' : 'Wimpy 起動中…' }}
      </div>
      <div class="text-xs text-slate-400">
        ブラウザ上の仮想体験シミュレーター (Wimpy:\Wimpy\SystemWimpy)
      </div>
    </div>

    <!-- Shutdown Screen (No Sound) -->
    <div
      v-else-if="phase === 'shutdown'"
      class="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black text-slate-300 gap-4 p-6 text-center"
    >
      <p class="text-sm">Wimpy 仮想セッションは停止しました。</p>
      <button
        type="button"
        @click="startBootSequence()"
        class="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-sm font-semibold"
      >
        電源を入れる（起動音再生）
      </button>
    </div>

    <!-- OOBE Screen -->
    <div
      v-else-if="phase === 'oobe'"
      class="fixed inset-0 z-40 flex items-center justify-center bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-4"
    >
      <div class="w-full max-w-md rounded-2xl bg-slate-900/90 border border-white/15 p-6 space-y-4 shadow-2xl">
        <h1 class="text-xl font-bold text-white">Wimpy セットアップ（体験）</h1>
        <p class="text-xs text-slate-300 leading-relaxed">
          本環境はブラウザ上で動作する Wimpy OS 体験シミュレーターです。実際のシステムやファイルには影響しません。
        </p>
        <div class="space-y-1">
          <label class="text-xs text-slate-400">ユーザー名</label>
          <input
            v-model="settings.userName"
            type="text"
            class="w-full px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-sm outline-none"
          />
        </div>
        <button
          type="button"
          @click="completeOobe"
          class="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm"
        >
          Wimpy デスクトップへ進む
        </button>
      </div>
    </div>

    <!-- Desktop Environment -->
    <template v-else>
      <div
        class="relative w-full h-[calc(100dvh-48px)] bg-gradient-to-br from-slate-900 via-sky-950/60 to-slate-950 p-3 overflow-hidden"
        @click="startMenuOpen = false"
      >
        <!-- Desktop Icons -->
        <div class="grid grid-cols-3 sm:grid-cols-2 gap-2 w-fit max-w-full">
          <button
            v-for="app in presetApps"
            :key="app.id"
            type="button"
            @click.stop="handleLaunchApp(app.id, false)"
            class="flex flex-col items-center gap-1 p-2.5 rounded-xl hover:bg-white/10 active:bg-white/15 w-24 text-center transition"
          >
            <div class="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-xs font-bold text-sky-200">
              {{ app.label.slice(0, 2) }}
            </div>
            <span class="text-[11px] leading-tight line-clamp-2">{{ app.label }}</span>
          </button>

          <!-- Custom Built Apps -->
          <button
            v-for="cApp in customApps"
            :key="cApp.id"
            type="button"
            @click.stop="handleLaunchApp('custom', false, cApp)"
            class="flex flex-col items-center gap-1 p-2.5 rounded-xl hover:bg-white/10 active:bg-white/15 w-24 text-center transition"
          >
            <div class="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-xs font-bold text-emerald-200">
              W#
            </div>
            <span class="text-[11px] leading-tight line-clamp-2">{{ cApp.name }}</span>
          </button>
        </div>

        <!-- Windows -->
        <WindowFrame
          v-for="w in windows"
          :key="w.id"
          :win="w"
          :is-mobile="isMobile"
          @focus="focusWindow"
          @close="closeWindow"
          @minimize="minimizeWindow"
          @toggle-maximize="toggleMaximizeWindow"
          @run-admin="(appId) => handleLaunchApp(appId, true, w.payload)"
        >
          <WidgeBrowser v-if="w.appId === 'widge'" />
          <WimpyStudioApp
            v-else-if="w.appId === 'studio'"
            :workloads="workloads"
            :custom-apps="customApps"
            :virtual-files="virtualFiles"
            @open-installer="handleLaunchApp('installer', false)"
            @notify-info="(t, m) => showDialog('info', t, m)"
            @notify-error="(t, m) => showDialog('error', t, m)"
          />
          <WimpyStudioInstaller
            v-else-if="w.appId === 'installer'"
            :workloads="workloads"
            @notify-info="(t, m) => showDialog('info', t, m)"
          />
          <TerminalApp
            v-else-if="w.appId === 'terminal'"
            :is-admin="w.asAdmin"
            :license="license"
            :workloads="workloads"
            @notify-info="(t, m) => showDialog('info', t, m)"
            @notify-error="(t, m) => showDialog('error', t, m)"
          />
          <ExplorerApp
            v-else-if="w.appId === 'explorer'"
            :virtual-files="virtualFiles"
            @load-wew-wmi="parseWewOrWmi"
            @notify-info="(t, m) => showDialog('info', t, m)"
            @notify-error="(t, m) => showDialog('error', t, m)"
          />
          <SettingsApp
            v-else-if="w.appId === 'settings'"
            :settings="settings"
            :license="license"
            :muted="muted"
            :volume="volume"
            @update:muted="(v) => (muted = v)"
            @update:volume="(v) => (volume = v)"
            @play-boot="playBoot"
            @play-error="playError"
            @play-warning="playWarning"
            @play-info="playInfo"
            @restart="restartSystem"
            @reset-all="resetAllSimulation"
            @notify-info="(t, m) => showDialog('info', t, m)"
            @notify-error="(t, m) => showDialog('error', t, m)"
          />
          <SimpleSuiteApp
            v-else
            :mode="w.appId"
            :windows="windows"
            :custom-app="w.payload"
            @close-window="closeWindow"
            @notify-info="(t, m) => showDialog('info', t, m)"
          />
        </WindowFrame>

        <!-- Start Menu -->
        <div
          v-if="startMenuOpen"
          @click.stop
          class="fixed bottom-12 left-2 right-2 sm:right-auto sm:w-80 rounded-2xl bg-slate-900/95 border border-white/15 p-3 shadow-2xl z-40 space-y-3"
        >
          <div class="flex items-center justify-between px-1">
            <span class="text-xs font-bold text-white">Wimpy ({{ settings.userName }})</span>
            <span class="text-[11px] text-slate-400">{{ license.activated ? 'Licensed' : 'Trial' }}</span>
          </div>
          <div class="grid grid-cols-2 gap-1.5 max-h-60 overflow-auto">
            <button
              v-for="app in presetApps"
              :key="app.id"
              type="button"
              @click="handleLaunchApp(app.id, false)"
              class="text-left px-2.5 py-2 rounded-lg text-xs hover:bg-white/10 truncate"
            >
              {{ app.label }}
            </button>
          </div>
          <div class="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
            <button
              type="button"
              @click="startMenuOpen = false; restartSystem()"
              class="flex-1 py-1.5 rounded-lg text-xs bg-indigo-600/80 hover:bg-indigo-600"
            >
              再起動
            </button>
            <button
              type="button"
              @click="startMenuOpen = false; shutdownSystem()"
              class="flex-1 py-1.5 rounded-lg text-xs bg-slate-800 hover:bg-slate-700"
            >
              シャットダウン
            </button>
          </div>
        </div>
      </div>

      <!-- Taskbar -->
      <nav
        class="h-12 safe-bottom bg-slate-900/95 border-t border-white/15 px-2 flex items-center gap-1.5 overflow-x-auto"
      >
        <button
          type="button"
          @click.stop="startMenuOpen = !startMenuOpen"
          class="px-3 h-9 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs shrink-0"
        >
          Wimpy
        </button>

        <button
          v-for="w in windows"
          :key="w.id"
          type="button"
          @click="focusWindow(w.id)"
          class="px-2.5 h-9 rounded-lg text-xs truncate max-w-[140px] shrink-0 border transition"
          :class="!w.minimized ? 'bg-white/15 border-sky-400/40 text-white' : 'bg-slate-800/60 border-transparent text-slate-400'"
        >
          {{ w.title }}
        </button>
      </nav>
    </template>

    <!-- UAC Modal -->
    <UacModal :request="uacRequest" />

    <!-- Info / Warning / Error Dialog -->
    <div
      v-if="dialogModal"
      class="fixed inset-0 z-[998] flex items-center justify-center bg-black/60 p-4"
    >
      <div class="w-full max-w-sm rounded-2xl bg-slate-900 border border-white/15 p-5 space-y-3 shadow-2xl">
        <div class="text-sm font-bold text-white">{{ dialogModal.title }}</div>
        <p class="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">{{ dialogModal.message }}</p>
        <div class="flex justify-end">
          <button
            type="button"
            @click="dialogModal = null"
            class="px-4 py-1.5 rounded-lg text-xs font-semibold bg-sky-500 text-slate-950"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
