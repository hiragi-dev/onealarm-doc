<script setup lang="ts">
import { onMounted, ref } from 'vue'
import VariantCard from './VariantCard.vue'
import A1 from './A1.vue'
import A2 from './A2.vue'
import A3 from './A3.vue'
import B1 from './B1.vue'
import B2 from './B2.vue'
import B3 from './B3.vue'

const base = import.meta.env.BASE_URL

// 各案はマウントし直すとアニメーションが最初から走る。
// キーを増やすだけで「もう一度再生」になる。
const keys = ref<Record<string, number>>({
  A1: 0, A2: 0, A3: 0, B1: 0, B2: 0, B3: 0,
})

function replay(id: string) {
  keys.value = { ...keys.value, [id]: keys.value[id] + 1 }
}

function replayAll() {
  const next: Record<string, number> = {}
  for (const id of Object.keys(keys.value)) next[id] = keys.value[id] + 1
  keys.value = next
}

const theme = ref<'light' | 'dark'>('light')

onMounted(() => {
  theme.value = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
})

function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme.value
  try {
    localStorage.setItem('onealarm-theme', theme.value)
  } catch {
    // 保存できない環境ではそのまま
  }
}
</script>

<template>
  <header class="bar">
    <div class="bar__inner">
      <span class="bar__title">停止アニメーションの比較</span>
      <div class="bar__actions">
        <button class="bar__btn" type="button" @click="replayAll">すべて再生</button>
        <button class="bar__btn" type="button" @click="toggleTheme">
          {{ theme === 'dark' ? 'ライト' : 'ダーク' }}
        </button>
        <a class="bar__btn" :href="base">LP に戻る</a>
      </div>
    </div>
  </header>

  <main class="page">
    <p class="page__lead">
      「停止地点まで歩く」のポップアップに、着いたら自動で止まることを足す案です。A は 1コマ目を
      そのまま延長する案、B は後ろにコマを1枚足す案です。各カードの左上のボタンで、その案だけを
      もう一度再生できます。
    </p>

    <section class="group">
      <header class="group__head">
        <h2 class="group__title">A: 1コマ目に付ける</h2>
        <p class="group__body">
          コマ数は2枚のまま。「停止地点まで歩きます」のコマが、着いたところまで続けて動きます。
          読む手間が増えず、歩く理由と結果が1枚でつながります。
        </p>
      </header>

      <div class="grid">
        <VariantCard
          code="A-1"
          name="地図の中だけで見せる（B-1 のチップを使用）"
          approach="到達で判定円が光り、B-1 と同じ「停止地点に到達」のチップが上から落ちてくる。続けて「鳴り止みました」の状態ピルが出る2拍。"
          :steps="2"
          :active="1"
          @replay="replay('A1')"
        >
          <A1 :key="keys.A1" />
        </VariantCard>

        <VariantCard
          code="A-2"
          name="機器が下からせり上がる"
          approach="着いたあとに離れた部屋の機器が現れ、鳴動から停止へ変わる。「着いた」と「鳴り止んだ」が別の動きになり、因果が追いやすい。"
          :steps="2"
          :active="1"
          @replay="replay('A2')"
        >
          <A2 :key="keys.A2" />
        </VariantCard>

        <VariantCard
          code="A-3"
          name="地図と機器を最初から並べる"
          approach="歩いている間ずっと機器が鳴っていて、着いた瞬間に静かになる。原因と結果を同じ画面で見続けられるが、地図は小さくなる。"
          :steps="2"
          :active="1"
          @replay="replay('A3')"
        >
          <A3 :key="keys.A3" />
        </VariantCard>
      </div>
    </section>

    <section class="group">
      <header class="group__head">
        <h2 class="group__title">B: コマを足す</h2>
        <p class="group__body">
          3コマ目として後ろに足す案です。1コマ目「歩く」、2コマ目「歩いている間は一時停止」に続けて、
          着いたら完全に止まることを見せます。1コマあたりの情報量を増やさずに済みます。
        </p>
      </header>

      <div class="grid">
        <VariantCard
          code="B-1"
          name="機器を大きく映す"
          approach="機器だけを正面から見せ、鳴動から停止までを追う。何が止まったのかが一番はっきりする。"
          :steps="3"
          :active="3"
          added
          @replay="replay('B1')"
        >
          <B1 :key="keys.B1" />
        </VariantCard>

        <VariantCard
          code="B-2"
          name="スマホと機器を並べる"
          approach="スマホの「到達しました」と機器の停止を線でつなぐ。離れていても止まる、という関係まで伝わる。"
          :steps="3"
          :active="3"
          added
          @replay="replay('B2')"
        >
          <B2 :key="keys.B2" />
        </VariantCard>

        <VariantCard
          code="B-3"
          name="音の波形が沈む"
          approach="鳴っている音を波形で出し、到達の瞬間に一本の線まで沈める。機器の絵がなくても音が消えたと分かる。"
          :steps="3"
          :active="3"
          added
          @replay="replay('B3')"
        >
          <B3 :key="keys.B3" />
        </VariantCard>
      </div>
    </section>
  </main>
</template>

<style scoped>
.bar {
  position: sticky;
  top: 0;
  z-index: 10;
  border-bottom: 1px solid var(--line);
  background: var(--topbar-bg);
  backdrop-filter: blur(10px);
}

.bar__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  max-width: 1240px;
  margin: 0 auto;
  padding: 14px 24px;
}

.bar__title {
  font-size: 15px;
  font-weight: 900;
}

.bar__actions {
  display: flex;
  gap: 8px;
}

.bar__btn {
  padding: 7px 14px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--text);
  font-family: var(--font-jp);
  font-size: 13px;
  font-weight: 700;
  text-decoration: none;
  cursor: pointer;
}

.bar__btn:hover {
  border-color: var(--blue);
  color: var(--blue-ink);
}

.page {
  max-width: 1240px;
  margin: 0 auto;
  padding: 32px 24px 80px;
}

.page__lead {
  max-width: 48em;
  margin: 0 0 8px;
  font-size: 15px;
  line-height: 1.9;
  color: var(--text-muted);
}

.group {
  margin-top: 44px;
}

.group__head {
  padding-bottom: 16px;
  border-bottom: 1px solid var(--line);
}

.group__title {
  margin: 0 0 6px;
  font-size: 22px;
  font-weight: 900;
}

.group__body {
  max-width: 52em;
  margin: 0;
  font-size: 14px;
  line-height: 1.8;
  color: var(--text-muted);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(420px, 1fr));
  gap: 32px;
  margin-top: 28px;
  align-items: start;
}

@media (max-width: 520px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
