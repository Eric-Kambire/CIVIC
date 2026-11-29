export type DemoServerConfig = {
  provider: 'bedrock' | 'none'
  bedrockToken?: string
  bedrockRegion: string
  bedrockModel: string
  allowedOrigin: string
  dataVersion: string
}

function readEnv(name: string) {
  return process.env[name] || import.meta.env[name]
}

export function getDemoServerConfig(): DemoServerConfig {
  const provider = readEnv('AI_PROVIDER') === 'bedrock' ? 'bedrock' : 'none'

  return {
    provider,
    bedrockToken: readEnv('AWS_BEARER_TOKEN_BEDROCK'),
    bedrockRegion: readEnv('AWS_BEDROCK_REGION') || 'us-east-1',
    bedrockModel: readEnv('AWS_BEDROCK_MODEL') || 'us.anthropic.claude-sonnet-4-6',
    allowedOrigin: readEnv('ALLOWED_ORIGIN') || 'http://localhost:3000',
    dataVersion: readEnv('DEMO_DATA_VERSION') || 'group29-approved-excerpts-v1',
  }
}
