<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const redirect = String(route.query.redirect || '/user/42')
const note = ref('')

function login() {
  localStorage.setItem('token', 'demo-token-abc')
  note.value = '已写入 token，正在回到 ' + redirect
  // 三层里的这一层只是"放你进来"，真正的校验在接口的 401 上
  router.replace(redirect)
}
</script>

<template>
  <h1>请先登录</h1>
  <p style="color:#6b7284">
    访问 <code>{{ redirect }}</code> 需要登录，路由守卫把你拦在这里。<br />
    这一层管"进不进得来"；按钮管"看不看得见"；接口 401 管"拿不拿得到"。
  </p>
  <p>{{ note }}</p>
  <button class="ok" @click="login">登录（写入 demo-token-abc）</button>
</template>

<style scoped>
code { background: #f1f4f9; padding: 1px 6px; border-radius: 4px; }
.ok { padding: 7px 16px; border: 1px solid #167850; color: #167850; background: #fff; border-radius: 6px; cursor: pointer; }
</style>
