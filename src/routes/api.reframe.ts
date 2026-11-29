import { createFileRoute } from '@tanstack/react-router'
import { reframeRequestSchema } from '@/lib/demo-schema'
import { allowRequest, json } from '@/server/demo/http.server'
import { reframe } from '@/server/demo/service.server'

export const Route = createFileRoute('/api/reframe')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!allowRequest(request)) return json({ error: 'Rate limit exceeded. Try again shortly.' }, { status: 429 })
        let body: unknown
        try {
          body = await request.json()
        } catch {
          return json({ error: 'Request body must be valid JSON.' }, { status: 400 })
        }
        const parsed = reframeRequestSchema.safeParse(body)
        if (!parsed.success) return json({ error: 'Invalid perspective request.' }, { status: 400 })
        const result = await reframe(parsed.data.request_id, parsed.data.role)
        if (!result) return json({ error: 'Evidence session not found. Run the query again.' }, { status: 404 })
        return json(result)
      },
      OPTIONS: async () => json(null, { status: 204, headers: { 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type' } }),
    },
  },
})
