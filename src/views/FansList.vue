<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useQuery } from '@tanstack/vue-query'
import { getFans, type Fan } from '../api/request'
import { useUiStore } from '../stores/ui'

const route = useRoute()
const ui = useUiStore()

const ROW = 32      // 行高，必须和 CSS 的 .row 一致
const VIEW = 12     // 一屏大约放得下几行

const scrollTop = ref(0)
const scrollEl = ref<HTMLElement | null>(null)
const rowCount = ref(0)

// 任务五：服务器数据交给 Query，不再复制进 store 手动同步。
// queryKey 里必须带 id——少了它，切换用户会继续吃上一个人的缓存。
const userId = computed(() => Number(route.params.id))
const { data, isPending, isError, error } = useQuery({
  queryKey: ['fans', userId],
  queryFn: () => getFans(userId.value),
})

const fans = computed<Fan[]>(() => data.value ?? [])

const start = computed(() => Math.floor(scrollTop.value / ROW))
const visible = computed(() => fans.value.slice(start.value, start.value + VIEW + 4))
const offsetY = computed(() => start.value * ROW)

const rows = computed(() => (ui.virtual ? visible.value : fans.value))

// 数一数真实挂了几个行节点，开关前后的差距要能用数字说出来
async function recount(): Promise<void> {
  await nextTick()
  rowCount.value = document.querySelectorAll('[data-test="row"]').length
}

watch([fans, () => ui.virtual, start], recount)
onMounted(recount)
</script>

<template>
  <h1>粉丝列表（{{ fans.length }} 人）</h1>

  <p v-if="isPending" class="muted" data-test="loading">加载中…</p>
  <p v-else-if="isError" class="err" data-test="error">接口失败：{{ (error as Error).message }}</p>

  <p style="color:#6b7284;margin:0 0 10px">
    数据共 {{ fans.length }} 条，页面上实际挂着的行节点
    <strong data-test="row-count">{{ rowCount }}</strong> 个。<br />
    虚拟滚动省的是 DOM 数量，不是数据条数——5000 条一直在内存里，只是不往屏上画。
  </p>

  <div class="scroll" ref="scrollEl" @scroll="scrollTop = ($event.target as HTMLElement).scrollTop">
    <div v-if="ui.virtual" :style="{ height: fans.length * ROW + 'px', position: 'relative' }">
      <div :style="{ transform: `translateY(${offsetY}px)` }">
        <div v-for="f in rows" :key="f.id" class="row" data-test="row">{{ f.id }} · {{ f.name }}</div>
      </div>
    </div>
    <template v-else>
      <div v-for="f in rows" :key="f.id" class="row" data-test="row">{{ f.id }} · {{ f.name }}</div>
    </template>
  </div>
</template>

<style scoped>
.muted { color: #6b7284; }
</style>
