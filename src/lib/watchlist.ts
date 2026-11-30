import type { DemoRole, TopicTracking } from '@/lib/demo-schema'

export const WATCHLIST_STORAGE_KEY = 'civic-topic-watchlist-v2'
export const WATCHLIST_CHANGED_EVENT = 'civic-watchlist-changed'

export type TrackedTopic = {
  id: string
  normalizedTopic: string
  title: string
  query: string
  role: DemoRole
  selectedJurisdictions: string[]
  legislativeIdentifiers: string[]
  savedAt: string
  lastChecked: string
  previousStatus: string | null
  currentStatus: string
  dataMode: 'verified'
}

function isTrackedTopic(value: unknown): value is TrackedTopic {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<TrackedTopic>
  return typeof item.id === 'string'
    && typeof item.normalizedTopic === 'string'
    && typeof item.title === 'string'
    && typeof item.query === 'string'
    && (item.role === 'citizen' || item.role === 'government' || item.role === 'industry')
    && Array.isArray(item.selectedJurisdictions)
    && Array.isArray(item.legislativeIdentifiers)
    && typeof item.savedAt === 'string'
    && typeof item.lastChecked === 'string'
    && typeof item.currentStatus === 'string'
}

export function loadWatchlist(): TrackedTopic[] {
  if (typeof window === 'undefined') return []
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(WATCHLIST_STORAGE_KEY) || '[]')
    return Array.isArray(parsed) ? parsed.filter(isTrackedTopic) : []
  } catch {
    return []
  }
}

export function saveWatchlist(items: TrackedTopic[]) {
  localStorage.setItem(WATCHLIST_STORAGE_KEY, JSON.stringify(items))
  window.dispatchEvent(new CustomEvent(WATCHLIST_CHANGED_EVENT))
}

export function trackedTopicId(topic: TopicTracking, role: DemoRole) {
  return `${topic.normalized_topic}:${role}`
}

export function createTrackedTopic(topic: TopicTracking, query: string, role: DemoRole): TrackedTopic {
  const now = new Date().toISOString()
  return {
    id: trackedTopicId(topic, role),
    normalizedTopic: topic.normalized_topic,
    title: topic.title,
    query: query.trim(),
    role,
    selectedJurisdictions: topic.selected_jurisdictions,
    legislativeIdentifiers: topic.legislative_identifiers,
    savedAt: now,
    lastChecked: topic.last_verified,
    previousStatus: null,
    currentStatus: topic.status,
    dataMode: 'verified',
  }
}
