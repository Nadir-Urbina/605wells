// Past event videos are stored as whatever staff pasted from Vimeo: a video
// page link, a live event link, or the full embed code. This turns any of
// those into the URL for an <iframe src>, or null if it can't be read.
export function videoPlayerUrl(input: string | undefined): string | null {
  if (!input?.trim()) return null

  const trimmed = input.trim()
  const iframeSrc = trimmed.match(/<iframe[^>]+src=["']([^"']+)["']/i)?.[1]
  const raw = (iframeSrc ?? trimmed).replace(/&amp;/g, '&')

  let url: URL
  try {
    url = new URL(raw)
  } catch {
    return null
  }

  if (url.protocol !== 'https:') return null
  if (url.hostname === 'player.vimeo.com') return url.toString()
  // Embed code from another platform: trust the src it was given
  if (!url.hostname.endsWith('vimeo.com')) return iframeSrc ? url.toString() : null

  const parts = url.pathname.split('/').filter(Boolean)

  // Live event pages (vimeo.com/event/123) embed at /event/123/embed
  if (parts[0] === 'event' && parts[1]) return `https://vimeo.com/event/${parts[1]}/embed`

  // vimeo.com/123, vimeo.com/123/abc (unlisted), vimeo.com/manage/videos/123/abc
  const idIndex = parts.findIndex((part) => /^\d+$/.test(part))
  if (idIndex === -1) return null

  const id = parts[idIndex]
  const next = parts[idIndex + 1]
  const hash = next && /^[0-9a-f]+$/i.test(next) ? next : url.searchParams.get('h')

  return `https://player.vimeo.com/video/${id}${hash ? `?h=${hash}` : ''}`
}
