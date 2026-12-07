<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  /** idle=待機 / ringing=鳴動中 / paused=一時停止 / stopped=停止後 */
  state: 'idle' | 'ringing' | 'paused' | 'stopped'
  /** 給電ケーブルが挿さっているか */
  cable: 'plugged' | 'unplugged'
  /** 電源ボタンを押したときなどに本体を揺らす */
  shake?: boolean
}>()

/*
 * 画面の中身は実機（onealarm-fw の main/src/ui/ui.c）の通常画面に合わせる。
 * 実機は横長の画面だが、ここでは縦に置いた本体に収まるよう要素を縦に積んでいる。
 * 色も ui.c の C_OK、C_RING、C_PAUSE と同じ値を使う。
 * アプリの一覧と同じく 7:00 と 8:30 の2件を持っている想定で、
 * 7:00 が鳴った後の次の予定は 8:30 になる。
 */
const time = computed(() => (props.state === 'stopped' ? '07:01' : '07:00'))
const next = computed(() => (props.state === 'idle' ? 'Mon 07:00' : 'Mon 08:30'))
</script>

<template>
  <div class="device" :class="[`is-${state}`, { 'is-shaking': shake }]">
    <span v-if="state === 'ringing'" class="device__ripples" aria-hidden="true">
      <span /><span /><span />
    </span>

    <div class="device__body">
      <div class="device__screen">
        <div class="device__status">
          <span class="device__link">
            <svg class="device__icon" viewBox="0 0 16 12" aria-hidden="true">
              <path d="M1 4.2a10 10 0 0 1 14 0" />
              <path d="M3.6 6.8a6.3 6.3 0 0 1 8.8 0" />
              <path d="M6.1 9.3a2.7 2.7 0 0 1 3.8 0" />
            </svg>
            MQTT
          </span>
          <span class="device__count">
            <svg class="device__icon device__icon--bell" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M6 1.2a3.4 3.4 0 0 0-3.4 3.4v2.6L1.4 8.8h9.2L9.4 7.2V4.6A3.4 3.4 0 0 0 6 1.2zM4.6 9.8a1.4 1.4 0 0 0 2.8 0z" />
            </svg>
            2
          </span>
        </div>
        <span class="device__time">{{ time }}</span>
        <span class="device__next"><span class="device__next-label">NEXT</span>{{ next }}</span>
        <!-- 実機と同じく、帯はフェードさせずにすぐ切り替える -->
        <span v-if="state === 'ringing'" class="device__band device__band--ringing">RINGING</span>
        <span v-else-if="state === 'paused'" class="device__band device__band--paused">PAUSED</span>
        <span v-else class="device__hint">hold B: setup</span>
      </div>
      <span class="device__button" />
      <span class="device__port" />
    </div>

    <div class="device__cable" :class="{ 'is-out': cable === 'unplugged' }" aria-hidden="true">
      <svg class="device__cable-svg" viewBox="0 0 120 112" role="presentation">
        <defs>
          <linearGradient id="device-cable" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stop-color="#2b3036" />
            <stop offset="0.4" stop-color="#8a919a" />
            <stop offset="0.55" stop-color="#c6ccd3" />
            <stop offset="1" stop-color="#2b3036" />
          </linearGradient>
          <linearGradient id="device-plug" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#cdd2d9" />
            <stop offset="0.55" stop-color="#8a919a" />
            <stop offset="1" stop-color="#565c63" />
          </linearGradient>
        </defs>

        <g class="device__wire">
          <!-- ゆるく曲がった丸いケーブル -->
          <path
            d="M60 18 C57 40 63 52 60 70 C58 90 60 100 60 112"
            fill="none"
            stroke="url(#device-cable)"
            stroke-width="10"
            stroke-linecap="round"
          />
          <path
            d="M60 18 C57 40 63 52 60 70 C58 90 60 100 60 112"
            fill="none"
            stroke="rgba(255, 255, 255, 0.28)"
            stroke-width="2.2"
            stroke-linecap="round"
            transform="translate(-2.6 0)"
          />
          <!-- USB Type-C コネクタ -->
          <rect x="49" y="1" width="22" height="15" rx="4" fill="url(#device-plug)" />
          <rect x="53" y="4" width="14" height="6.5" rx="2.6" fill="#1b1e22" />
          <!-- 根元のブーツ -->
          <path d="M51 16 L69 16 L66 23 L54 23 Z" fill="#3a3f46" />
        </g>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.device {
  container-type: inline-size;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 128px;
  /* 浮いて見えるように、下に落ちる濃い影にする */
  filter: drop-shadow(0 30px 26px rgba(0, 0, 0, 0.45));
}

