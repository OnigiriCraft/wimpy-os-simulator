<script setup>
import { ref } from 'vue'

const props = defineProps({
  workloads: { type: Object, required: true }
})

const emit = defineEmits(['notify-info'])

const workloadMeta = [
  { key: '.Wimp', desc: 'コア基盤ランタイム＆共通ライブラリ' },
  { key: 'WimpyForms', desc: 'フォームベースUIフレームワーク' },
  { key: 'WMPF', desc: 'WimpyPresentationFoundation（WPF相当・カスタムタイトルバー＆W#）' },
  { key: 'WMUI3', desc: 'WimpyUI3（モダンUIワークロード）' },
  { key: 'Winilonia', desc: 'クロスプラットフォームUI（Avaloniaモチーフ）' }
]

const installing = ref(false)
const progress = ref(0)

const applyInstallation = () => {
  installing.value = true
  progress.value = 0
  const timer = setInterval(() => {
    progress.value += 20
    if (progress.value >= 100) {
      clearInterval(timer)
      installing.value = false
      emit('notify-info', 'Wimpy Studio Installer', '選択されたワークロードの反映が完了しました。')
    }
  }, 180)
}
</script>

<template>
  <div class="h-full p-4 bg-slate-950 text-slate-100 flex flex-col justify-between gap-4 overflow-auto">
    <div class="space-y-3">
      <h3 class="text-base font-bold text-white">Wimpy Studio Installer</h3>
      <p class="text-xs text-slate-400">
        導入するワークロードを選択してください（体験モード）。
      </p>

      <div class="space-y-2">
        <label
          v-for="item in workloadMeta"
          :key="item.key"
          class="flex items-start gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer hover:border-sky-500/50"
        >
          <input
            v-model="workloads[item.key]"
            type="checkbox"
            class="mt-1 accent-sky-400"
          />
          <div>
            <div class="text-sm font-semibold text-white">{{ item.key }}</div>
            <div class="text-xs text-slate-400">{{ item.desc }}</div>
          </div>
        </label>
      </div>
    </div>

    <div class="space-y-2">
      <div v-if="installing" class="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
        <div
          class="h-full bg-sky-400 transition-all duration-150"
          :style="{ width: `${progress}%` }"
        />
      </div>
      <button
        type="button"
        :disabled="installing"
        @click="applyInstallation"
        class="w-full py-2.5 rounded-xl text-sm font-semibold bg-sky-500 hover:bg-sky-400 disabled:opacity-50 text-slate-950 transition"
      >
        {{ installing ? `適用中... (${progress}%)` : 'ワークロードを適用' }}
      </button>
    </div>
  </div>
</template>
