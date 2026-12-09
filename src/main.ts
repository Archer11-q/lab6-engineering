import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { VueQueryPlugin } from '@tanstack/vue-query'
import App from './App.vue'
import router from './router'
import { useUiStore } from './stores/ui'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(VueQueryPlugin)

// 故障四：errorHandler 是最后一道网，不是唯一的网。
// 原来只 console.error 一句，接口 500 时页面一片空白，用户以为"本来就没数据"。
// 现在把错误同时写进全局状态，由顶栏那条红幅显示出来——上报归上报，看得见归看得见。
app.config.errorHandler = (err, _instance, info) => {
  const message = `界面出错（${info}）：${(err as Error).message}`
  console.error('[demo] 捕获到错误：', err)
  useUiStore().report(message)
}

app.mount('#app')
