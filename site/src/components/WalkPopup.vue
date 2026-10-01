<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import DeviceMock from './DeviceMock.vue'

/**
 * nav: 送り・戻りボタンの置き方。採用したのは v2（戻るを左端、送りを右端に貼り付ける）。
 *   current は採用前の作りで、コマによってボタンが動く。v1 / v3 / v4 / v5 は見送った案。
 *   どれも nav.html（比較ページ）から呼ぶためだけに残してある。経緯は PROTOTYPES.md を参照。
 * inline: 全画面の覆いをやめて、その場に置く（比較ページ用）。
 */
const props = withDefaults(
  defineProps<{
    nav?: 'current' | 'v1' | 'v2' | 'v3' | 'v4' | 'v5'
    inline?: boolean
  }>(),
  { nav: 'v2', inline: false },
)

const emit = defineEmits<{ close: [] }>()

// コマ送り（0: スマホを持って歩く / 1: 到達して自動停止 / 2: 歩行検知で一時停止）
const LAST = 2
const frame = ref(0)
const distance = ref(243)
const playKey = ref(0)

// 歩いている（一時停止）↔ 立ち止まり（鳴動）を切り替える
const moving = ref(true)
let wdTimer = 0

function startWdLoop() {
  window.clearInterval(wdTimer)
  moving.value = true
  wdTimer = window.setInterval(() => {
    moving.value = !moving.value
  }, 1600)
}

function stopWdLoop() {
  window.clearInterval(wdTimer)
}

// 1コマ目の距離カウントダウン
let raf = 0
const DURATION = 1800

function tick(start: number) {
  const t = Math.min(1, (performance.now() - start) / DURATION)
  const eased = 1 - Math.pow(1 - t, 2)
  distance.value = Math.round(243 * (1 - eased))
  if (t < 1) raf = requestAnimationFrame(() => tick(start))
}

function startCountdown() {
  cancelAnimationFrame(raf)
  distance.value = 243
  raf = requestAnimationFrame((now) => tick(now))
}

// 2コマ目。鳴っている → 到達 → 鳴り止む、の3拍で進む
type StopPhase = 'ringing' | 'arrived' | 'stopped'
const stopPhase = ref<StopPhase>('ringing')
let stopTimers: number[] = []

function clearStopScene() {
  for (const t of stopTimers) window.clearTimeout(t)
  stopTimers = []
}

function startStopScene() {
  clearStopScene()
  stopPhase.value = 'ringing'
  stopTimers.push(window.setTimeout(() => (stopPhase.value = 'arrived'), 1000))
  stopTimers.push(window.setTimeout(() => (stopPhase.value = 'stopped'), 1800))
}

/** コマを表示し、アニメーションを最初から再生する */
function play(n?: number) {
  if (n !== undefined) frame.value = Math.min(LAST, Math.max(0, n))
  playKey.value += 1

  // 前のコマの動きを必ず止めてから、このコマのものを始める
  cancelAnimationFrame(raf)
  stopWdLoop()
  clearStopScene()

  if (frame.value === 0) startCountdown()
  else if (frame.value === 1) startStopScene()
  else startWdLoop()
}

/* ---------- 送り・戻りの操作 ---------- */

const advanceLabel = computed(() => (frame.value < LAST ? '次へ' : '閉じる'))

function advance() {
  if (frame.value < LAST) goTo(frame.value + 1)
  else emit('close')
}

/** 1コマ目では戻れないが、場所だけは空けておく案で使う */
const backHidden = computed(() => (frame.value === 0 ? { visibility: 'hidden' as const } : {}))

/* ---------- 比較用: 前のコマでボタンがあった場所を点線で残す ---------- */

const cardRef = ref<HTMLElement | null>(null)
const advanceRef = ref<HTMLElement | null>(null)
const ghost = ref<{ left: number; top: number; width: number; height: number } | null>(null)

function captureGhost() {
  if (!props.inline) return
  const card = cardRef.value
  const btn = advanceRef.value
  if (!card || !btn) return
  const c = card.getBoundingClientRect()
  const b = btn.getBoundingClientRect()
  ghost.value = { left: b.left - c.left, top: b.top - c.top, width: b.width, height: b.height }
}

