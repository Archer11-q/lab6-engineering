<script setup lang="ts">
import { nextTick, ref } from 'vue'
import DOMPurify from 'dompurify'
import { askBackend } from '../api/request'

// 一条恶意评论：v-html 直出就会执行
const comment = ref('<img src=x onerror="window.__xss = \'已执行\'">正常评论文字')
const rendered = ref('')
const fired = ref(false)
const chatReply = ref('')
const chatNote = ref('前端代码里没有任何密钥')

const dangerous = '<div v-html="comment"></div>   // 字符串被当代码跑'
const safeInterp = '<div>{{ comment }}</div>       // 默认转义，尖括号原样显示'
const safePurify = 'v-html="DOMPurify.sanitize(comment)"  // 必须富文本时先消毒'

// 探针要在脚本里读：模板里拿不到 window，Vue 只放行少量全局对象
function probeXss(): void {
  const w = window as unknown as { __xss?: string }
  fired.value = Boolean(w.__xss)
}

function showRaw(): void {
  rendered.value = comment.value
  // onerror 是图片请求失败后才触发的，探针要等一拍再读
  nextTick(probeXss)
  setTimeout(probeXss, 900)
}

function sanitizeFirst(): void {
  rendered.value = DOMPurify.sanitize(comment.value)
  nextTick(probeXss)
}

async function ask(): Promise<void> {
  chatNote.value = '请求发往前端自己的接口 /api/chat …'
  try {
    chatReply.value = await askBackend('推荐一部华语片')
  } catch (e) {
    chatReply.value = '失败：' + (e as Error).message
  }
}
</script>

<template>
  <h1>安全三洞</h1>

  <h2>洞一 · v-html 注入</h2>
  <p class="muted">评论文本：<code>{{ comment }}</code></p>
  <p>
    <button @click="showRaw">直接 v-html 输出</button>
    <button @click="sanitizeFirst">DOMPurify 消毒后输出</button>
    <span data-test="xss-flag" class="muted">
      探针：{{ fired ? '脚本已执行（这就是洞）' : '脚本未执行' }}
    </span>
  </p>
  <pre class="code">{{ dangerous }}
{{ safeInterp }}
{{ safePurify }}</pre>
  <div v-if="rendered" class="box" v-html="rendered"></div>
  <p class="muted">
    正确做法两条：能用插值就用插值（Vue 默认转义）；确实要渲染富文本，先过 DOMPurify 白名单再输出。
  </p>

  <h2>洞二 · 密钥进前端</h2>
  <pre class="code">// 危险：VITE_ 前缀的变量会被打进 dist，浏览器里人人可见
const key = import.meta.env.VITE_AI_KEY

// 正确：密钥留在服务端，前端只调自己的接口
const res = await fetch('/api/chat', { method: 'POST', body: ... })</pre>
  <p>
    <button @click="ask">问一句</button>
    <span data-test="chat">{{ chatReply }}</span>
  </p>
  <p class="muted">{{ chatNote }}；服务端回包也只会回一句结论，不会把 key 带回来。</p>

  <h2>洞三 · 依赖投毒</h2>
  <pre class="code">npm audit        # 看 high / critical
npm audit fix    # 能自动升的自动升，升不动的读说明
npm i lodash     # 装之前核对拼写，lodahs 是仿冒包</pre>
  <p class="muted">
    少一个横杠、错一个字母就装到仿冒包，安装脚本会把本机环境变量读一遍。
    本项目依赖清单见 package.json，安装前逐个核过名字，只用了 vue / vue-router / pinia / @tanstack/vue-query / dompurify 五个运行时包。
  </p>
</template>

<style scoped>
.muted { color: #6b7284; }
code { background: #f1f4f9; padding: 1px 5px; border-radius: 4px; }
pre.code {
  background: #0f172a;
  color: #dbe4f0;
  padding: 12px 14px;
  border-radius: 8px;
  overflow-x: auto;
  font-size: 12.5px;
  line-height: 1.7;
}
.box { border: 1px dashed #c9d2e3; border-radius: 8px; padding: 10px 12px; margin-top: 8px; }
button {
  padding: 6px 12px;
  border: 1px solid #c9d2e3;
  border-radius: 6px;
  background: #fff;
  cursor: pointer;
  font-size: 13px;
}
</style>
