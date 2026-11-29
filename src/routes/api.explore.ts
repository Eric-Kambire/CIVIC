import { createFileRoute } from '@tanstack/react-router'
import { exploreRequestSchema } from '@/lib/demo-schema'
import { allowRequest, json } from '@/server/demo/http.server'
import { explore } from '@/server/demo/service.server'

export const Route = createFileRoute('/api/explore')({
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

        const parsed = exploreRequestSchema.safeParse(body)
        if (!parsed.success) return json({ error: 'Invalid exploration request.', details: parsed.error.flatten() }, { status: 400 })

        if (parsed.data.from && parsed.data.to && parsed.data.from > parsed.data.to) {
          return json({ error: 'The start date must not be after the end date.' }, { status: 400 })
        }

        return json(await explore(parsed.data))
      },
      OPTIONS: async () => json(null, { status: 204, headers: { 'access-control-allow-methods': 'POST, OPTIONS', 'access-control-allow-headers': 'content-type' } }),
    },
  },
})
