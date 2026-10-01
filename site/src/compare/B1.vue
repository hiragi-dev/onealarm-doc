<script setup lang="ts">
import { computed, onMounted } from 'vue'
import DeviceMock from '../components/DeviceMock.vue'
import { useArrivalTimeline } from './useWalk'

// B-1: 機器だけを大きく映す追加コマ。鳴っている状態から、
// 到達のチップが出て、そのまま画面が静かになるところまでを見せる。
const { phase, play } = useArrivalTimeline()
onMounted(play)

const deviceState = computed(() => (phase.value === 'stopped' ? 'stopped' : 'ringing'))
</script>

<template>
  <h3 class="walk__title">停止地点に着くと、自動で止まります</h3>

  <div class="b1">
    <div class="b1__hitslot">
      <Transition name="drop">
        <span v-if="phase !== 'walking'" class="b1__hit">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z" />
            <path d="M9 10l2 2 4-4" />
          </svg>
          停止地点に到達
        </span>
      </Transition>
    </div>

    <div class="b1__device">
      <DeviceMock :state="deviceState" cable="plugged" />
    </div>

    <span class="b1__state" :class="phase === 'stopped' ? 'is-off' : 'is-on'">
      {{ phase === 'stopped' ? '鳴り止みました' : '鳴っています' }}
    </span>
  </div>

  <p class="walk__caption">
    停止地点に着いたことをアプリが判定すると、離れた部屋の機器が鳴り止みます。ボタンを押す必要はありません。
  </p>
</template>

<style scoped>
.b1 {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  margin: 16px 0 14px;
  padding: 22px 0 24px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface-2);
}

.b1__hit {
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

.b1__hit svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* チップが出る前後で高さが変わらないよう、場所を先に取っておく */
.b1__hitslot {
  display: flex;
  align-items: center;
  min-height: 32px;
}

.b1__device :deep(.device) {
  width: 108px;
  filter: drop-shadow(0 18px 20px rgba(0, 0, 0, 0.4));
}

.b1__device :deep(.device__cable) {
  display: none;
}

.b1__state {
  padding: 7px 16px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 900;
  transition: background-color 0.35s ease, color 0.35s ease;
}

.b1__state.is-on {
  background: rgba(220, 59, 48, 0.16);
  color: var(--alarm);
}

.b1__state.is-off {
  background: rgba(20, 160, 76, 0.16);
  color: var(--green);
}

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

@media (prefers-reduced-motion: reduce) {
  .drop-enter-active {
    animation: none;
  }
}
</style>
