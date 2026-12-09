// 部署用：一个进程同时给静态页面与 mock 接口，端口取 PORT（云托管注入）
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize, resolve } from 'node:path'
import { handleApi } from './api.mjs'

const PORT = Number(process.env.PORT || 3000)
const DIST = resolve(process.cwd(), 'dist')

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
}

// 目录穿越防线：拼出来的绝对路径必须还在预期目录内
function within(baseDir, target) {
  const rel = normalize(target).replace(/^([/\\])+/, '')
  const full = resolve(baseDir, rel)
  return full.startsWith(baseDir) ? full : null
}

async function send(res, file, status = 200) {
  try {
    const buf = await readFile(file)
    res.statusCode = status
    res.setHeader('Content-Type', TYPES[extname(file)] || 'application/octet-stream')
    res.end(buf)
    return true
  } catch {
    return false
  }
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost')

  if (await handleApi(req, res, pathname)) return

  // dist 里的实体文件优先：index/slow/fast 三个入口与 assets、图片都走这里
  const hit = within(DIST, pathname)
  if (hit && (await send(res, hit))) return
  if (hit && (await send(res, join(hit, 'index.html')))) return

  // SPA history 回退：找不到的路径交回 index.html，由前端路由处理
  await send(res, join(DIST, 'index.html'))
}).listen(PORT, () => {
  console.log(`lab6 已启动：http://localhost:${PORT}`)
})
