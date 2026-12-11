<script setup>
defineProps({
  request: { type: Object, default: null }
})
</script>

<template>
  <div
    v-if="request"
    class="fixed inset-0 z-[999] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
  >
    <div class="w-full max-w-md rounded-2xl border border-amber-400/50 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden">
      <div class="bg-amber-500/20 border-b border-amber-400/30 px-4 py-3 flex items-center gap-2">
        <span class="text-amber-300 font-bold text-sm">Wimpy ユーザーアカウント制御 (UAC)</span>
      </div>
      <div class="p-5 space-y-3">
        <p class="font-semibold text-base text-white">{{ request.title }}</p>
        <p class="text-sm text-slate-300 leading-relaxed">{{ request.description }}</p>
        <p class="text-xs text-amber-300/90">
          ※ 警告音（ネガティブ15）連動・ブラウザ体験内の仮想昇格です。
        </p>
      </div>
      <div class="px-5 py-3 bg-slate-950/60 flex justify-end gap-2">
        <button
          type="button"
          @click="request.onReject?.()"
          class="px-4 py-2 rounded-lg text-sm bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
        >
          いいえ
        </button>
        <button
          type="button"
          @click="request.onApprove?.()"
          class="px-4 py-2 rounded-lg text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 transition"
        >
          はい
        </button>
      </div>
    </div>
  </div>
</template>
