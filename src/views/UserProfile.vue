<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getUser, type User } from '../api/request'
import { useUiStore } from '../stores/ui'

const route = useRoute()
const router = useRouter()
const ui = useUiStore()

const user = ref<User | null>(null)
const error = ref('')
const loading = ref(true)

async function load(): Promise<void> {
  error.value = ''
  loading.value = true
  try {
    user.value = await getUser(Number(route.params.id))
  } catch (e) {
    error.value = (e as Error).message
    user.value = null
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <h1>用户主页 #{{ route.params.id }}</h1>

  <p v-if="loading" data-test="loading">加载中…</p>
  <p v-if="error" class="err" data-test="error">接口失败：{{ error }}</p>

  <!-- 故障一：勾上"不判空"就复刻原 bug —— user 还是 null 时读 user.name，
       渲染抛 TypeError，Vue 放弃这一整块子树，所以是整页白而不是一行空 -->
  <p v-if="ui.unsafe" data-test="unsafe">姓名：{{ user!.name }}</p>
  <!-- 修好的写法：可选链 + 兜底文案，null 也不会炸 -->
  <p v-else data-test="safe">姓名：{{ user?.name ?? '（还没有数据）' }}</p>

  <p v-if="user" style="color:#6b7284" data-test="fans-count">粉丝 {{ user.fans }} 人</p>

  <!-- 任务四 鉴权三层之二：按钮管"看不看得见"。这只是体验，不是防线，
       真正的门槛在服务端的 401 -->
  <p>
    <button v-if="user?.canEdit" data-test="edit">编辑资料</button>
    <span v-else style="color:#6b7284">（没有编辑权限，按钮不显示）</span>
  </p>

  <p style="margin-top:16px">
    <button @click="router.push(`/user/${route.params.id}/fans`)">看粉丝列表</button>
    <button @click="load">重新请求</button>
  </p>
</template>
