import { onBeforeUnmount, ref } from 'vue'

/** 歩行 → 到達 → 自動停止 の3段階 */
export type Phase = 'walking' | 'arrived' | 'stopped'

const START_DISTANCE = 243

/**
 * 「停止地点まで歩いて、着いたら自動で止まる」までの進み方を1か所にまとめたもの。
 * 比較用の各案はこれを共有し、見せ方だけを変える。
 */
export function useWalkTimeline(opts: { walkMs?: number; stopMs?: number } = {}) {
  const walkMs = opts.walkMs ?? 1800
  const stopMs = opts.stopMs ?? 700

  const phase = ref<Phase>('walking')
  const distance = ref(START_DISTANCE)

  let raf = 0
  let timers: number[] = []

  function tick(start: number) {
    const t = Math.min(1, (performance.now() - start) / walkMs)
    const eased = 1 - Math.pow(1 - t, 2)
    distance.value = Math.round(START_DISTANCE * (1 - eased))
    if (t < 1) raf = requestAnimationFrame(() => tick(start))
  }

  function clear() {
    cancelAnimationFrame(raf)
    for (const t of timers) window.clearTimeout(t)
    timers = []
  }

  function play() {
    clear()
    phase.value = 'walking'
    distance.value = START_DISTANCE
    raf = requestAnimationFrame((now) => tick(now))
    timers.push(window.setTimeout(() => (phase.value = 'arrived'), walkMs))
    timers.push(window.setTimeout(() => (phase.value = 'stopped'), walkMs + stopMs))
  }

  onBeforeUnmount(clear)

  return { phase, distance, play, walkMs, stopMs }
}

/**
 * 到達の瞬間から始まる案（コマを足す側）用。歩行パートを持たず、
 * 鳴動 → 到達 → 停止 だけを回す。
 */
export function useArrivalTimeline(opts: { arriveMs?: number; stopMs?: number } = {}) {
  const arriveMs = opts.arriveMs ?? 1000
  const stopMs = opts.stopMs ?? 800

  const phase = ref<Phase>('walking')
  let timers: number[] = []

  function clear() {
    for (const t of timers) window.clearTimeout(t)
    timers = []
  }

  function play() {
    clear()
    phase.value = 'walking'
    timers.push(window.setTimeout(() => (phase.value = 'arrived'), arriveMs))
    timers.push(window.setTimeout(() => (phase.value = 'stopped'), arriveMs + stopMs))
  }

  onBeforeUnmount(clear)

  return { phase, play }
}
