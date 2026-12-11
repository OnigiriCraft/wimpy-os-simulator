<script setup>
import { ref } from 'vue'

const props = defineProps({
  workloads: { type: Object, required: true },
  customApps: { type: Array, required: true },
  virtualFiles: { type: Object, required: true }
})

const emit = defineEmits(['open-installer', 'notify-info', 'notify-error'])

const activeTab = ref('wsharp') // 'wsharp' | 'installer'
const selectedTemplate = ref('WMPF Custom TitleBar')
const appName = ref('MyCustomTitleApp')
const wsharpCode = ref(`// W# (Wimpy Sharp) - WMPF Custom TitleBar Sample
window MainWindow : WimpyWindow {
  title = "カスタムタイトルバー・ウィンドウ";
  useNativeTitleBar = false; // カスタムタイトルバー使用

  on Load() {
    log("Loaded on Wimpy:\\Wimpy\\SystemWimpy");
  }
}`)
const buildLog = ref('Ready (Wimpy Studio Simulation).')

const templates = [
  'WMPF Custom TitleBar',
  '.Wimp Console',
  'WimpyForms Desktop',
  'WMUI3 Modern App',
  'Winilonia Cross App'
]

const buildVirtualApp = () => {
  const cleanName = appName.value.trim() || 'WimpyCustomApp'
  props.customApps.push({
    id: `custom-${Date.now()}`,
    name: cleanName,
    template: selectedTemplate.value,
    code: wsharpCode.value
  })
  props.virtualFiles[`Wimpy:\Projects\WimpyStudio\${cleanName}.w#`] = {
    type: 'wsharp',
    content: wsharpCode.value
  }
  buildLog.value = `[Build Success] "${cleanName}" (${selectedTemplate.value}) built & added to Desktop!`
  emit('notify-info', 'ビルド完了', `${cleanName} を仮想デスクトップに追加しました。`)
}
</script>

<template>
  <div class="h-full flex flex-col bg-slate-950 text-slate-100">
    <div class="px-3 py-2 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <span class="text-xs font-bold px-2 py-1 rounded bg-purple-500/20 text-purple-300 border border-purple-400/30">
          Wimpy Studio (W#)
        </span>
        <select
          v-model="selectedTemplate"
          class="px-2.5 py-1 text-xs rounded bg-slate-800 border border-slate-700 outline-none"
        >
          <option v-for="t in templates" :key="t" :value="t">{{ t }}</option>
        </select>
      </div>
      <div class="flex items-center gap-2">
        <input
          v-model="appName"
          type="text"
          class="px-2.5 py-1 text-xs rounded bg-slate-800 border border-slate-700 w-36 outline-none"
          placeholder="アプリ名"
        />
        <button
          type="button"
          @click="buildVirtualApp"
          class="px-3 py-1 text-xs font-semibold rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950"
        >
          仮想ビルド＆配置
        </button>
        <button
          type="button"
          @click="emit('open-installer')"
          class="px-2.5 py-1 text-xs rounded bg-indigo-600 hover:bg-indigo-500 text-white"
        >
          Installer
        </button>
      </div>
    </div>

    <!-- Custom TitleBar Preview Strip -->
    <div class="px-4 py-2 bg-slate-900/60 border-b border-slate-800 flex items-center justify-between text-xs">
      <span class="text-slate-300">カスタムタイトルバー プレビュー: <b>{{ appName || 'App' }}</b></span>
      <span class="text-slate-400">ワークロード: {{ Object.entries(workloads).filter(([, v]) => v).map(([k]) => k).join(', ') || 'None' }}</span>
    </div>

    <!-- W# Editor -->
    <textarea
      v-model="wsharpCode"
      class="flex-1 p-4 font-mono text-xs bg-slate-950 text-sky-200 outline-none resize-none leading-relaxed"
    />

    <div class="px-4 py-2 bg-slate-900 border-t border-slate-800 text-xs font-mono text-emerald-300 truncate">
      {{ buildLog }}
    </div>
  </div>
</template>
