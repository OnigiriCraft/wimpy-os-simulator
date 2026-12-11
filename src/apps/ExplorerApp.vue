<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  virtualFiles: { type: Object, required: true }
})

const emit = defineEmits(['load-wew-wmi', 'notify-info', 'notify-error'])

const filterPrefix = ref('Wimpy:')
const selectedPath = ref('')

const paths = computed(() => {
  return Object.keys(props.virtualFiles).filter((p) =>
    p.toLowerCase().startsWith(filterPrefix.value.toLowerCase())
  )
})

const selectedFile = computed(() => {
  if (!selectedPath.value) return null
  return props.virtualFiles[selectedPath.value] || null
})

const applySelectedConfig = () => {
  if (!selectedFile.value) return
  if (selectedFile.value.type === 'wew' || selectedFile.value.type === 'wmi') {
    try {
      emit('load-wew-wmi', selectedFile.value.content)
      emit('notify-info', '設定読み込み完了', `${selectedPath.value} を適用しました。`)
    } catch {
      emit('notify-error', 'JSONパースエラー', '.wew / .wmi のJSON形式が不正です。')
    }
  }
}
</script>

<template>
  <div class="h-full flex flex-col bg-slate-950 text-slate-100">
    <div class="p-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center gap-2 text-xs">
      <button
        type="button"
        @click="filterPrefix = 'Wimpy:'"
        class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700"
      >
        Wimpy:
      </button>
      <button
        type="button"
        @click="filterPrefix = 'Wimpy:\\Wimpy\\SystemWimpy'"
        class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700"
      >
        SystemWimpy
      </button>
      <button
        type="button"
        @click="filterPrefix = 'Wimpy:\\Projects'"
        class="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700"
      >
        Projects
      </button>
      <span class="text-slate-400 ml-auto truncate">{{ filterPrefix }}</span>
    </div>

    <div class="flex-1 grid grid-cols-1 sm:grid-cols-2 min-h-0">
      <div class="border-b sm:border-b-0 sm:border-r border-slate-800 p-2 overflow-auto space-y-1">
        <button
          v-for="p in paths"
          :key="p"
          type="button"
          @click="selectedPath = p"
          class="w-full text-left px-2.5 py-2 rounded-lg text-xs font-mono truncate transition"
          :class="selectedPath === p ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30' : 'hover:bg-slate-900 text-slate-300'"
        >
          {{ p }}
        </button>
      </div>

      <div class="p-3 overflow-auto flex flex-col justify-between gap-3">
        <div v-if="selectedFile" class="space-y-2">
          <div class="text-xs font-mono text-sky-300 break-all">{{ selectedPath }}</div>
          <pre class="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200 whitespace-pre-wrap overflow-auto">{{ selectedFile.content }}</pre>
        </div>
        <div v-else class="text-xs text-slate-500">
          ファイルを選択すると内容を表示します。
        </div>

        <button
          v-if="selectedFile && (selectedFile.type === 'wew' || selectedFile.type === 'wmi')"
          type="button"
          @click="applySelectedConfig"
          class="px-3 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950"
        >
          .wew / .wmi ウィンドウ設定を適用
        </button>
      </div>
    </div>
  </div>
</template>
