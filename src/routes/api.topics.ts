import { createFileRoute } from '@tanstack/react-router'
import { demoTopics } from '@/server/demo/evidence.server'
import { json } from '@/server/demo/http.server'

export const Route = createFileRoute('/api/topics')({
  server: {
    handlers: {
      GET: async () => json({ topics: demoTopics }),
    },
  },
})
