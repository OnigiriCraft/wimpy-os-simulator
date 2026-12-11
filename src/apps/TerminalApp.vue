<script setup>
import { ref } from 'vue'

const props = defineProps({
  isAdmin: { type: Boolean, default: false },
  license: { type: Object, required: true },
  workloads: { type: Object, required: true }
})

const emit = defineEmits(['notify-info', 'notify-error'])

const cwd = ref('Wimpy:\Users\Guest')
const commandInput = ref('')
const lines = ref([
  { type: 'info', text: 'Wimpy Terminal [Simulation v1.0]' },
  { type: 'info', text: 'Commands: wkdir, wslmgr, wsdir, whowhami, clear' }
])

const pushLine = (type, text) => {
  lines.value.push({ type, text })
}

const runCommand = () => {
  const raw = commandInput.value.trim()
  commandInput.value = ''
  if (!raw) return

  pushLine('cmd', `${cwd.value}> ${raw}`)
  const [cmdRaw, ...args] = raw.split(/\s+/)
  const cmd = cmdRaw.toLowerCase()

  if (cmd === 'wkdir') {
    if (args[0]) {
      const target = args.join(' ')
      if (target.toLowerCase() === 'system') {
        cwd.value = 'Wimpy:\Wimpy\SystemWimpy'
      } else if (target.toLowerCase() === 'projects') {
        cwd.value = 'Wimpy:\Projects'
      } else if (/^wimpy:/i.test(target)) {
        cwd.value = target.replace(/^wimpy:/i, 'Wimpy:')
      } else {
        cwd.value = `${cwd.value.replace(/\\+$/, '')}\\${target}`
      }
    }
    pushLine('out', cwd.value)
  } else if (cmd === 'wslmgr') {
    const sub = (args[0] || 'list').toLowerCase()
    if (sub === 'list' || sub === 'status') {
      const out = Object.entries(props.workloads)
        .map(([k, v]) => `  ${k.padEnd(14)} : ${v ? '[Installed]' : '[Not Installed]'}`)
        .join('\n')
      pushLine('out', `Wimpy Studio Workload Manager (wslmgr)\n${out}`)
    } else if (sub === 'enable' && args[1]) {
      const matched = Object.keys(props.workloads).find(
        (k) => k.toLowerCase() === args[1].toLowerCase()
      )
      if (matched) {
        props.workloads[matched] = true
        pushLine('out', `Enabled: ${matched}`)
        emit('notify-info', 'wslmgr', `${matched} を有効化しました。`)
      } else {
        pushLine('err', `Unknown workload: ${args[1]}`)
        emit('notify-error', 'wslmgr エラー', `不明なワークロード: ${args[1]}`)
      }
    } else {
      pushLine('out', 'Usage: wslmgr [list|status|enable <Workload>]')
    }
  } else if (cmd === 'wsdir') {
    pushLine(
      'out',
      [
        'Wimpy Studio Directory: Wimpy:\Projects\WimpyStudio',
        '  <DIR>  WmpfCustomTitleBarApp   (W# / WMPF)',
        '  <DIR>  WiniloniaCrossApp     (W# / Winilonia)',
        '  <FILE> window-preset.wew      (JSON Window Config)',
        '  <FILE> MainWindow.w#          (W# Source)'
      ].join('\n')
    )
  } else if (cmd === 'whowhami') {
    const user = props.isAdmin
      ? 'Wimpy\Administrator (Elevated)'
      : 'Wimpy\Guest (Standard)'
    const lic = props.license.activated
      ? `Activated (${props.license.edition})`
      : `Trial (${props.license.edition})`
    pushLine('out', `${user}\nLicense: ${lic}\nWorkDir: ${cwd.value}`)
  } else if (cmd === 'clear' || cmd === 'cls') {
    lines.value = []
  } else {
    pushLine('err', `'${cmdRaw}' is not recognized as an internal Wimpy command.`)
    emit('notify-error', 'コマンドエラー', `'${cmdRaw}' は見つかりませんでした。`)
  }
}
</script>

<template>
  <div class="h-full flex flex-col bg-black text-emerald-300 font-mono text-xs p-3">
    <div class="flex-1 overflow-auto space-y-1.5 whitespace-pre-wrap">
      <div
        v-for="(line, idx) in lines"
        :key="idx"
        :class="{
          'text-white font-semibold': line.type === 'cmd',
          'text-rose-400': line.type === 'err',
          'text-sky-300': line.type === 'info',
          'text-emerald-200': line.type === 'out'
        }"
      >
        {{ line.text }}
      </div>
    </div>

    <form @submit.prevent="runCommand" class="mt-2 pt-2 border-t border-slate-800 flex items-center gap-2">
      <span class="text-sky-400 shrink-0">{{ cwd }}&gt;</span>
      <input
        v-model="commandInput"
        type="text"
        class="flex-1 bg-transparent text-white outline-none"
        placeholder="wkdir / wslmgr / wsdir / whowhami"
      />
    </form>
  </div>
</template>
