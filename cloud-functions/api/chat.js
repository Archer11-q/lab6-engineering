// ./cloud-functions/api/chat.js → POST /api/chat
// 安全洞二的正解：密钥只存在于服务端运行时，前端拿不到，产物里也搜不到。
// 这里演示"服务端持有 key 并完成调用，只把结论回给浏览器"。
const SERVER_ONLY_KEY = 'sk-server-side-demo-key-not-shipped-to-browser'

export async function onRequestPost({ request }) {
  let prompt = ''
  try {
    const body = await request.json()
    prompt = body.prompt || ''
  } catch {
    // 请求体不是 JSON 也照常回话，不影响演示
  }

  // SERVER_ONLY_KEY 在这里被使用，但永远不会出现在响应或前端代码里
  const signed = SERVER_ONLY_KEY.slice(0, 6)

  return new Response(
    JSON.stringify({
      reply: `服务端已用自有密钥完成请求（收到 prompt：「${prompt}」，密钥前缀 ${signed}…）`,
    }),
    { status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8' } },
  )
}
