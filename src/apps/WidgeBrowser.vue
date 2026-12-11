<script setup>
import { ref, computed } from 'vue'

const PAGES = {
  'Wpps://home.wim/index.wiml': {
    title: 'Wimpy Net Portal (.wiml)',
    protocol: 'Wpps://',
    body: 'Widge ブラウザへようこそ！Wimpy体験空間では https:// の代わりに Wpps:// や wpp://、拡張子は .wiml を使います。'
  },
  'Wpps://wimilot.wim/chat.wiml': {
    title: 'Wimilot Web Hub (.wiml)',
    protocol: 'Wpps://',
    body: 'Wimilot オンラインハブ。Wimpy Studio のワークロード（.Wimp / WimpyForms / WMPF / WMUI3 / Winilonia）や W# のヒントを確認できます。'
  },
  'wpp://studio-docs.wp/wsharp.wiml': {
    title: 'W# Language Guide (.wiml)',
    protocol: 'wpp://',
    body: 'W#（ダブリューシャープ）は Wimpy Studio 向けの架空言語です。WMPF テンプレートでカスタムタイトルバー付きウィンドウを設計できます。'
  }
}

const address = ref('Wpps://home.wim/index.wiml')
const currentUrl = ref('Wpps://home.wim/index.wiml')

const currentPage = computed(() => {
  return (
    PAGES[currentUrl.value] || {
      title: 'Custom Wimpy Page (.wiml)',
      protocol: currentUrl.value.startsWith('wpp://') ? 'wpp://' : 'Wpps://',
      body: `仮想ページ「${currentUrl.value}」を表示中です（体験モード）。`
    }
  )
})

const navigate = (url) => {
  const target = (url || address.value).trim()
  if (!target) return
  address.value = target
  currentUrl.value = target
}
</script>

<template>
  <div class="h-full flex flex-col bg-slate-950 text-slate-100">
    <!-- Edge-like Top Bar -->
    <div class="p-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center gap-2">
      <div class="flex gap-1">
        <button
          v-for="preset in Object.keys(PAGES)"
          :key="preset"
          type="button"
          @click="navigate(preset)"
          class="px-2 py-1 text-xs rounded bg-slate-800 hover:bg-slate-700 truncate max-w-[150px]"
        >
          {{ preset.replace(/^Wpps:\/\/|^wpp:\/\//, '') }}
        </button>
      </div>
      <form @submit.prevent="navigate()" class="flex-1 min-w-[200px] flex gap-1.5">
        <input
          v-model="address"
          type="text"
          class="flex-1 px-3 py-1.5 text-xs rounded-full bg-slate-950 border border-slate-700 focus:border-sky-400 outline-none"
          placeholder="Wpps://... または wpp://... (.wiml)"
        />
        <button
          type="submit"
          class="px-3 py-1.5 text-xs font-semibold rounded-full bg-sky-500 hover:bg-sky-400 text-slate-950"
        >
          移動
        </button>
      </form>
    </div>

    <!-- Rendered .wiml Content -->
    <div class="flex-1 p-5 overflow-auto space-y-4">
      <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs bg-sky-500/15 text-sky-300 border border-sky-400/30">
        <span>{{ currentPage.protocol }}</span>
        <span>.wiml renderer</span>
      </div>
      <h2 class="text-xl font-bold text-white">{{ currentPage.title }}</h2>
      <p class="text-sm text-slate-300 leading-relaxed">{{ currentPage.body }}</p>
      <div class="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-400">
        URL: {{ currentUrl }}
      </div>
    </div>
  </div>
</template>
