// Only these two public, published files can ever be requested upstream.
const source = "https://raw.githubusercontent.com/aemelon/original_world/main/site/"
const origin = "https://aemelon.github.io"
const ttl = 60
let cache: { body: string; expires: number } | undefined
let pending: Promise<string> | undefined

async function load(file: "world.json" | "people.json"): Promise<unknown> {
  const response = await fetch(source + file, {
    redirect: "error",
    signal: AbortSignal.timeout(4500),
  })
  if (!response.ok) {
    await response.body?.cancel()
    throw new Error("Source unavailable")
  }
  return response.json()
}

async function refresh(): Promise<string> {
  const [world, people] = await Promise.all([load("world.json"), load("people.json")])
  if (!world || typeof world !== "object" || Array.isArray(world) || !Array.isArray(people)) {
    throw new Error("Invalid atlas")
  }
  const body = JSON.stringify({ world, people })
  cache = { body, expires: Date.now() + ttl * 1000 }
  return body
}

Deno.serve(async (request) => {
  const caller = request.headers.get("origin")
  const headers = new Headers({
    "Vary": "Origin",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  })
  if (caller && caller !== origin && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(caller)) {
    return new Response(null, { status: 403, headers })
  }
  headers.set("Access-Control-Allow-Origin", caller || origin)
  const methods = "GET, HEAD, OPTIONS"
  if (request.method === "OPTIONS") {
    headers.set("Access-Control-Allow-Methods", methods)
    headers.set("Access-Control-Allow-Headers", "Accept, Content-Type, Cache-Control")
    headers.set("Access-Control-Max-Age", "600")
    return new Response(null, { status: 204, headers })
  }
  if (request.method !== "GET" && request.method !== "HEAD") {
    headers.set("Allow", methods)
    return new Response(null, { status: 405, headers })
  }

  // Concurrent readers share one fetch. Failed loads are never cached.
  try {
    const body = cache && cache.expires > Date.now()
      ? cache.body
      : await (pending ??= refresh().finally(() => { pending = undefined }))
    headers.set("Content-Type", "application/json; charset=utf-8")
    headers.set("Cache-Control", `public, max-age=${ttl}, stale-while-revalidate=30`)
    return new Response(request.method === "HEAD" ? null : body, { headers })
  } catch {
    return new Response(null, { status: 502, headers })
  }
})
