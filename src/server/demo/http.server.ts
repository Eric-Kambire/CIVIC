import { getDemoServerConfig } from './config.server'

export function json(data: unknown, init: ResponseInit = {}) {
  const config = getDemoServerConfig()
  const headers = new Headers(init.headers)
  headers.set('content-type', 'application/json; charset=utf-8')
  headers.set('cache-control', 'no-store')
  headers.set('access-control-allow-origin', config.allowedOrigin)
  headers.set('vary', 'origin')
  return new Response(JSON.stringify(data), { ...init, headers })
}

const rateLimits = new Map<string, { count: number; resetAt: number }>()

export function allowRequest(request: Request, limit = 20, windowMs = 60_000) {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const key = forwarded || 'local'
  const now = Date.now()
  const current = rateLimits.get(key)
  if (!current || current.resetAt <= now) {
    rateLimits.set(key, { count: 1, resetAt: now + windowMs })
    return true
  }
  if (current.count >= limit) return false
  current.count += 1
  return true
}
