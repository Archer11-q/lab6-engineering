// 开发用：node server/server.mjs 只起 mock 接口（8787），页面由 vite 起（5173）并代理 /api
import { createServer } from 'node:http'
import { handleApi } from './api.mjs'

const PORT = 8787

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost')
  const handled = await handleApi(req, res, pathname)
  if (!handled) {
    res.statusCode = 404
    res.end('not an api path')
  }
}).listen(PORT, () => {
  console.log(`mock api 已启动：http://localhost:${PORT}`)
  console.log('可用 token：demo-token-abc')
})
