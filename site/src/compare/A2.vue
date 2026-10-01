<script setup lang="ts">
import { computed, onMounted } from 'vue'
import DeviceMock from '../components/DeviceMock.vue'
import WalkMap from './WalkMap.vue'
import { useWalkTimeline } from './useWalk'

// A-2: 到達したあとに、離れた部屋の機器が下からせり上がって出てくる。
// 「着いた」と「鳴り止んだ」が別々の動きになるので、因果が追いやすい。
const { phase, distance, play } = useWalkTimeline()
onMounted(play)

const deviceState = computed(() => (phase.value === 'stopped' ? 'stopped' : 'ringing'))
</script>

<template>
  <h3 class="walk__title">アプリで登録した停止地点まで歩きます</h3>

  <div class="a2">
    <WalkMap :distance="distance" :arrived="phase !== 'walking'" :stopped="phase === 'stopped'" />

    <Transition name="rise">
      <div v-if="phase !== 'walking'" class="a2__panel">
        <div class="a2__device">
          <DeviceMock :state="deviceState" cable="plugged" />
        </div>
        <div class="a2__text">
          <span class="a2__label">離れた部屋の機器</span>
          <span class="a2__state" :class="phase === 'stopped' ? 'is-off' : 'is-on'">
            {{ phase === 'stopped' ? '鳴り止みました' : '鳴っています' }}
          </span>
        </div>
      </div>
    </Transition>
  </div>

  <p class="walk__caption">
    停止地点に着いた瞬間、離れた部屋の機器が鳴り止みます。ボタンを押す必要はありません。
  </p>
</template>

<style scoped>
.a2 {
  margin: 16px 0 14px;
}

.a2__panel {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-top: 12px;
  padding: 14px 18px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface-2);
}

.a2__device {
  flex-shrink: 0;
  width: 62px;
}

.a2__device :deep(.device) {
  width: 62px;
  filter: drop-shadow(0 10px 12px rgba(0, 0, 0, 0.35));
}

.a2__device :deep(.device__cable) {
  display: none;
}

.a2__text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  text-align: left;
}

.a2__label {
  font-family: var(--font-mono);
  font-size: 12px;
  color: var(--text-muted);
}

.a2__state {
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 900;
  transition: background-color 0.35s ease, color 0.35s ease;
}

.a2__state.is-on {
  background: rgba(220, 59, 48, 0.16);
  color: var(--alarm);
}

.a2__state.is-off {
  background: rgba(20, 160, 76, 0.16);
  color: var(--green);
}

.rise-enter-active {
  animation: rise-in 0.4s cubic-bezier(0.2, 0.9, 0.3, 1.1);
}

@keyframes rise-in {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .rise-enter-active {
    animation: none;
  }
}
</style>
