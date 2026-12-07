<script setup lang="ts">
import { withBase } from 'vitepress'

const props = defineProps<{
  /** 機器の画面の画像。`/device/screen/xxx.png` のように public 直下からの絶対パスで指定する */
  src: string
  alt: string
}>()
</script>

<template>
  <figure class="screen-shot">
    <img :src="withBase(props.src)" :alt="props.alt" />
  </figure>
</template>
