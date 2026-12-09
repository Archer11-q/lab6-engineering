import { reactive, ref } from 'vue'
import { defineStore } from 'pinia'

// 任务五：只属于界面的状态才进 Pinia。这里两个演示开关即使页面组件被渲染错误打崩也还能操作，
// 所以放在 store 里而不是某个组件的 ref 上。服务器数据（粉丝 5000 条）交给 TanStack Query，不搬进来。
export const useUiStore = defineStore('ui', () => {
  const unsafe = ref(true)     // true = 不判空，用来复现白屏
  const virtual = ref(true)    // true = 虚拟滚动；false = 一次渲染 5000 行
  const globalError = ref('')  // 故障四：errorHandler 兜到的错误要让人看见，不只留在 Console

  // 保留 reactive 版本的聚合对象，给只需要整体读写的地方用
  const flags = reactive({ unsafe: true, virtual: true })

  function report(message: string): void {
    globalError.value = message
  }

  function clearError(): void {
    globalError.value = ''
  }

  return { unsafe, virtual, globalError, flags, report, clearError }
})