/** コマを動かす。比較ページでは動かす前のボタン位置を覚えておく */
function goTo(n: number) {
  captureGhost()
  play(n)
}

onMounted(() => {
  play(0)
  void nextTick(captureGhost)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  stopWdLoop()
  clearStopScene()
})
</script>

<template>
  <div class="walk" :class="{ 'is-inline': inline }" role="dialog" aria-modal="true">
    <div ref="cardRef" class="walk__card" :class="`is-${nav}`">
      <div class="walk__top">
        <div class="walk__topleft">
          <button class="walk__icon" type="button" aria-label="もう一度再生" @click="play()">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 12a9 9 0 1 1-3-6.7" />
              <polyline points="21 3 21 9 15 9" />
            </svg>
          </button>

          <!-- V3 は戻るを上部に置く。1コマ目でも場所だけ空けておく -->
          <button
            v-if="nav === 'v3'"
            class="walk__icon"
            type="button"
            aria-label="前のコマへ"
            :style="backHidden"
            :disabled="frame === 0"
            @click="goTo(frame - 1)"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        </div>

        <div class="walk__steps">
          <template v-for="n in LAST + 1" :key="n">
            <span v-if="n > 1" class="walk__step-line" />
            <button
              class="walk__step"
              :class="{ 'is-active': frame === n - 1 }"
              type="button"
              @click="goTo(n - 1)"
            >
              {{ n }}
            </button>
          </template>
        </div>

        <button class="walk__icon" type="button" aria-label="閉じる" @click="emit('close')">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
          </svg>
        </button>
      </div>

      <div :key="`${frame}-${playKey}`" class="scene-wrap">
        <!-- 1コマ目: アプリで登録した停止地点まで、スマホを持って歩く -->
        <template v-if="frame === 0">
          <h3 class="walk__title">アプリで登録した停止地点まで歩きます</h3>

          <div class="scene">
            <svg class="map" viewBox="0 0 320 180" aria-hidden="true">
              <rect width="320" height="180" fill="var(--surface-2)" />
              <g stroke="var(--line)" stroke-width="6">
                <line x1="0" y1="44" x2="320" y2="44" />
                <line x1="0" y1="118" x2="320" y2="118" />
                <line x1="86" y1="0" x2="86" y2="180" />
                <line x1="226" y1="0" x2="226" y2="180" />
              </g>
              <circle class="map__radius" cx="252" cy="58" r="36" />
              <path class="map__route" d="M40 144 C130 144 150 58 252 58" />
              <circle class="map__dot" r="7" />
              <g class="map__pin" transform="translate(252 58)">
                <path d="M0 12 C-9 2 -9 -8 0 -8 C9 -8 9 2 0 12 Z" />
                <circle cx="0" cy="-1" r="3" />
              </g>
            </svg>

            <span class="scene__carry">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="8" y="2" width="8" height="14" rx="2" />
                <path d="M10 19l3 3 3-3M13 15v7" />
              </svg>
              スマホを持って歩く
            </span>

            <span class="scene__preset">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z" />
                <path d="M9 10l2 2 4-4" />
              </svg>
              アプリで登録済みの停止地点
            </span>

            <span class="scene__counter">残り <strong>{{ distance }}</strong> m</span>
          </div>

          <p class="walk__caption">
            停止地点は、あらかじめアプリの地図で登録しておきます。そこまでスマホを手に持って（またはポケットに入れて）歩くだけです。
          </p>
        </template>

        <!-- 2コマ目: 停止地点に着くと、操作なしで鳴り止む -->
        <template v-else-if="frame === 1">
          <h3 class="walk__title">停止地点に着くと、自動で止まります</h3>

          <div class="scene">
            <div class="stop">
              <!-- チップが出る前後で高さが変わらないよう、場所を先に取っておく -->
              <div class="stop__hitslot">
                <Transition name="drop">
                  <span v-if="stopPhase !== 'ringing'" class="stop__hit">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z" />
                      <path d="M9 10l2 2 4-4" />
                    </svg>
                    停止地点に到達
                  </span>
                </Transition>
              </div>

              <div class="stop__device">
                <DeviceMock
                  :state="stopPhase === 'stopped' ? 'stopped' : 'ringing'"
                  cable="plugged"
                />
              </div>

              <span class="stop__state" :class="stopPhase === 'stopped' ? 'is-off' : 'is-on'">
                {{ stopPhase === 'stopped' ? '鳴り止みました' : '鳴っています' }}
              </span>
            </div>
          </div>

          <p class="walk__caption">
            停止地点に着いたことをアプリが判定すると、離れた部屋の機器が鳴り止みます。ボタンを押す必要はありません。
          </p>
        </template>

        <!-- 3コマ目: 歩行検知中はアラーム音が一時停止する -->
        <template v-else>
          <h3 class="walk__title">歩いている間は、アラーム音が一時停止します</h3>

          <div class="scene">
            <div class="wd">
              <div class="wd__row">
                <div class="wd__device">
                  <DeviceMock :state="moving ? 'paused' : 'ringing'" cable="plugged" />
                </div>

                <div class="wk" :class="moving ? 'is-moving' : 'is-still'">
                  <svg class="wk__icon" viewBox="0 0 24 24" aria-hidden="true">
                    <g v-if="moving">
                      <circle cx="13" cy="4" r="2" />
                      <path d="M13 7v6l-3 8M13 13l3 3v5M10 9l-3 3M13 7l3 2" />
                    </g>
                    <g v-else>
                      <circle cx="12" cy="4" r="2" />
                      <path d="M12 7v7M12 14l-2 7M12 14l2 7M12 9l-3 3M12 9l3 3" />
                    </g>
                  </svg>
                </div>
              </div>

              <div class="wd__state" :class="moving ? 'is-pause' : 'is-ring'">
                {{ moving ? '歩行中 → 一時停止' : '立ち止まり → 鳴動' }}
              </div>
            </div>
          </div>

          <p class="walk__caption">
            歩いているとアプリが判断すると、機器は一時停止して音が止まります。立ち止まると、また鳴り始めます。
          </p>
        </template>
      </div>

      <div class="walk__foot" :class="`walk__foot--${nav}`">
        <!-- いまの作り。1コマ目には戻るが無いので、次へが左右にずれる -->
        <template v-if="nav === 'current'">
          <button
            v-if="frame > 0"
            class="button button--white"
            type="button"
            @click="goTo(frame - 1)"
          >
            戻る
          </button>
          <button
            ref="advanceRef"
            class="button button--primary"
            type="button"
            @click="advance"
          >
            {{ advanceLabel }}
          </button>
        </template>

        <!-- V3: 送りは全幅のボタン1つ。戻るは上部の矢印 -->
        <template v-else-if="nav === 'v3'">
          <button
            ref="advanceRef"
            class="button button--primary walk__wide"
            type="button"
            @click="advance"
          >
            {{ advanceLabel }}
          </button>
        </template>

        <!-- V5: 送りはカードの左右の矢印。フッターは閉じるだけ -->
        <template v-else-if="nav === 'v5'">
          <button class="button button--white" type="button" @click="emit('close')">閉じる</button>
        </template>

        <!-- V1 / V2 / V4: 戻るの場所は常に確保する -->
        <template v-else>
          <button
            class="button button--white"
            type="button"
            :style="backHidden"
            :disabled="frame === 0"
            @click="goTo(frame - 1)"
          >
            戻る
          </button>
          <button
            ref="advanceRef"
            class="button button--primary"
            type="button"
            @click="advance"
          >
            {{ advanceLabel }}
          </button>
        </template>
      </div>

      <!-- V5: カードの左右に送り・戻りを出す -->
      <template v-if="nav === 'v5'">
        <button
          class="walk__side walk__side--prev"
          type="button"
          aria-label="前のコマへ"
          :disabled="frame === 0"
          @click="goTo(frame - 1)"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <button
          ref="advanceRef"
          class="walk__side walk__side--next"
          type="button"
          aria-label="次のコマへ"
          :disabled="frame === LAST"
          @click="goTo(frame + 1)"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </template>

      <!-- 比較ページ用。前のコマで送りボタンがあった場所 -->
      <span
        v-if="inline && ghost"
        class="walk__ghost"
        aria-hidden="true"
        :style="{
          left: `${ghost.left}px`,
          top: `${ghost.top}px`,
          width: `${ghost.width}px`,
          height: `${ghost.height}px`,
        }"
      />
    </div>
  </div>
