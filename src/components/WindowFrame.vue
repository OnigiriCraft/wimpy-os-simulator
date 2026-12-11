<script setup>
import { computed, watch } from 'vue'
import { useDraggableWindow } from '../composables/useDraggableWindow'

const props = defineProps({
  win: { type: Object, required: true },
  isMobile: { type: Boolean, default: false }
})

const emit = defineEmits(['focus', 'close', 'minimize', 'toggle-maximize', 'run-admin'])

const { pos, clampPos, onTitlePointerDown, onTitlePointerMove, onTitlePointerUp } =
  useDraggableWindow(props.win.initialPos, {
    width: props.win.width,
    isMaximized: computed(() => props.win.maximized),
    isMobile: computed(() => props.isMobile),
    onFocus: () => emit('focus', props.win.id)
  })

watch(
  () => props.isMobile,
  (mobile) => {
    if (!mobile) {
      pos.value = clampPos(pos.value.x, pos.value.y)
    }
  }
)

const frameStyle = computed(() => {
  if (props.isMobile || props.win.maximized) {
    return {
      left: '0px',
      top: '0px',
      width: '100vw',
      height: 'calc(100dvh - 48px)',
      zIndex: props.win.zIndex
    }
  }
  return {
    left: `${pos.value.x}px`,
    top: `${pos.value.y}px`,
    width: `${props.win.width}px`,
    maxWidth: '96vw',
    height: `${props.win.height}px`,
    maxHeight: 'calc(100dvh - 64px)',
    zIndex: props.win.zIndex
  }
})

const headerClasses = computed(() => {
  if (props.win.windowType === 'native') {
    return 'bg-slate-200 text-slate-900 border-b border-slate-400'
  }
  if (props.win.windowType === 'dialog') {
    return 'bg-amber-950/90 text-amber-100 border-b border-amber-700/60'
  }
  return 'bg-gradient-to-r from-sky-900/90 via-indigo-900/90 to-slate-900/90 text-white border-b border-white/15'
})
</script>

<template>
  <section
    v-show="!win.minimized"
    :style="frameStyle"
    @pointerdown="emit('focus', win.id)"
    class="fixed flex flex-col rounded-xl overflow-hidden shadow-2xl border border-white/15 bg-slate-900/95 backdrop-blur-md transition-[border-color] duration-150"
  >
    <!-- Draggable Title Bar (Tap & Click via Pointer Events) -->
    <header
      :class="headerClasses"
      style="touch-action: none"
      @pointerdown="onTitlePointerDown"
      @pointermove="onTitlePointerMove"
      @pointerup="onTitlePointerUp"
      @pointercancel="onTitlePointerUp"
      @dblclick="!isMobile && emit('toggle-maximize', win.id)"
    >
      <div class="flex items-center justify-between px-3 py-2.5 gap-2 select-none">
        <div class="flex items-center gap-2 min-w-0">
          <span
            class="inline-block w-2.5 h-2.5 rounded-full shrink-0"
            :class="win.asAdmin ? 'bg-amber-400' : 'bg-sky-400'"
          />
          <span class="font-semibold text-sm truncate">{{ win.title }}</span>
          <span
            v-if="win.asAdmin"
            class="px-1.5 py-0.5 text-[10px] font-bold rounded bg-amber-500/25 text-amber-300 border border-amber-400/40 shrink-0"
          >
            管理者
          </span>
        </div>

        <div class="flex items-center gap-1 shrink-0" @pointerdown.stop>
          <button
            v-if="!win.asAdmin"
            type="button"
            title="管理者として実行"
            @click="emit('run-admin', win.appId)"
            class="px-2 py-1 text-[11px] rounded hover:bg-white/15 active:bg-white/25 transition"
          >
            UAC
          </button>
          <button
            type="button"
            aria-label="最小化"
            @click="emit('minimize', win.id)"
            class="w-7 h-7 flex items-center justify-center rounded hover:bg-white/15 active:bg-white/25 text-xs"
          >
            —
          </button>
          <button
            v-if="!isMobile"
            type="button"
            aria-label="最大化"
            @click="emit('toggle-maximize', win.id)"
            class="w-7 h-7 flex items-center justify-center rounded hover:bg-white/15 active:bg-white/25 text-xs"
          >
            □
          </button>
          <button
            type="button"
            aria-label="閉じる"
            @click="emit('close', win.id)"
            class="w-7 h-7 flex items-center justify-center rounded hover:bg-rose-500 active:bg-rose-600 text-xs"
          >
            ✕
          </button>
        </div>
      </div>
    </header>

    <!-- App Body -->
    <div class="flex-1 min-h-0 overflow-auto">
      <slot />
    </div>
  </section>
</template>
