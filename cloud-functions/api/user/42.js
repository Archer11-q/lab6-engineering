// ./cloud-functions/api/user/42.js → GET /api/user/42
// 鉴权三层里的最后一层：接口管"拿不拿得到"。
// 故意把收到的 Authorization 原样回显，便于在 Network 的 Response 里对照出 "Bearer null"。
const TOKEN = 'demo-token-abc'

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}

export function onRequestGet({ request }) {
  const auth = request.headers.get('authorization') || ''

  if (auth !== `Bearer ${TOKEN}`) {
    return json({ message: '未授权：收到的 Authorization 是「' + auth + '」' }, 401)
  }

  return json({ id: 42, name: '李雷', fans: 5000, canEdit: true })
}

export default onRequestGet
