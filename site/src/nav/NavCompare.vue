<script setup lang="ts">
import { onMounted, ref } from 'vue'
import WalkPopup from '../components/WalkPopup.vue'

const base = import.meta.env.BASE_URL

type Variant = {
  id: 'current' | 'v1' | 'v2' | 'v3' | 'v4' | 'v5'
  code: string
  name: string
  approach: string
  problem?: boolean
  adopted?: boolean
}

const variants: Variant[] = [
  {
    id: 'current',
    code: '現状',
    name: '1コマ目だけ戻るが無い',
    approach:
      '1コマ目には戻るが無く、2コマ目から現れる。そのぶん送りボタンが右へ47px動く。中身の高さも違うので、下へ37pxも動く。',
    problem: true,
  },
  {
    id: 'v1',
    code: 'V-1',
    name: '戻るの場所を常に空けておく',
    approach:
      '並びは今のまま。1コマ目でも戻るのぶんの場所を取り、ボタンだけ見えなくする。今の見た目をほとんど変えずに、送りの位置が固定される。',
  },
  {
    id: 'v2',
    code: 'V-2',
    name: '左右の端に振り分ける',
    approach:
      '戻るはカードの左端、送りは右端に貼り付ける。2つが最も離れるので、押し間違えても逆の操作にはならない。',
    adopted: true,
  },
  {
    id: 'v3',
    code: 'V-3',
    name: '送りは全幅、戻るは上部の矢印',
    approach:
      'フッターは全幅のボタン1つだけ。戻るは上部の再生ボタンの隣に矢印として置く。送りが大きく、位置も幅も変わらない。',
  },
  {
    id: 'v4',
    code: 'V-4',
    name: '送りが上、戻るは下のリンク',
    approach:
      '送りを主、戻るを従として縦に積む。送りは常に同じ位置。戻るは枠なしの文字だけにして、視線が送りへ向く。',
  },
  {
    id: 'v5',
    code: 'V-5',
    name: 'コマ送りはカードの左右の矢印',
    approach:
      '送り・戻りをカードの左右の端へ出し、フッターは閉じるだけにする。コマ送りと「読み終わる」操作が完全に分かれる。',
  },
]

// 閉じるを押されたら、そのカードだけ最初から出し直す
const keys = ref<Record<string, number>>(
  Object.fromEntries(variants.map((v) => [v.id, 0])),
)

function restart(id: string) {
  keys.value = { ...keys.value, [id]: keys.value[id] + 1 }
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
      <span class="bar__title">コマ送りボタンの置き方の比較</span>
      <div class="bar__actions">
        <button class="bar__btn" type="button" @click="toggleTheme">
          {{ theme === 'dark' ? 'ライト' : 'ダーク' }}
        </button>
        <a class="bar__btn" :href="`${base}compare.html`">アニメーションの比較</a>
        <a class="bar__btn" :href="base">LP に戻る</a>
      </div>
    </div>
  </header>

  <main class="page">
    <p class="page__lead">
      それぞれのカードで「次へ」と「戻る」を押して、ボタンが同じ場所にとどまるかを見てください。
      赤い点線の枠は、ひとつ前のコマで送りボタンがあった場所です。枠と実際のボタンがぴったり重なっていれば、
      同じ場所を押し続けられます。
    </p>

    <div class="grid">
      <section v-for="v in variants" :key="v.id" class="variant">
        <header class="variant__head">
          <span class="variant__code" :class="{ 'is-problem': v.problem }">{{ v.code }}</span>
          <span v-if="v.adopted" class="variant__adopted">採用</span>
          <h2 class="variant__name">{{ v.name }}</h2>
          <p class="variant__approach">{{ v.approach }}</p>
        </header>

        <WalkPopup :key="keys[v.id]" inline :nav="v.id" @close="restart(v.id)" />
      </section>
    </div>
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
  margin: 0;
  font-size: 15px;
  line-height: 1.9;
  color: var(--text-muted);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(460px, 1fr));
  gap: 40px 48px;
  margin-top: 32px;
  align-items: start;
}

.variant__head {
  margin-bottom: 12px;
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

.variant__code.is-problem {
  background: var(--alarm);
  color: #fff;
}

.variant__adopted {
  display: inline-block;
  margin-left: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--green);
  color: #fff;
  font-size: 12px;
  font-weight: 900;
}

.variant__name {
  margin: 8px 0 4px;
  font-size: 17px;
  font-weight: 900;
}

.variant__approach {
  margin: 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-muted);
}

@media (max-width: 560px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