</template>

<style scoped>
.walk {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  overflow-y: auto;
  padding: 24px;
  background: rgba(11, 12, 15, 0.6);
  backdrop-filter: blur(4px);
}

/* 比較ページでは覆いをやめて、その場に並べる */
.walk.is-inline {
  position: static;
  display: block;
  overflow: visible;
  padding: 0;
  background: none;
  backdrop-filter: none;
}

.walk.is-inline .walk__card {
  margin: 0;
  width: 100%;
}

.walk__card {
  position: relative;
  margin: auto;
  width: min(560px, 100%);
  padding: 20px 24px 24px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--surface);
  box-shadow: var(--shadow);
  text-align: center;
}

/* 中身の高さがコマごとに違うと、フッターのボタンが上下にもずれる。
   いまの作り以外は高さを揃えて、ボタンを動かさない */
.walk__card:not(.is-current) .scene-wrap {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 480px;
}

/* 左・中央・右の3列。左の数が変わっても、コマ送りは中央のまま */
.walk__top {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  margin-bottom: 5px;
}

.walk__topleft {
  display: flex;
  justify-content: flex-start;
  gap: 8px;
}

.walk__top > .walk__icon:last-child {
  justify-self: end;
}

.walk__icon {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
}

.walk__icon:hover {
  color: var(--text);
  border-color: var(--blue);
}

