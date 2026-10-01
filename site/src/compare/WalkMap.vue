<script setup lang="ts">
withDefaults(
  defineProps<{
    distance: number
    arrived: boolean
    stopped: boolean
    /** 到達したときに判定円を光らせる */
    flash?: boolean
    /** 地図を小さく置くとき、チップの文言を詰める */
    compact?: boolean
    /**
     * 左下のカウンターの出し方。
     * auto = 到達したら「到達」に変える / distance = 残り距離のまま（0 m になる）
     */
    counter?: 'auto' | 'distance'
  }>(),
  { flash: true, compact: false, counter: 'auto' },
)
</script>

<template>
  <div class="scene">
    <svg class="map" viewBox="0 0 320 180" aria-hidden="true">
      <rect width="320" height="180" fill="var(--surface-2)" />
      <g stroke="var(--line)" stroke-width="6">
        <line x1="0" y1="44" x2="320" y2="44" />
        <line x1="0" y1="118" x2="320" y2="118" />
        <line x1="86" y1="0" x2="86" y2="180" />
        <line x1="226" y1="0" x2="226" y2="180" />
      </g>

      <circle
        class="map__radius"
        :class="{ 'is-hit': arrived && flash }"
        cx="252"
        cy="58"
        r="36"
      />
      <path class="map__route" d="M40 144 C130 144 150 58 252 58" />

      <circle v-if="arrived" class="map__halo" cx="252" cy="58" r="9" />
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
      {{ compact ? 'スマホを持つ' : 'スマホを持って歩く' }}
    </span>

    <span class="scene__preset">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z" />
        <path d="M9 10l2 2 4-4" />
      </svg>
      {{ compact ? '停止地点' : 'アプリで登録済みの停止地点' }}
    </span>

    <span class="scene__counter" :class="{ 'is-arrived': arrived && counter === 'auto' }">
      <template v-if="arrived && counter === 'auto'">到達</template>
      <template v-else>残り <strong>{{ distance }}</strong> m</template>
    </span>

    <slot />
  </div>
</template>

<style scoped>
.scene {
  position: relative;
}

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
  transform-box: fill-box;
  transform-origin: center;
}

.map__radius.is-hit {
  animation: radius-hit 0.6s ease-out;
}

@keyframes radius-hit {
  0% {
    fill: rgba(47, 191, 99, 0.45);
    stroke: rgba(47, 191, 99, 0.9);
    transform: scale(1);
  }
  60% {
    transform: scale(1.1);
  }
  100% {
    fill: rgba(47, 191, 99, 0.2);
    stroke: rgba(47, 191, 99, 0.7);
    transform: scale(1);
  }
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

/* 到達した瞬間に現在地から広がる輪 */
.map__halo {
  fill: none;
  stroke: #2fbf63;
  stroke-width: 2.5;
  transform-box: fill-box;
  transform-origin: center;
  animation: halo 0.7s ease-out forwards;
}

@keyframes halo {
  from {
    transform: scale(0.5);
    opacity: 0.9;
  }
  to {
    transform: scale(2.6);
    opacity: 0;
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
  transition: background-color 0.3s ease, color 0.3s ease;
}

.scene__counter strong {
  color: #fff;
  font-size: 14px;
}

.scene__counter.is-arrived {
  background: rgba(20, 110, 60, 0.92);
  color: #d9ffe6;
  font-weight: 700;
}

@media (prefers-reduced-motion: reduce) {
  .map__route,
  .map__dot,
  .map__halo,
  .map__radius.is-hit,
  .scene__carry,
  .scene__preset {
    animation: none;
    opacity: 1;
  }
}
</style>
