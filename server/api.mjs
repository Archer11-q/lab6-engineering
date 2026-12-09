// 零依赖 mock 接口的实现，开发时由 server.mjs 单独起（8787），
// 部署时由 prod-server.mjs 与静态文件共用一份，保证线上也能演示 401。
const TOKEN = 'demo-token-abc'

const fans = Array.from({ length: 5000 }, (_, i) => ({ id: i + 1, name: '粉丝' + (i + 1) }))

function ok(res, data, code = 200) {
  res.statusCode = code
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(data))
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = ''
    req.on('data', (c) => { raw += c })
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}) } catch { resolve({}) }
    })
  })
}

export const DEMO_TOKEN = TOKEN

/** 命中 /api/* 就应答并返回 true，否则返回 false 交给静态文件层 */
export async function handleApi(req, res, pathname) {
  if (!pathname.startsWith('/api/')) return false

  const auth = req.headers.authorization || ''

  if (pathname === '/api/login') {
    ok(res, { token: TOKEN })
    return true
  }

  // 密钥不出服务端：这里模拟"服务端持有 key"，只回结论
  if (pathname === '/api/chat') {
    const body = await readBody(req)
    ok(res, { reply: `服务端已用自有密钥完成请求（收到 prompt：「${body.prompt || ''}」）` })
    return true
  }

  if (auth !== `Bearer ${TOKEN}`) {
    // 特意把收到的值回显，便于在 Network 的 Response 里对照出 "Bearer null"
    ok(res, { message: '未授权：收到的 Authorization 是「' + auth + '」' }, 401)
    return true
  }

  if (pathname === '/api/user/42') {
    ok(res, { id: 42, name: '李雷', fans: 5000, canEdit: true })
    return true
  }
  if (pathname === '/api/user/42/fans') {
    ok(res, fans)
    return true
  }

  ok(res, { message: 'not found' }, 404)
  return true
}
