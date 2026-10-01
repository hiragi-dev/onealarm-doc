<script setup lang="ts">
import { computed, onMounted } from 'vue'
import DeviceMock from '../components/DeviceMock.vue'
import WalkMap from './WalkMap.vue'
import { useWalkTimeline } from './useWalk'

// A-3: 地図と機器を最初から横に並べる。歩いている間ずっと機器が鳴っていて、
// 着いた瞬間に静かになる。原因と結果を同じ画面で見続けられる。
const { phase, distance, play } = useWalkTimeline()
onMounted(play)

const deviceState = computed(() => (phase.value === 'stopped' ? 'stopped' : 'ringing'))
</script>

<template>
  <h3 class="walk__title">アプリで登録した停止地点まで歩きます</h3>

  <div class="a3">
    <div class="a3__map">
      <WalkMap
        :distance="distance"
        :arrived="phase !== 'walking'"
        :stopped="phase === 'stopped'"
        compact
      />
    </div>

    <div class="a3__side">
      <div class="a3__device" :class="{ 'is-quiet': phase === 'stopped' }">
        <DeviceMock :state="deviceState" cable="plugged" />
      </div>
      <span class="a3__label">離れた部屋の機器</span>
      <span class="a3__state" :class="phase === 'stopped' ? 'is-off' : 'is-on'">
        {{ phase === 'stopped' ? '停止' : '鳴動中' }}
      </span>
    </div>
  </div>

  <p class="walk__caption">
    歩いている間、機器は鳴り続けます。停止地点に着いた瞬間、操作なしで鳴り止みます。
  </p>
</template>

<style scoped>
.a3 {
  display: flex;
  align-items: center;
  gap: 16px;
  margin: 16px 0 14px;
}

.a3__map {
  flex: 1;
  min-width: 0;
}

.a3__side {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  width: 104px;
}

.a3__device :deep(.device) {
  width: 72px;
  filter: drop-shadow(0 12px 14px rgba(0, 0, 0, 0.35));
}

.a3__device :deep(.device__cable) {
  display: none;
}

.a3__label {
  font-family: var(--font-mono);
  font-size: 11px;
  color: var(--text-muted);
  text-align: center;
}

.a3__state {
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 900;
  transition: background-color 0.35s ease, color 0.35s ease;
}

.a3__state.is-on {
  background: rgba(220, 59, 48, 0.16);
  color: var(--alarm);
}

.a3__state.is-off {
  background: rgba(20, 160, 76, 0.16);
  color: var(--green);
}

@media (max-width: 520px) {
  .a3 {
    flex-direction: column;
  }

  .a3__side {
    flex-direction: row;
    width: auto;
  }
}
</style>
