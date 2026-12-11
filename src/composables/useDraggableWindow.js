import { ref } from 'vue'

export function useDraggableWindow(initialPos = { x: 80, y: 70 }, options = {}) {
  const pos = ref({ ...initialPos })
  const isDragging = ref(false)

  let startPointer = { x: 0, y: 0 }
  let startPos = { x: 0, y: 0 }
  let activePointerId = null

  const clampPos = (x, y) => {
    const minVisible = options.minVisible ?? 56
    const maxW = typeof window !== 'undefined' ? window.innerWidth - minVisible : 1200
    const maxH = typeof window !== 'undefined' ? window.innerHeight - minVisible - 48 : 760
    return {
      x: Math.min(Math.max(x, -(options.width ?? 360) + minVisible), Math.max(0, maxW)),
      y: Math.min(Math.max(y, 0), Math.max(0, maxH))
    }
  }

  const onTitlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    if (options.isMaximized?.value || options.isMobile?.value) return

    activePointerId = e.pointerId
    isDragging.value = true
    startPointer = { x: e.clientX, y: e.clientY }
    startPos = { x: pos.value.x, y: pos.value.y }
    options.onFocus?.()

    try {
      e.currentTarget?.setPointerCapture?.(e.pointerId)
    } catch {
      // Ignore
    }
  }

  const onTitlePointerMove = (e) => {
    if (!isDragging.value || e.pointerId !== activePointerId) return
    const dx = e.clientX - startPointer.x
    const dy = e.clientY - startPointer.y
    pos.value = clampPos(startPos.x + dx, startPos.y + dy)
  }

  const onTitlePointerUp = (e) => {
    if (!isDragging.value || e.pointerId !== activePointerId) return
    isDragging.value = false
    activePointerId = null
    try {
      if (e.currentTarget?.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId)
      }
    } catch {
      // Ignore
    }
  }

  return {
    pos,
    isDragging,
    clampPos,
    onTitlePointerDown,
    onTitlePointerMove,
    onTitlePointerUp
  }
}
