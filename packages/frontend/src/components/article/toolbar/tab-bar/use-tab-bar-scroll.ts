'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

type ScrollState = {
  stage: 1 | 2 | 3
  previousY: number
}

const SCROLL_THRESHOLD = 16

export function nextTabBarScrollState(
  state: ScrollState,
  scrollY: number
): ScrollState {
  if (scrollY <= 0) {
    return { stage: 1, previousY: 0 }
  }
  const delta = scrollY - state.previousY
  // Accumulate small movements instead of resetting the baseline on every event.
  if (Math.abs(delta) < SCROLL_THRESHOLD) return state
  if (delta < 0) {
    return { stage: 1, previousY: scrollY }
  }
  return {
    // Advance only one stage per threshold, so the icon-only stage is not skipped.
    stage: state.stage === 1 ? 2 : 3,
    previousY: scrollY,
  }
}

export function useTabBarScroll() {
  const pathname = usePathname()
  const [stage, setStage] = useState<ScrollState['stage']>(1)

  useEffect(() => {
    if (!pathname) return
    let state: ScrollState = {
      stage: 1,
      previousY: Math.max(0, window.scrollY),
    }
    let frame = 0
    setStage(1)
    function update() {
      frame = 0
      const maxY = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      )
      const y = Math.min(maxY, Math.max(0, window.scrollY))
      state = nextTabBarScrollState(state, y)
      setStage(state.stage)
    }
    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
    }
  }, [pathname])

  return stage
}
