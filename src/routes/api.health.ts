import { createFileRoute } from '@tanstack/react-router'
import { getDemoServerConfig } from '@/server/demo/config.server'
import { getEvidenceStoreSize } from '@/server/demo/evidence.server'
import { json } from '@/server/demo/http.server'

export const Route = createFileRoute('/api/health')({
  server: {
    handlers: {
      GET: async () => {
        const config = getDemoServerConfig()
        return json({
          status: 'ready',
          data_version: config.dataVersion,
          evidence_records: getEvidenceStoreSize(),
          available_sources: ['French National Assembly', 'UK House of Commons', 'US Congress'],
          provider: {
            name: config.provider,
            configured: config.provider === 'bedrock' && Boolean(config.bedrockToken),
          },
          limitations: [
            'The loaded evidence is a small approved diagnostic excerpt pack.',
            'Population attention and energy-affordability records are not yet loaded.',
          ],
        })
      },
    },
  },
})
