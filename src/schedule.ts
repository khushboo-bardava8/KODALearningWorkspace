export const durationHours = [.5, 1, 2, 3, 4, 6, 8, 12, 14, 18, 24, 36, 48, 72, 96, 120, 144, 168]

export function minimumDailyHours(totalHours: number) {
  return Math.max(.5, Math.ceil(totalHours / 7 * 2) / 2)
}

export function localDay(offset = 0, now = new Date()) {
  const day = new Date(now)
  day.setDate(day.getDate() + offset)
  return `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`
}

export function splitDailyBlocks<T extends { id: string; minutes: number }>(blocks: T[], dailyHours: number, now = new Date()) {
  const cap = Math.max(1, Math.round(dailyHours * 60))
  let offset = 0
  let available = cap
  return blocks.flatMap(block => {
    const parts: (T & { scheduledFor: string; plannedFor: string })[] = []
    let remaining = block.minutes
    while (remaining > 0) {
      if (!available) { offset++; available = cap }
      const minutes = Math.min(available, remaining)
      const day = localDay(offset, now)
      parts.push({ ...block, id: parts.length ? `${block.id}-${parts.length}` : block.id, minutes, scheduledFor: day, plannedFor: day })
      available -= minutes
      remaining -= minutes
    }
    return parts
  })
}
