/** Shared date/time formatting helpers for reservation display. */

const DATE_TIME = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const DATE_ONLY = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })

/** "15 Feb 2026, 14:00" */
export function formatDateTime(value: string): string {
  return DATE_TIME.format(new Date(value))
}

/** "15 Feb 2026" */
export function formatDate(value: string): string {
  return DATE_ONLY.format(new Date(value))
}

/** Whole nights between two ISO dates (minimum 0). */
export function nights(startIso: string, endIso: string): number {
  const ms = new Date(endIso).getTime() - new Date(startIso).getTime()
  return Math.max(0, Math.round(ms / 86_400_000))
}

/**
 * Coarse relative label for an upcoming/past date, e.g. "in 3 days",
 * "tomorrow", "today", "2 days ago".
 */
export function relativeToNow(value: string, now: Date = new Date()): string {
  const diffMs = new Date(value).getTime() - now.getTime()
  const diffDays = Math.round(diffMs / 86_400_000)

  if (diffDays === 0) return 'today'
  if (diffDays === 1) return 'tomorrow'
  if (diffDays === -1) return 'yesterday'
  if (diffDays > 1) return `in ${diffDays} days`
  return `${Math.abs(diffDays)} days ago`
}
