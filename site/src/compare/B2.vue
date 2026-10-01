<script setup lang="ts">
import { computed, onMounted } from 'vue'
import DeviceMock from '../components/DeviceMock.vue'
import { useArrivalTimeline } from './useWalk'

// B-2: スマホと機器を並べた追加コマ。スマホ側の「到達しました」と、
// 機器側の停止が、線でつながって同時に起きることを見せる。
const { phase, play } = useArrivalTimeline()
onMounted(play)

const deviceState = computed(() => (phase.value === 'stopped' ? 'stopped' : 'ringing'))
const arrived = computed(() => phase.value !== 'walking')
</script>

<template>
  <h3 class="walk__title">到達した瞬間、機器の音が止まります</h3>

  <div class="b2">
    <div class="b2__col">
      <div class="mini" :class="{ 'is-arrived': arrived }">
        <div class="mini__screen">
          <span class="mini__chip" :class="arrived ? 'is-hit' : 'is-walk'">
            {{ arrived ? '到達' : '移動中' }}
          </span>
          <span class="mini__dist">
            <strong>{{ arrived ? 0 : 12 }}</strong> m
          </span>
          <span v-if="arrived" class="mini__msg">停止地点に到達しました</span>
        </div>
      </div>
      <span class="b2__label">スマホ</span>
    </div>

    <div class="b2__link" :class="{ 'is-fire': arrived }" aria-hidden="true">
      <span class="b2__dash" />
      <span class="b2__pulse" />
    </div>

    <div class="b2__col">
      <div class="b2__device">
        <DeviceMock :state="deviceState" cable="plugged" />
      </div>
      <span class="b2__label">離れた部屋の機器</span>
      <span class="b2__state" :class="phase === 'stopped' ? 'is-off' : 'is-on'">
        {{ phase === 'stopped' ? '停止' : '鳴動中' }}
      </span>
    </div>
  </div>

  <p class="walk__caption">
    位置情報で到達を判定すると、アプリから機器へ停止が伝わります。機器との距離は関係ありません。
  </p>
</template>

<style scoped>
.b2 {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: 16px 0 14px;
  padding: 22px 12px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface-2);
}

.b2__col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 132px;
}

.b2__label {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
}

/* スマホの簡易モック */
.mini {
  width: 92px;
  padding: 7px;
  border-radius: 14px;
  background: linear-gradient(160deg, #34383f, #1b1e22);
  box-shadow: 0 12px 16px rgba(0, 0, 0, 0.35);
  transition: box-shadow 0.35s ease;
}

.mini.is-arrived {
  box-shadow: 0 12px 16px rgba(0, 0, 0, 0.35), 0 0 0 2px rgba(20, 160, 76, 0.7);
}

.mini__screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  height: 118px;
  padding: 8px 6px;
  border-radius: 9px;
  background: #05070a;
  text-align: center;
}

.mini__chip {
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 900;
  transition: background-color 0.3s ease, color 0.3s ease;
}

.mini__chip.is-walk {
  background: rgba(47, 191, 99, 0.2);
  color: #7fd08a;
}

.mini__chip.is-hit {
  background: #14a04c;
  color: #fff;
}

.mini__dist {
  font-family: var(--font-mono);
  font-size: 11px;
  color: #9aa3af;
}

.mini__dist strong {
  font-size: 19px;
  color: #eef0f3;
}

.mini__msg {
  font-size: 9px;
  line-height: 1.3;
  color: #7fd08a;
  animation: fade-in 0.3s ease both;
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* つながりを示す線。到達した瞬間に光が機器側へ走る */
.b2__link {
  position: relative;
  flex: 1;
  max-width: 86px;
  height: 2px;
}

.b2__dash {
  position: absolute;
  inset: 0;
  background-image: linear-gradient(90deg, var(--text-muted) 0 6px, transparent 6px 12px);
  background-size: 12px 2px;
  opacity: 0.5;
}

.b2__pulse {
  position: absolute;
  top: -3px;
  left: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--green);
  opacity: 0;
}

.b2__link.is-fire .b2__pulse {
  animation: pulse-run 0.7s ease-out forwards;
}

@keyframes pulse-run {
  0% {
    left: 0;
    opacity: 1;
  }
  100% {
    left: calc(100% - 8px);
    opacity: 0;
  }
}

.b2__device :deep(.device) {
  width: 72px;
  filter: drop-shadow(0 12px 14px rgba(0, 0, 0, 0.35));
}

.b2__device :deep(.device__cable) {
  display: none;
}

.b2__state {
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 900;
  transition: background-color 0.35s ease, color 0.35s ease;
}

.b2__state.is-on {
  background: rgba(220, 59, 48, 0.16);
  color: var(--alarm);
}

.b2__state.is-off {
  background: rgba(20, 160, 76, 0.16);
  color: var(--green);
}

@media (prefers-reduced-motion: reduce) {
  .b2__link.is-fire .b2__pulse,
  .mini__msg {
    animation: none;
  }
}
</style>
