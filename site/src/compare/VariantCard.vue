<script setup lang="ts">
defineProps<{
  /** A-1 のような見出し用の記号 */
  code: string
  /** 案の呼び名 */
  name: string
  /** どう見せる案なのかの一行説明 */
  approach: string
  /** ポップアップ全体のコマ数 */
  steps: number
  /** このコマが何番目か（1始まり） */
  active: number
  /** このコマが今回追加されるものか */
  added?: boolean
}>()

const emit = defineEmits<{ replay: [] }>()
</script>

<template>
  <section class="variant">
    <header class="variant__head">
      <span class="variant__code">{{ code }}</span>
      <h3 class="variant__name">{{ name }}</h3>
      <p class="variant__approach">{{ approach }}</p>
    </header>

    <div class="walk__card">
      <div class="walk__top">
        <button class="walk__icon" type="button" aria-label="もう一度再生" @click="emit('replay')">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 12a9 9 0 1 1-3-6.7" />
            <polyline points="21 3 21 9 15 9" />
          </svg>
        </button>

        <div class="walk__steps">
          <template v-for="n in steps" :key="n">
            <span v-if="n > 1" class="walk__step-line" />
            <span
              class="walk__step"
              :class="{ 'is-active': n === active, 'is-added': added && n === active }"
            >
              {{ n }}
            </span>
          </template>
        </div>

        <span class="walk__icon walk__icon--ghost" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <line x1="6" y1="6" x2="18" y2="18" />
            <line x1="18" y1="6" x2="6" y2="18" />
          </svg>
        </span>
      </div>

      <div class="walk__scene">
        <slot />
      </div>
    </div>
  </section>
</template>

<style scoped>
.variant {
  display: flex;
  flex-direction: column;
}

.variant__head {
  margin-bottom: 10px;
}

.variant__code {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--blue);
  color: var(--on-blue);
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
}

.variant__name {
  margin: 8px 0 4px;
  font-size: 17px;
  font-weight: 900;
}

.variant__approach {
  margin: 0;
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-muted);
}

/* 実際のポップアップと同じ見た目の枠 */
.walk__card {
  width: 100%;
  padding: 20px 24px 24px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: var(--surface);
  box-shadow: var(--shadow);
  text-align: center;
}

.walk__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 5px;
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

.walk__icon--ghost {
  opacity: 0.35;
  cursor: default;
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
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
}

.walk__step.is-active {
  border-color: var(--blue);
  background: var(--blue);
  color: var(--on-blue);
}

/* 追加されるコマは、既存のコマと区別して緑にする */
.walk__step.is-added {
  border-color: var(--green);
  background: var(--green);
  color: #fff;
}

.walk__step-line {
  width: 22px;
  height: 2px;
  background: var(--line);
}

.walk__scene :deep(.walk__title) {
  margin-bottom: 4px;
  font-size: 19px;
  font-weight: 900;
}

.walk__scene :deep(.walk__caption) {
  margin: 0;
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-muted);
}
</style>
