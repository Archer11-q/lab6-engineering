// ./cloud-functions/api/user/42/fans.js → GET /api/user/42/fans
// 同一个 401 规则；数据 5000 条由服务端现造，前端一次拿全，用来演示虚拟滚动省的是 DOM 不是数据
const TOKEN = 'demo-token-abc'

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

export function onRequestGet({ request }) {
  const auth = request.headers.get('authorization') || ''

  if (auth !== `Bearer ${TOKEN}`) {
    return json({ message: '未授权：收到的 Authorization 是「' + auth + '」' }, 401)
  }

  const fans = Array.from({ length: 5000 }, (_, i) => ({ id: i + 1, name: '粉丝' + (i + 1) }))
  return json(fans)
}

export default onRequestGet
