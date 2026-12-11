<script setup>
import { ref } from 'vue'

const props = defineProps({
  mode: { type: String, required: true }, // 'wimilot' | 'word' | 'point' | 'taskmgr'
  windows: { type: Array, default: () => [] },
  customApp: { type: Object, default: null }
})

const emit = defineEmits(['close-window', 'notify-info'])

const promptText = ref('Wimpy Studio のワークロードとカスタムタイトルバーの使い方を教えて')
const replies = ref([
  'Wimilot だよ！Wimpy Studio では W# でコードを書きつつ、WMPF などでカスタムタイトルバーを試せるよ。'
])
const docText = ref('Wimpy Word 文書

ここはブラウザ上の仮想体験ドキュメントです。')
const slideIndex = ref(0)
const slides = [
  { title: 'Slide 1: Wimpy OS Experience', body: 'Wimpy: / Wimpy:\Wimpy\SystemWimpy' },
  { title: 'Slide 2: Widge & .wiml', body: 'Wpps:// / wpp:// and .wim / .wp domains' },
  { title: 'Slide 3: Wimpy Studio & W#', body: '.Wimp, WimpyForms, WMPF, WMUI3, Winilonia' }
]

const sendPrompt = () => {
  if (!promptText.value.trim()) return
  replies.value.push(`You: ${promptText.value}`)
  replies.value.push(`Wimilot: 「${promptText.value}」について、Wimpy体験空間からご案内しました！`)
  promptText.value = ''
}
</script>

<template>
  <div class="h-full p-4 bg-slate-950 text-slate-100 overflow-auto text-sm">
    <!-- Custom built app -->
    <div v-if="mode === 'custom' && customApp" class="space-y-3">
      <div class="text-xs px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-300 inline-block">
        自作アプリ ({{ customApp.template }})
      </div>
      <h3 class="text-lg font-bold">{{ customApp.name }}</h3>
      <pre class="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono overflow-auto">{{ customApp.code }}</pre>
    </div>

    <!-- Wimilot -->
    <div v-else-if="mode === 'wimilot'" class="h-full flex flex-col justify-between gap-3">
      <div class="space-y-2 overflow-auto">
        <div
          v-for="(r, i) in replies"
          :key="i"
          class="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs leading-relaxed"
        >
          {{ r }}
        </div>
      </div>
      <form @submit.prevent="sendPrompt" class="flex gap-2">
        <input
          v-model="promptText"
          type="text"
          class="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs outline-none"
          placeholder="Wimilot に質問..."
        />
        <button type="submit" class="px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-500 text-slate-950">
          送信
        </button>
      </form>
    </div>

    <!-- Wimpy Word -->
    <div v-else-if="mode === 'word'" class="h-full flex flex-col gap-2">
      <textarea
        v-model="docText"
        class="flex-1 p-3 rounded-xl bg-slate-900 border border-slate-800 text-sm outline-none resize-none"
      />
    </div>

    <!-- Wimpy Point -->
    <div v-else-if="mode === 'point'" class="h-full flex flex-col justify-between gap-4">
      <div class="flex-1 rounded-2xl bg-gradient-to-br from-indigo-900/60 to-slate-900 border border-indigo-500/30 p-6 flex flex-col justify-center items-center text-center space-y-2">
        <h3 class="text-xl font-bold text-white">{{ slides[slideIndex].title }}</h3>
        <p class="text-sm text-slate-300">{{ slides[slideIndex].body }}</p>
      </div>
      <div class="flex items-center justify-between">
        <button
          type="button"
          @click="slideIndex = (slideIndex - 1 + slides.length) % slides.length"
          class="px-3 py-1.5 rounded-lg bg-slate-800 text-xs"
        >
          前へ
        </button>
        <span class="text-xs text-slate-400">{{ slideIndex + 1 }} / {{ slides.length }}</span>
        <button
          type="button"
          @click="slideIndex = (slideIndex + 1) % slides.length"
          class="px-3 py-1.5 rounded-lg bg-slate-800 text-xs"
        >
          次へ
        </button>
      </div>
    </div>

    <!-- Task Manager -->
    <div v-else-if="mode === 'taskmgr'" class="space-y-3">
      <h3 class="font-bold text-white">タスクマネージャー（仮想プロセス）</h3>
      <div class="divide-y divide-slate-800 rounded-xl border border-slate-800 bg-slate-900">
        <div
          v-for="w in windows"
          :key="w.id"
          class="p-3 flex items-center justify-between gap-2 text-xs"
        >
          <div class="truncate">
            <span class="font-semibold text-white">{{ w.title }}</span>
            <span v-if="w.asAdmin" class="ml-2 text-amber-300">[管理者]</span>
          </div>
          <button
            type="button"
            @click="emit('close-window', w.id)"
            class="px-2.5 py-1 rounded bg-rose-600/80 hover:bg-rose-600 text-white shrink-0"
          >
            タスク終了
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
