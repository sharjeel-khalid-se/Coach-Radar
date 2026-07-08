import type { RawLead } from "@/lib/types"
import { generateMockBatch } from "./mock-data"
import type { ScrapeParams, ScraperEngine } from "./types"

function normalizeUrl(url: string | null | undefined): string | null {
  if (!url) return null
  if (!url.startsWith("http://") && !url.startsWith("https://")) {
    return `https://${url}`
  }
  return url
}

/**
 * Google Maps engine — for local & fitness coaches.
 *
 * MOCK MODE: returns generated data. To go live, swap the scrape()
 * implementation for a SerpApi (engine=google_maps) or Outscraper call
 * using process.env.SERPAPI_API_KEY. The return shape stays the same.
 */
export const googleMapsEngine: ScraperEngine = {
  source: "Google Maps",
  async scrape({ location, keyword, limit = 25 }: ScrapeParams): Promise<RawLead[]> {
    if (!process.env.SERPAPI_API_KEY) {
      console.warn("No SERPAPI_API_KEY found, falling back to mock data.")
      return generateMockBatch({ source: "Google Maps", location, keyword, count: limit })
    }

    try {
      const q = encodeURIComponent(`${keyword} in ${location}`)
      const res = await fetch(
        `https://serpapi.com/search.json?engine=google_maps&q=${q}&api_key=${process.env.SERPAPI_API_KEY}`
      )

      if (!res.ok) {
        throw new Error(`SerpApi error: ${res.status} ${res.statusText}`)
      }

      const data = await res.json()
      
      if (!data.local_results) {
        return []
      }

      return data.local_results.slice(0, limit).map((result: any) => {
        // Parse city/country from address if possible, or fallback to search location
        const parts = location.split(",").map(s => s.trim())
        const country = parts.length > 1 ? parts[parts.length - 1] : location
        const city = parts.length > 1 ? parts[0] : undefined

        return {
          name: result.title || "Unknown Business",
          type: keyword,
          source: "Google Maps",
          country,
          city,
          rawUrl: normalizeUrl(result.website),
          contactInfo: {
            phone: result.phone || undefined,
          },
          rating: result.rating ? parseFloat(result.rating) : undefined,
          bio: result.description || result.type || undefined,
        }
      })
    } catch (error) {
      console.error("Error scraping Google Maps:", error)
      return []
    }
  },
}
