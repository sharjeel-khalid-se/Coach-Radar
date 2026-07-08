import type { LeadCategory } from "@/lib/types"

const LINK_IN_BIO_DOMAINS = ["linktr.ee", "beacons.ai", "bento.me", "bio.link", "taplink.cc", "campsite.bio"]

const SOCIAL_DOMAINS = [
  "instagram.com",
  "facebook.com",
  "linkedin.com",
  "twitter.com",
  "x.com",
  "tiktok.com",
  "youtube.com",
]

export type ValidationResult = { keep: true; category: LeadCategory } | { keep: false; reason: string }

function extractHostname(url: string): string | null {
  try {
    const withProtocol = /^https?:\/\//i.test(url) ? url : `https://${url}`
    return new URL(withProtocol).hostname.replace(/^www\./i, "").toLowerCase()
  } catch {
    return null
  }
}

/**
 * The "Weak Link" Validator.
 *
 * Rule 1: null/empty URL            -> NO_WEBSITE
 * Rule 2: link-in-bio domain        -> LINK_IN_BIO
 * Rule 3: social media domain       -> SOCIAL_ONLY
 * Rule 4: real custom domain        -> live check; discard if the site is up
 */
export async function validateLead(rawUrl: string | null | undefined): Promise<ValidationResult> {
  // Rule 1: No website listed at all
  const trimmed = rawUrl?.trim()
  if (!trimmed) {
    return { keep: true, category: "NO_WEBSITE" }
  }

  const hostname = extractHostname(trimmed)
  if (!hostname) {
    // Malformed URL is effectively no website
    return { keep: true, category: "NO_WEBSITE" }
  }

  // Rule 2: Link-in-bio services
  if (LINK_IN_BIO_DOMAINS.some((d) => hostname === d || hostname.endsWith(`.${d}`))) {
    return { keep: true, category: "LINK_IN_BIO" }
  }

  // Rule 3: Social media profile as "website"
  if (SOCIAL_DOMAINS.some((d) => hostname === d || hostname.endsWith(`.${d}`))) {
    return { keep: true, category: "SOCIAL_ONLY" }
  }

  // Rule 4: Custom domain -> check if it actually resolves to a live site
  const isLive = await isSiteLive(trimmed)
  if (isLive) {
    return { keep: false, reason: `Live custom site at ${hostname}` }
  }

  // Domain listed but dead/404 -> effectively no working website
  return { keep: true, category: "NO_WEBSITE" }
}

/** Fast liveness check with a short timeout. Errors/404s count as "not live". */
async function isSiteLive(url: string): Promise<boolean> {
  const target = /^https?:\/\//i.test(url) ? url : `https://${url}`
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 8000)
    // Use GET with a browser User-Agent because HEAD is often blocked by WAFs (like Cloudflare)
    const res = await fetch(target, {
      method: "GET",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html",
      },
      redirect: "follow",
      signal: controller.signal,
    })
    clearTimeout(timeout)
    
    // If the server responds with anything other than 404, we assume a site exists there.
    // 403 Forbidden is usually Cloudflare/WAF blocking our bot, meaning a real site is behind it.
    if (res.status === 404) return false
    return true
  } catch {
    // Network errors (ENOTFOUND, timeouts) mean the domain is likely dead or parked
    return false
  }
}
