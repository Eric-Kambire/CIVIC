import { createFileRoute } from '@tanstack/react-router'
import { getEvidenceById } from '@/server/demo/evidence.server'
import { json } from '@/server/demo/http.server'

export const Route = createFileRoute('/api/evidence/$evidenceId')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const evidence = getEvidenceById(params.evidenceId)
        if (!evidence) return json({ error: 'Evidence record not found.' }, { status: 404 })
        return json({ evidence })
      },
    },
  },
})
