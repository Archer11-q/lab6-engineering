<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useUiStore } from './stores/ui'

const router = useRouter()
const ui = useUiStore()

function login() {
  localStorage.setItem('token', 'demo-token-abc')
  // 原来这里 location.reload()：在 /login 上按就等于刷新登录页，回不到目标页。
  // 登录成功要的是"继续走"，所以直接 replace 到首页（首页再 redirect 到 /user/42）
  ui.clearError()
  router.replace('/')
}

function logout() {
  localStorage.removeItem('token')
  router.replace('/login')
}
</script>

<template>
  <header class="bar">
    <strong class="brand">工程化体验</strong>
    <button @click="router.push('/user/42')">用户主页</button>
    <button @click="router.push('/user/42/fans')">粉丝列表（5000）</button>
    <button @click="router.push('/safety')">安全三洞</button>
    <button @click="location.href = '/slow.html'">问题版页面（性能）</button>
    <button @click="location.href = '/fast.html'">优化版页面（性能）</button>
    <button class="ok" @click="login">登录（写入 token）</button>
    <button class="warn" @click="logout">退出（清空 token）</button>
    <label class="sw">
      <input type="checkbox" v-model="ui.unsafe" />
      不判空（复现白屏）
    </label>
    <label class="sw">
      <input type="checkbox" v-model="ui.virtual" />
      开启虚拟滚动
    </label>
  </header>

  <!-- 故障四修复：全局错误不再只躺在 Console，顶栏挂一条红幅，能关掉 -->
  <div v-if="ui.globalError" class="global-error">
    <span>{{ ui.globalError }}</span>
    <button @click="ui.clearError()">知道了</button>
  </div>

  <main class="main">
    <!-- 子路由里的错误会被 main.ts 的 errorHandler 接住，不会连带打崩这一层 -->
    <router-view />
  </main>
</template>

<style>
* { box-sizing: border-box; }
body {
  margin: 0;
  font: 14px/1.6 -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
  color: #1e293b;
  background: #fff;
}
.bar {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  padding: 10px 16px;
  border-bottom: 1px solid #d6dce8;
  background: #f8fafc;
}
.brand { color: #1e3c72; margin-right: 6px; }
.bar button {
  padding: 6px 12px;
  border: 1px solid #c9d2e3;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
}
.bar button.ok { border-color: #167850; color: #167850; }
.bar button.warn { border-color: #c0392b; color: #c0392b; }
.sw { font-size: 13px; color: #6b7284; display: inline-flex; align-items: center; gap: 4px; }
.main { padding: 20px 24px; }
h1 { font-size: 22px; color: #1e3c72; margin: 0 0 12px; }
.err { color: #c0392b; }
.row { height: 32px; line-height: 32px; border-bottom: 1px solid #eef2f7; }
.scroll { height: 320px; overflow-y: auto; border: 1px solid #d6dce8; border-radius: 8px; }

.global-error {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: #fdecea;
  color: #c0392b;
  padding: 8px 16px;
  font-size: 13px;
  border-bottom: 1px solid #f5c6c0;
}
.global-error button {
  border: 1px solid #c0392b;
  background: #fff;
  color: #c0392b;
  border-radius: 6px;
  padding: 2px 10px;
  cursor: pointer;
  font-size: 12px;
}
</style>
