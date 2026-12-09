// ./cloud-functions/api/login.js → POST/GET /api/login
// Makers 的 Node Cloud Function：文件即路由，导出 onRequest 返回标准 Response
export function onRequest() {
  return new Response(JSON.stringify({ token: 'demo-token-abc' }), {
    status: 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}

export default onRequest
