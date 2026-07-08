import type { RawLead } from "@/lib/types"
import { generateMockBatch } from "./mock-data"
import type { ScrapeParams, ScraperEngine } from "./types"
import { ApifyClient } from "apify-client"

/**
 * Instagram engine — for fitness & life coaches with social-first presence.
 *
 * MOCK MODE: returns generated data. To go live, swap the scrape()
 * implementation for Apify's Instagram Scraper actor using
 * process.env.APIFY_API_TOKEN. The return shape stays the same.
 */
export const instagramEngine: ScraperEngine = {
  source: "Instagram",
  async scrape({ location, keyword, limit = 25 }: ScrapeParams): Promise<RawLead[]> {
    if (!process.env.APIFY_API_TOKEN) {
      console.warn("No APIFY_API_TOKEN found, falling back to mock data.")
      return generateMockBatch({ source: "Instagram", location, keyword, count: limit })
    }

    try {
      const client = new ApifyClient({ token: process.env.APIFY_API_TOKEN })
      
      // Combine keyword and location for a hashtag search, e.g., #performancecoachmanchester
      const searchQuery = `${keyword}${location}`.replace(/[^a-zA-Z0-9]/g, "")

      const input = {
        search: searchQuery,
        searchType: "hashtag",
        resultsLimit: limit,
      }

      const run = await client.actor("apify/instagram-scraper").call(input)
      const { items } = await client.dataset(run.defaultDatasetId).listItems()

      if (!items || items.length === 0) {
        return []
      }

      return items.map((item: any) => {
        return {
          name: item.fullName || item.username || "Unknown",
          type: keyword,
          source: "Instagram",
          country: location, // Fallback since IG doesn't always return structured location
          rawUrl: item.url || (item.username ? `https://instagram.com/${item.username}` : null),
          socialLinks: {
            instagram: item.url || (item.username ? `https://instagram.com/${item.username}` : undefined)
          },
          contactInfo: {
            email: item.publicEmail || undefined,
            phone: item.publicPhoneNumber || undefined,
          },
          bio: item.biography || item.caption || undefined,
        }
      })
    } catch (error) {
      console.error("Error scraping Instagram:", error)
      return []
    }
  },
}
