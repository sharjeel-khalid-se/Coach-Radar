import type { LeadSource, RawLead } from "@/lib/types"

const FIRST_NAMES = [
  "James", "Sarah", "Marcus", "Elena", "David", "Priya", "Tom", "Aisha",
  "Ryan", "Chloe", "Daniel", "Megan", "Omar", "Lucy", "Ben", "Nadia",
  "Chris", "Hannah", "Jake", "Sofia", "Liam", "Grace", "Adam", "Zara",
]

const LAST_NAMES = [
  "Mitchell", "Okafor", "Reeves", "Patel", "Brooks", "Kaur", "Donnelly", "Hassan",
  "Cole", "Whitfield", "Nguyen", "Barrett", "Silva", "Thompson", "Grant", "Ellis",
  "Moreau", "Kennedy", "Vaughn", "Ashford", "Drake", "Monroe", "Sutton", "Hale",
]

// Weighted mix of URL shapes so the validator has realistic work to do.
// null = no website; bio links; social profiles; dead domains; live sites (discarded).
const URL_TEMPLATES: Array<(slug: string) => string | null> = [
  () => null,
  () => null,
  () => null,
  (s) => `https://linktr.ee/${s}`,
  (s) => `https://linktr.ee/${s}coaching`,
  (s) => `https://beacons.ai/${s}`,
  (s) => `https://bento.me/${s}`,
  (s) => `https://bio.link/${s}`,
  (s) => `https://taplink.cc/${s}`,
  (s) => `https://www.instagram.com/${s}.coach`,
  (s) => `https://www.instagram.com/coach.${s}`,
  (s) => `https://www.facebook.com/${s}coaching`,
  (s) => `https://www.linkedin.com/in/${s}`,
  // Dead custom domains (won't resolve -> flagged NO_WEBSITE)
  (s) => `https://${s}-coaching-page.invalid`,
  (s) => `https://${s}performance.example`,
  // Live custom sites (resolve fine -> discarded by Rule 4)
  () => `https://vercel.com`,
  () => `https://nextjs.org`,
]

const BIO_TEMPLATES = [
  (kw: string, city: string) => `Certified ${kw} helping ambitious professionals${city ? ` in ${city}` : ""} unlock their next level. DM to work with me.`,
  (kw: string, city: string) => `${kw} | Speaker | 10+ years transforming lives${city ? ` across ${city}` : ""}. Book a free discovery call.`,
  (kw: string, city: string) => `I help high performers${city ? ` in ${city}` : ""} build sustainable habits. ${kw} & mentor.`,
  (kw: string, _city: string) => `Award-winning ${kw}. 1:1 and group programs. Limited spots each quarter.`,
]

/** Simple deterministic PRNG so the same query yields the same mock batch. */
function seededRandom(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

function hashString(input: string): number {
  let hash = 0
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash) + 1
}

function parseLocation(location: string): { city: string; country: string } {
  const parts = location.split(",").map((p) => p.trim())
  if (parts.length >= 2) return { city: parts[0], country: parts[parts.length - 1] }
  return { city: parts[0] || "Unknown", country: "US" }
}

function keywordToType(keyword: string): string {
  const kw = keyword.toLowerCase()
  if (kw.includes("executive")) return "Executive"
  if (kw.includes("fitness") || kw.includes("personal train")) return "Fitness"
  if (kw.includes("business")) return "Business"
  if (kw.includes("performance")) return "Performance"
  if (kw.includes("career")) return "Career"
  if (kw.includes("life")) return "Life"
  return "Business"
}

export interface MockBatchOptions {
  source: LeadSource
  location: string
  keyword: string
  count: number
}

/**
 * Generates a realistic, deterministic batch of raw leads for a given
 * source + location + keyword. Replace with live API calls later.
 */
export function generateMockBatch({ source, location, keyword, count }: MockBatchOptions): RawLead[] {
  const rand = seededRandom(hashString(`${source}:${location}:${keyword}`))
  const { city, country } = parseLocation(location)
  const type = keywordToType(keyword)
  const leads: RawLead[] = []

  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[Math.floor(rand() * FIRST_NAMES.length)]
    const last = LAST_NAMES[Math.floor(rand() * LAST_NAMES.length)]
    const fullName = `${first} ${last}`
    const slug = `${first}${last}`.toLowerCase()
    const rawUrl = URL_TEMPLATES[Math.floor(rand() * URL_TEMPLATES.length)](slug)

    const isBusiness = source === "Google Maps"
    const name = isBusiness && rand() > 0.5 ? `${last} ${type} Coaching` : fullName

    const hasEmail = rand() > 0.35
    const hasPhone = isBusiness || rand() > 0.6

    leads.push({
      name,
      type,
      source,
      country,
      city,
      rawUrl,
      socialLinks: {
        ...(source === "LinkedIn" || rand() > 0.5
          ? { linkedin: `https://www.linkedin.com/in/${slug}` }
          : {}),
        ...(source === "Instagram" || rand() > 0.4
          ? { instagram: `https://www.instagram.com/${slug}.coach` }
          : {}),
      },
      contactInfo: {
        ...(hasEmail ? { email: `${first.toLowerCase()}@${slug}coaching.com` } : {}),
        ...(hasPhone ? { phone: `+1 ${String(Math.floor(rand() * 900) + 100)}-${String(Math.floor(rand() * 900) + 100)}-${String(Math.floor(rand() * 9000) + 1000)}` } : {}),
      },
      ...(isBusiness ? { rating: Math.round((3.5 + rand() * 1.5) * 10) / 10 } : {}),
      bio: BIO_TEMPLATES[Math.floor(rand() * BIO_TEMPLATES.length)](keyword, city),
    })
  }

  return leads
}