.device__body {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9.4cqw;
  width: 100%;
  aspect-ratio: 1 / 2;
  padding: 11cqw 9.4cqw;
  border-radius: 17cqw;
  background: linear-gradient(160deg, #34383f, #23262b 60%, #1b1e22);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.08),
    0 0 0 1px rgba(0, 0, 0, 0.5);
}

.device.is-ringing .device__body {
  animation: device-glow 1s ease-in-out infinite;
}

.device__screen {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  width: 100%;
  flex: 1;
  border-radius: 9.4cqw;
  background: #000;
  overflow: hidden;
  font-family: 'Montserrat', var(--font-mono);
  color: #fff;
  /* 状態が変わっても急に切り替わらないようにする */
  transition: background-color 0.4s ease;
}

/* 鳴動中は実機と同じく背景全体が赤くなる */
.device.is-ringing .device__screen {
  background: #d70015;
}

.device__status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 7cqw 6.3cqw 0;
  font-size: 6.3cqw;
  font-weight: 600;
  line-height: 1;
}

.device__link {
  display: inline-flex;
  align-items: center;
  gap: 2cqw;
  color: #34c759;
}

.device__count {
  display: inline-flex;
  align-items: center;
  gap: 1.6cqw;
  color: #8a8a8a;
}

.device__icon {
  width: 8.6cqw;
  height: 6.5cqw;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.9;
  stroke-linecap: round;
}

.device__icon--bell {
  width: 6.3cqw;
  height: 6.3cqw;
  fill: currentColor;
  stroke: none;
}

.device__time {
  margin-top: auto;
  font-size: 23cqw;
  font-weight: 500;
  line-height: 1;
  text-align: center;
  letter-spacing: -0.02em;
}

.device__next {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 2.4cqw;
  margin-top: 4.7cqw;
  font-size: 7cqw;
  font-weight: 500;
}

.device__next-label {
  font-size: 4.7cqw;
  color: #8a8a8a;
}

.device.is-ringing .device__next-label,
.device.is-ringing .device__count {
  color: rgba(255, 255, 255, 0.75);
}

.device__hint,
.device__band {
  margin-top: auto;
  padding: 3.9cqw 0;
  font-size: 5.5cqw;
  font-weight: 600;
  text-align: center;
  letter-spacing: 0.04em;
}

.device__hint {
  color: #8a8a8a;
  font-weight: 500;
}

/* 実機の下の帯。鳴動中は黒地に白、一時停止中はオレンジ地に黒 */
.device__band--ringing {
  background: #000;
  color: #fff;
}

.device__band--paused {
  background: #ff9f0a;
  color: #000;
}

.device__button {
  width: 58%;
  height: 7cqw;
  border-radius: 999px;
  background: var(--blue);
  box-shadow: 0 0 12px rgba(46, 155, 242, 0.5);
}

/* 底面の USB-C ポート */
.device__port {
  position: absolute;
  left: 50%;
  bottom: -4.7cqw;
  width: 20cqw;
  height: 6.3cqw;
  border-radius: 2.3cqw;
  background: #0b0c0f;
  transform: translateX(-50%);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.9);
}

/* 給電ケーブル。抜くとケーブルが消える（アニメーションはしない） */
.device__cable {
  position: relative;
  width: 100%;
  height: 124px;
}

.device__cable-svg {
  display: block;
  width: 120px;
  max-width: 100%;
  height: auto;
  margin: 0 auto;
  overflow: visible;
}

.device__cable.is-out .device__wire {
  visibility: hidden;
}

/* 鳴動中は画面とは別に、音の波紋を出す */
.device__ripples {
  position: absolute;
  left: 50%;
  top: 38%;
  width: 0;
  height: 0;
}

.device__ripples span {
  position: absolute;
  left: 0;
  top: 0;
  width: 101.5cqw;
  height: 101.5cqw;
  margin: -50.8cqw 0 0 -50.8cqw;
  border: 2px solid rgba(255, 75, 62, 0.55);
  border-radius: 50%;
  animation: device-ripple 2s ease-out infinite;
}

.device__ripples span:nth-child(2) {
  animation-delay: 0.66s;
}

.device__ripples span:nth-child(3) {
  animation-delay: 1.33s;
}

.device.is-shaking {
  animation: device-shake 0.45s ease;
}

@keyframes device-ripple {
  0% {
    transform: scale(0.45);
    opacity: 0.8;
  }
  100% {
    transform: scale(2.4);
    opacity: 0;
  }
}

@keyframes device-glow {
  0%,
  100% {
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.08),
      0 0 0 1px rgba(0, 0, 0, 0.5),
      0 0 0 rgba(255, 75, 62, 0);
  }
  50% {
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.08),
      0 0 0 1px rgba(0, 0, 0, 0.5),
      0 0 38px rgba(255, 75, 62, 0.6);
  }
}

@keyframes device-shake {
  0%,
  100% {
    transform: translateX(0);
  }
  20% {
    transform: translateX(-7px);
  }
  40% {
    transform: translateX(7px);
  }
  60% {
    transform: translateX(-4px);
  }
  80% {
    transform: translateX(4px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .device__ripples span,
  .device.is-ringing .device__body,
  .device.is-shaking {
    animation: none;
  }
}

@media (max-width: 860px) {
  .device {
    width: 120px;
  }
}
</style>
