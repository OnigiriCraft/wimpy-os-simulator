<script setup lang="ts">
import { computed, ref, watch } from 'vue'

export interface WimpyFsNode {
  id: string
  name: string
  path: string
  kind: 'folder' | 'file'
  content?: string
}

const STORAGE_KEY = 'wimpy_os_vfs_v1'

const defaultNodes: WimpyFsNode[] = [
  { id: '1', name: 'SystemWimpy', path: 'Wimpy:\\Wimpy\\SystemWimpy', kind: 'folder' },
  { id: '2', name: 'Users', path: 'Wimpy:\\Users', kind: 'folder' },
  {
    id: '3',
    name: 'readme.txt',
    path: 'Wimpy:\\Users\\readme.txt',
    kind: 'file',
    content: 'Wimpy OS 仮想ファイルシステムへようこそ！\nここから内容を編集して保存できます。'
  },
  {
    id: '4',
    name: 'portal.wiml',
    path: 'Wimpy:\\Users\\portal.wiml',
    kind: 'file',
    content: '# Wimpy Net Portal\nWpps://home.wim/index.wiml'
  }
]

function loadNodes(): WimpyFsNode[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return structuredClone(defaultNodes)
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : structuredClone(defaultNodes)
  } catch {
    return structuredClone(defaultNodes)
  }
}

const nodes = ref<WimpyFsNode[]>(loadNodes())
const currentDir = ref('Wimpy:\\Users')
const selectedId = ref<string | null>('3')
const newName = ref('')
const newKind = ref<'file' | 'folder'>('file')
const editBuffer = ref('')
const statusMessage = ref('')

watch(
  nodes,
  (val) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(val))
    } catch {
      // ストレージ容量上限などの場合は握りつぶして描画を優先
    }
  },
  { deep: true }
)

const visibleNodes = computed(() =>
  nodes.value.filter((n) => {
    const parent = n.path.slice(0, n.path.lastIndexOf('\\'))
    return parent === currentDir.value
  })
)

const selectedNode = computed(
  () => nodes.value.find((n) => n.id === selectedId.value) ?? null
)

function selectNode(node: WimpyFsNode) {
  selectedId.value = node.id
  editBuffer.value = node.kind === 'file' ? (node.content ?? '') : ''
}

function createEntry() {
  const trimmed = newName.value.trim()
  if (!trimmed) return
  const nextPath = `${currentDir.value}\\${trimmed}`
  if (nodes.value.some((n) => n.path.toLowerCase() === nextPath.toLowerCase())) {
    statusMessage.value = '同じ名前の項目がすでにあります。'
    return
  }

  const created: WimpyFsNode = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: trimmed,
    path: nextPath,
    kind: newKind.value,
    content: newKind.value === 'file' ? '' : undefined
  }

  nodes.value.push(created)
  newName.value = ''
  selectedId.value = created.id
  editBuffer.value = ''
  statusMessage.value = `「${trimmed}」を作成しました。`
}

function renameSelected(nextTitle: string) {
  const target = selectedNode.value
  const trimmed = nextTitle.trim()
  if (!target || !trimmed || trimmed === target.name) return

  const parent = target.path.slice(0, target.path.lastIndexOf('\\'))
  const nextPath = `${parent}\\${trimmed}`
  target.name = trimmed
  target.path = nextPath
  statusMessage.value = `名前を「${trimmed}」に変更しました。`
}

function saveFileContent() {
  const target = selectedNode.value
  if (!target || target.kind !== 'file') return
  target.content = editBuffer.value
  statusMessage.value = `「${target.name}」を保存しました。`
}

function deleteSelected() {
  const target = selectedNode.value
  if (!target) return
  nodes.value = nodes.value.filter((n) => n.id !== target.id)
  selectedId.value = null
  editBuffer.value = ''
  statusMessage.value = `「${target.name}」を削除しました。`
}

function resetFilesystem() {
  nodes.value = structuredClone(defaultNodes)
  currentDir.value = 'Wimpy:\\Users'
  selectedId.value = null
  editBuffer.value = ''
  statusMessage.value = '初期ファイル構成に戻しました。'
}
</script>

<template>
  <div class="wimpy-exp">
    <div class="wimpy-exp-bar">
      <span class="wimpy-exp-path">{{ currentDir }}</span>
      <button type="button" @click="resetFilesystem">初期化</button>
    </div>

    <div class="wimpy-exp-create">
      <select v-model="newKind">
        <option value="file">ファイル</option>
        <option value="folder">フォルダ</option>
      </select>
      <input
        v-model="newName"
        type="text"
        placeholder="例: memo.txt や sub"
        @keydown.enter="createEntry"
      />
      <button type="button" @click="createEntry">追加</button>
    </div>

    <ul class="wimpy-exp-list">
      <li
        v-for="item in visibleNodes"
        :key="item.id"
        :class="{ active: item.id === selectedId }"
        @click="selectNode(item)"
      >
        <span>{{ item.kind === 'folder' ? '📁' : '📄' }} {{ item.name }}</span>
        <span class="wimpy-exp-kind">{{ item.kind }}</span>
      </li>
    </ul>

    <div v-if="selectedNode" class="wimpy-exp-editor">
      <div class="wimpy-exp-editor-head">
        <input
          :value="selectedNode.name"
          type="text"
          @change="renameSelected(($event.target as HTMLInputElement).value)"
        />
        <button type="button" @click="deleteSelected">削除</button>
      </div>

      <template v-if="selectedNode.kind === 'file'">
        <textarea v-model="editBuffer" rows="5" placeholder="ファイルの中身を編集..." />
        <button type="button" @click="saveFileContent">内容を保存</button>
      </template>
    </div>

    <p v-if="statusMessage" class="wimpy-exp-status">{{ statusMessage }}</p>
  </div>
</template>

<style scoped>
.wimpy-exp {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 10px;
  color: #eef2f7;
  font-size: 13px;
}

.wimpy-exp-bar,
.wimpy-exp-create,
.wimpy-exp-editor-head {
  display: flex;
  gap: 6px;
  align-items: center;
  flex-wrap: wrap;
}

.wimpy-exp-path {
  flex: 1;
  min-width: 140px;
  padding: 4px 8px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.08);
  font-family: monospace;
  font-size: 12px;
}

.wimpy-exp-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.wimpy-exp-list li {
  display: flex;
  justify-content: space-between;
  padding: 7px 10px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.04);
  cursor: pointer;
}

.wimpy-exp-list li.active {
  background: rgba(59, 130, 246, 0.28);
}

.wimpy-exp-kind {
  opacity: 0.65;
  font-size: 11px;
}

.wimpy-exp-editor {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
}

.wimpy-exp-editor textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 8px;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(0, 0, 0, 0.25);
  color: inherit;
  font-family: monospace;
}

.wimpy-exp-status {
  margin: 0;
  font-size: 12px;
  opacity: 0.85;
}
</style>
