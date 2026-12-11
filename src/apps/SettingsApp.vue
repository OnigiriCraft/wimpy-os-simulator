<script setup>
import { ref } from 'vue'

const props = defineProps({
  settings: { type: Object, required: true },
  license: { type: Object, required: true },
  muted: { type: Boolean, required: true },
  volume: { type: Number, required: true }
})

const emit = defineEmits([
  'update:muted',
  'update:volume',
  'play-boot',
  'play-error',
  'play-warning',
  'play-info',
  'restart',
  'reset-all',
  'notify-info',
  'notify-error'
])

const keyInput = ref('')

const activateLicense = () => {
  const code = keyInput.value.trim()
  if (code.length >= 4) {
    props.license.activated = true
    props.license.key = code
    props.license.edition = 'Wimpy 11 Sim Pro (Activated)'
    emit('notify-info', 'ライセンス認証完了', 'Wimpy体験ライセンスが有効化されました。')
  } else {
    emit('notify-error', 'ライセンス認証エラー', '4文字以上の体験キーを入力してください。')
  }
}
</script>

<template>
  <div class="h-full p-4 bg-slate-950 text-slate-100 overflow-auto space-y-5 text-sm">
    <!-- Display & Responsive -->
    <section class="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
      <h3 class="font-bold text-white">表示・ウィンドウ設定</h3>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-slate-300">レスポンシブ表示モード</span>
        <select
          v-model="settings.responsiveMode"
          class="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs"
        >
          <option value="auto">自動（画面幅連動）</option>
          <option value="mobile">モバイル固定</option>
          <option value="desktop">デスクトップ固定</option>
        </select>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-slate-300">既定ウィンドウ型 (.wew / .wmi)</span>
        <select
          v-model="settings.defaultWindowType"
          class="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs"
        >
          <option value="custom">custom（カスタム枠）</option>
          <option value="native">native（クラシック枠）</option>
          <option value="dialog">dialog（ダイアログ枠）</option>
        </select>
      </div>
      <label class="flex items-center justify-between gap-2 cursor-pointer">
        <span class="text-slate-300">管理者昇格時に UAC を表示（警告音連動）</span>
        <input v-model="settings.uacEnabled" type="checkbox" class="accent-amber-400" />
      </label>
    </section>

    <!-- Sound -->
    <section class="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
      <h3 class="font-bold text-white">サウンド設定（MP3）</h3>
      <div class="flex items-center justify-between gap-2">
        <label class="flex items-center gap-2 cursor-pointer">
          <input
            :checked="muted"
            type="checkbox"
            @change="emit('update:muted', $event.target.checked)"
            class="accent-sky-400"
          />
          <span>ミュート</span>
        </label>
        <input
          :value="volume"
          type="range"
          min="0"
          max="1"
          step="0.05"
          @input="emit('update:volume', Number($event.target.value))"
          class="w-36 accent-sky-400"
        />
      </div>
      <div class="flex flex-wrap gap-2 pt-1">
        <button type="button" @click="emit('play-boot')" class="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs">起動音 (LED)</button>
        <button type="button" @click="emit('play-error')" class="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs">エラー (チーン)</button>
        <button type="button" @click="emit('play-warning')" class="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs">警告/UAC (ネガティブ15)</button>
        <button type="button" @click="emit('play-info')" class="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs">情報 (ネガティブ01)</button>
      </div>
    </section>

    <!-- License -->
    <section class="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
      <h3 class="font-bold text-white">Wimpy ライセンス（体験）</h3>
      <div class="text-xs text-slate-300">
        状態: <b :class="license.activated ? 'text-emerald-400' : 'text-amber-300'">{{ license.edition }}</b>
      </div>
      <div class="flex gap-2">
        <input
          v-model="keyInput"
          type="text"
          placeholder="WMPY-SIM-2026"
          class="flex-1 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs outline-none"
        />
        <button
          type="button"
          @click="activateLicense"
          class="px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950"
        >
          アクティベート
        </button>
      </div>
    </section>

    <!-- System & Reset -->
    <section class="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap gap-2">
      <button
        type="button"
        @click="emit('restart')"
        class="px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
      >
        再起動演出を実行
      </button>
      <button
        type="button"
        @click="emit('reset-all')"
        class="px-3.5 py-2 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white"
      >
        体験データを初期化
      </button>
    </section>
  </div>
</template>
