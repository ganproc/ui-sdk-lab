import { useEffect, useState } from "react"

export type Link = {
  id: string
  url: string
  title: string
  tags: string[]
  added: number
}

const KEY = "ui-sdk-lab:shelf:v1"

const seed: Link[] = [
  { id: "l1", url: "https://ui-sdk.dev", title: "UI SDK", tags: ["ui", "docs"], added: 1 },
  { id: "l2", url: "https://github.com/vercel-labs/ui", title: "vercel-labs/ui", tags: ["ui", "code"], added: 2 },
  { id: "l3", url: "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA", title: "ARIA on MDN", tags: ["a11y", "docs"], added: 3 },
]

export function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}

export function titleOf(url: string) {
  try {
    const { hostname, pathname } = new URL(url)
    const path = pathname.replace(/\/$/, "")
    return hostname.replace(/^www\./, "") + path
  } catch {
    return url
  }
}

export function normalizeUrl(input: string): string | null {
  const text = input.trim()
  if (!text || /\s/.test(text)) return null
  const withScheme = /^https?:\/\//i.test(text) ? text : `https://${text}`
  try {
    const url = new URL(withScheme)
    return url.hostname.includes(".") ? url.toString() : null
  } catch {
    return null
  }
}

function load(): Link[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) as Link[]
  } catch {
    // fall through to the seed
  }
  return seed
}

export function useShelf() {
  const [links, setLinks] = useState<Link[]>(load)
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(links))
  }, [links])
  return [links, setLinks] as const
}