.walk__icon svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.walk__steps {
  display: flex;
  align-items: center;
  gap: 8px;
}

.walk__step {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: transparent;
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.walk__step.is-active {
  border-color: var(--blue);
  background: var(--blue);
  color: var(--on-blue);
}

.walk__step-line {
  width: 22px;
  height: 2px;
  background: var(--line);
}

.walk__title {
  margin-bottom: 4px;
  font-size: 19px;
  font-weight: 900;
}

.scene {
  position: relative;
  margin: 16px 0 14px;
}

/* 1コマ目: 地図 */
.map {
  display: block;
  width: 100%;
  border: 1px solid var(--line);
  border-radius: 14px;
}

.map__radius {
  fill: rgba(46, 155, 242, 0.14);
  stroke: rgba(46, 155, 242, 0.5);
  stroke-dasharray: 4 4;
}

.map__route {
  fill: none;
  stroke: #2e9bf2;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 6 6;
  stroke-dashoffset: 220;
  animation: route-draw 1.8s ease-in-out forwards;
}

@keyframes route-draw {
  to {
    stroke-dashoffset: 0;
  }
}

.map__dot {
  fill: #2e9bf2;
  offset-path: path('M40 144 C130 144 150 58 252 58');
  animation: map-move 1.8s ease-in-out forwards;
}

@keyframes map-move {
  from {
    offset-distance: 0%;
  }
  to {
    offset-distance: 100%;
  }
}

.map__pin path {
  fill: #ff4b3e;
}

.map__pin circle {
  fill: #fff;
}

.scene__carry,
.scene__preset {
  position: absolute;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border-radius: 999px;
  background: rgba(20, 23, 27, 0.72);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  animation: fade-down 0.35s ease 0.3s both;
}

.scene__carry {
  top: 12px;
  left: 12px;
}

.scene__preset {
  top: 12px;
  right: 12px;
  color: #ffd0cb;
}

.scene__carry svg,
.scene__preset svg {
  width: 15px;
  height: 15px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@keyframes fade-down {
  from {
    opacity: 0;
    transform: translateY(-6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.scene__counter {
  position: absolute;
  left: 12px;
  bottom: 12px;
  padding: 6px 11px;
  border-radius: 999px;
  background: rgba(20, 23, 27, 0.72);
  color: #cfe6ff;
  font-family: var(--font-mono);
  font-size: 12px;
}

.scene__counter strong {
  color: #fff;
  font-size: 14px;
}

/* 3コマ目: 歩行検知で一時停止（止まれば鳴る／歩けば止まる） */
.wd {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  padding: 24px 0;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface-2);
}

.wd__row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 46px;
}

.wd :deep(.device) {
  width: 96px;
  filter: drop-shadow(0 16px 16px rgba(0, 0, 0, 0.4));
}

.wd :deep(.device__cable) {
  display: none;
}

/* 歩いている人。色とアイコンの両方で歩行中／静止中を示す */
.wk {
  display: grid;
  place-items: center;
  width: 66px;
  height: 66px;
  border-radius: 50%;
  transition: background-color 0.3s ease, color 0.3s ease;
}

.wk.is-moving {
  background: rgba(47, 191, 99, 0.16);
  color: var(--green);
}

.wk.is-still {
  background: rgba(255, 75, 62, 0.18);
  color: var(--alarm);
}

.wk__icon {
  width: 32px;
  height: 32px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.7;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.wk.is-moving .wk__icon {
  animation: walker-bob 0.6s ease-in-out infinite;
}

@keyframes walker-bob {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
}

.wd__state {
  padding: 7px 16px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 900;
  transition: background-color 0.3s ease, color 0.3s ease;
}

.wd__state.is-pause {
  background: rgba(47, 191, 99, 0.16);
  color: var(--green);
}

.wd__state.is-ring {
  background: rgba(255, 75, 62, 0.16);
  color: var(--alarm);
}

/* 2コマ目: 到達して自動停止 */
.stop {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 22px 0 24px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface-2);
}

.stop__hitslot {
  display: flex;
  align-items: center;
  min-height: 32px;
}

.stop__hit {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 15px;
  border-radius: 999px;
  background: #14a04c;
  color: #fff;
  font-size: 13px;
  font-weight: 900;
}

.stop__hit svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.stop__device :deep(.device) {
  width: 108px;
  filter: drop-shadow(0 18px 20px rgba(0, 0, 0, 0.4));
}

.stop__device :deep(.device__cable) {
  display: none;
}

.stop__state {
  padding: 7px 16px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 900;
  transition: background-color 0.35s ease, color 0.35s ease;
}

.stop__state.is-on {
  background: rgba(220, 59, 48, 0.16);
  color: var(--alarm);
}

.stop__state.is-off {
  background: rgba(20, 160, 76, 0.16);
  color: var(--green);
}

/* 到達のチップが上から落ちて弾む */
.drop-enter-active {
  animation: drop-in 0.4s cubic-bezier(0.2, 0.9, 0.3, 1.3);
}

@keyframes drop-in {
  from {
    opacity: 0;
    transform: translateY(-12px) scale(0.8);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.walk__caption {
  font-size: 14px;
  color: var(--text-muted);
}

.walk__foot {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-top: 18px;
}

/* 「次へ」と「閉じる」で文字数が違うぶん幅が変わり、ボタンが少し動く。
   幅を先に決めて、最後のコマでも同じ場所に出す */
.walk__card:not(.is-current) .walk__foot .button--primary {
  min-width: 124px;
}

/* V2: 戻るは左端、送りは右端。両端に貼り付けて離す */
.walk__foot--v2 {
  justify-content: space-between;
}

/* V3: 送りは全幅 */
.walk__wide {
  width: 100%;
}

/* V4: 送りが上、戻るは下の控えめなリンク */
.walk__foot--v4 {
  flex-direction: column-reverse;
  align-items: center;
  gap: 4px;
}

.walk__foot--v4 .button--white {
  border: 0;
  background: none;
  box-shadow: none;
  color: var(--text-muted);
  font-size: 13px;
}

.walk__foot--v4 .button--white:hover {
  color: var(--text);
}

/* V5: 送り・戻りをカードの左右に出す */
.walk__side {
  position: absolute;
  top: 50%;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: var(--surface);
  color: var(--text-muted);
  box-shadow: var(--shadow);
  cursor: pointer;
  transform: translateY(-50%);
  transition: border-color 0.2s ease, color 0.2s ease;
}

.walk__side:hover:not(:disabled) {
  border-color: var(--blue);
  color: var(--blue-ink);
}

.walk__side:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.walk__side svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.walk__side--prev {
  left: -21px;
}

.walk__side--next {
  right: -21px;
}

/* 比較用。前のコマで送りボタンがあった場所を点線で残す */
.walk__ghost {
  position: absolute;
  z-index: 4;
  border: 2px dashed var(--alarm);
  border-radius: 999px;
  pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
  .map__route,
  .map__dot,
  .scene__carry,
  .scene__preset,
  .wk__icon,
  .drop-enter-active {
    animation: none;
    opacity: 1;
  }
}
</style>
