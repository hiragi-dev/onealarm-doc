<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useArrivalTimeline } from './useWalk'

// B-3: 音そのものを波形で見せる追加コマ。鳴っている間は赤い波が跳ね、
// 到達した瞬間に一本の線まで沈む。音が消えたことが一目で分かる。
const { phase, play } = useArrivalTimeline()
onMounted(play)

const stopped = computed(() => phase.value === 'stopped')
const arrived = computed(() => phase.value !== 'walking')

// 波形のバー。高さがばらけるように係数を散らしてある
const bars = [0.4, 0.7, 1, 0.55, 0.85, 0.45, 1, 0.65, 0.9, 0.5, 0.8, 0.6, 0.35]
</script>

<template>
  <h3 class="walk__title">停止地点に着くと、鳴っていた音が消えます</h3>

  <div class="b3">
    <div class="b3__hitslot">
      <Transition name="drop">
        <span v-if="arrived" class="b3__hit">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z" />
            <path d="M9 10l2 2 4-4" />
          </svg>
          停止地点に到達
        </span>
      </Transition>
    </div>

    <div class="b3__wave" :class="{ 'is-quiet': stopped }">
      <span
        v-for="(h, i) in bars"
        :key="i"
        class="b3__bar"
        :style="{ '--h': h, '--i': i }"
      />
    </div>

    <div class="b3__foot">
      <svg class="b3__speaker" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 9v6h4l5 4V5L8 9H4z" />
        <template v-if="stopped">
          <line x1="17" y1="9" x2="22" y2="15" />
          <line x1="22" y1="9" x2="17" y2="15" />
        </template>
        <template v-else>
          <path d="M16.5 8.5a5 5 0 0 1 0 7" />
          <path d="M19.5 6a9 9 0 0 1 0 12" />
        </template>
      </svg>
      <span class="b3__state" :class="stopped ? 'is-off' : 'is-on'">
        {{ stopped ? '無音' : '鳴動中' }}
      </span>
    </div>
  </div>

  <p class="walk__caption">
    停止地点に着いた瞬間、鳴り続けていた音が消えます。止める操作は要りません。
  </p>
</template>

<style scoped>
.b3 {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  margin: 16px 0 14px;
  padding: 22px 16px 24px;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--surface-2);
}

.b3__hitslot {
  display: flex;
  align-items: center;
  min-height: 32px;
}

.b3__hit {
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

.b3__hit svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* 音の波形 */
.b3__wave {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 92px;
  transition: gap 0.45s cubic-bezier(0.3, 0, 0.2, 1);
}

.b3__bar {
  width: 8px;
  height: calc(74px * var(--h));
  border-radius: 999px;
  background: var(--alarm);
  transform-origin: center;
  animation: bar-bounce 0.62s ease-in-out infinite alternate;
  animation-delay: calc(var(--i) * 55ms);
  transition:
    height 0.45s cubic-bezier(0.3, 0, 0.2, 1),
    border-radius 0.45s ease,
    background-color 0.45s ease;
}

@keyframes bar-bounce {
  from {
    transform: scaleY(0.35);
  }
  to {
    transform: scaleY(1);
  }
}

/* 到達したら、跳ねるのをやめる。バーの間を詰めて一本の線にする */
.b3__wave.is-quiet {
  gap: 0;
}

.b3__wave.is-quiet .b3__bar {
  height: 6px;
  border-radius: 0;
  background: var(--text-muted);
  animation: none;
  transform: scaleY(1);
  opacity: 0.5;
}

.b3__wave.is-quiet .b3__bar:first-child {
  border-radius: 999px 0 0 999px;
}

.b3__wave.is-quiet .b3__bar:last-child {
  border-radius: 0 999px 999px 0;
}

.b3__foot {
  display: flex;
  align-items: center;
  gap: 10px;
}

.b3__speaker {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  color: var(--text-muted);
  transition: color 0.35s ease;
}

.b3__state {
  padding: 6px 15px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 900;
  transition: background-color 0.35s ease, color 0.35s ease;
}

.b3__state.is-on {
  background: rgba(220, 59, 48, 0.16);
  color: var(--alarm);
}

.b3__state.is-off {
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
  .b3__bar,
  .drop-enter-active {
    animation: none;
  }
}
</style>
