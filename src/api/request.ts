export interface User {
  id: number
  name: string
  fans: number
  canEdit: boolean
}

export interface Fan {
  id: number
  name: string
}

/**
 * 故障二修复：token 为空就不要带 Authorization 头。
 * 原来这里无条件拼 `Bearer ${token}`，token 是 null 时发出 "Bearer null"，
 * 服务端回 401，用户在页面上只看到一个数字，猜不到是登录态没了。
 */
const STATIC_DEMO = import.meta.env.VITE_STATIC_DEMO === 'true'
const DEMO_TOKEN = 'demo-token-abc'

function authHeaders(token: string | null): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {}
}

async function request<T>(path: string, token: string | null): Promise<T> {
  if (STATIC_DEMO) {
    if (token !== DEMO_TOKEN) {
      localStorage.removeItem('token')
      throw new Error(`未授权：收到的 Authorization 是「${token ? `Bearer ${token}` : ''}」`)
    }
    if (path === '/api/user/42') {
      return { id: 42, name: '李雷', fans: 5000, canEdit: true } as T
    }
    if (path === '/api/user/42/fans') {
      return Array.from({ length: 5000 }, (_, i) => ({ id: i + 1, name: `粉丝${i + 1}` })) as T
    }
    throw new Error('404 Not Found')
  }

  const res = await fetch(path, { headers: authHeaders(token) })

  // 401 不是"请求失败"这么含糊，它是登录失效，要当成一类事件处理
  if (res.status === 401) {
    localStorage.removeItem('token')
    const body = (await res.json().catch(() => ({}))) as { message?: string }
    throw new Error(body.message || '登录状态已失效，请重新登录')
  }
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText}`)
  }
  return res.json() as Promise<T>
}

export async function getUser(id: number): Promise<User> {
  const token = localStorage.getItem('token')

  // 下断点的位置：Sources → Ctrl+P 搜 request.ts → 这行右键 Add conditional breakpoint → id === 42
  // 断住后鼠标悬停 token，未登录时它是 null，这就是 401 的根因
  if (id === 42) {
    // 断点落点，无副作用
  }

  return request<User>(`/api/user/${id}`, token)
}

export async function getFans(id: number): Promise<Fan[]> {
  const token = localStorage.getItem('token')
  return request<Fan[]>(`/api/user/${id}/fans`, token)
}

/**
 * 安全洞二的正解：密钥不下发。前端只调自己的接口，
 * 真正的 key 留在服务端，浏览器里搜不到。
 */
export async function askBackend(prompt: string): Promise<string> {
  if (STATIC_DEMO) {
    return `服务端已用自有密钥完成请求（收到 prompt：「${prompt}」）`
  }
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  })
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  const data = (await res.json()) as { reply: string }
  return data.reply
}
