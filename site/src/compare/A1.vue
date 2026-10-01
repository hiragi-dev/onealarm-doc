<script setup lang="ts">
import { onMounted } from 'vue'
import WalkMap from './WalkMap.vue'
import { useWalkTimeline } from './useWalk'

// A-1 をベースに、止まったときの表示は B-1 の作り方に合わせたもの。
// 到達したら「停止地点に到達」のチップが上から落ちてきて、
// 続けて「アラームが鳴り止みました」の状態ピルが出る、の2拍で見せる。
const { phase, distance, play } = useWalkTimeline()
onMounted(play)
</script>

<template>
  <h3 class="walk__title">アプリで登録した停止地点まで歩きます</h3>

  <div class="a1">
    <WalkMap
      :distance="distance"
      :arrived="phase !== 'walking'"
      :stopped="phase === 'stopped'"
      counter="distance"
    >
      <div class="a1__stack">
        <Transition name="drop">
          <span v-if="phase !== 'walking'" class="a1__hit">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z" />
              <path d="M9 10l2 2 4-4" />
            </svg>
            停止地点に到達
          </span>
        </Transition>

        <Transition name="drop">
          <span v-if="phase === 'stopped'" class="a1__state">アラームが鳴り止みました</span>
        </Transition>
      </div>
    </WalkMap>
  </div>

  <p class="walk__caption">
    停止地点に着くと、何も操作しなくてもアラームが止まります。止める方法はこれだけです。
  </p>
</template>

<style scoped>
.a1 {
  margin: 16px 0 14px;
}

/* 地図の中央に重ねる。中の2つは通常の流れで積むので、
   落ちてくるアニメーションの transform と中央寄せがぶつからない */
.a1__stack {
  position: absolute;
  left: 50%;
  top: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
  transform: translate(-50%, -50%);
}

.a1__hit {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 16px;
  border-radius: 999px;
  background: #14a04c;
  color: #fff;
  font-size: 13px;
  font-weight: 900;
  white-space: nowrap;
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.28);
}

.a1__hit svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.a1__state {
  padding: 7px 16px;
  border-radius: 999px;
  background: rgba(20, 160, 76, 0.16);
  color: var(--green);
  font-size: 13px;
  font-weight: 900;
  white-space: nowrap;
  backdrop-filter: blur(2px);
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
