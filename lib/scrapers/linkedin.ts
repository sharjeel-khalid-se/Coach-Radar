import type { RawLead } from "@/lib/types"
import { generateMockBatch } from "./mock-data"
import type { ScrapeParams, ScraperEngine } from "./types"

/**
 * LinkedIn engine — for executive & business coaches.
 *
 * MOCK MODE: returns generated data. To go live, swap the scrape()
 * implementation for Proxycurl's Person Search API using
 * process.env.PROXYCURL_API_KEY. The return shape stays the same.
 */
export const linkedInEngine: ScraperEngine = {
  source: "LinkedIn",
  async scrape({ location, keyword, limit = 25 }: ScrapeParams): Promise<RawLead[]> {
    // LIVE IMPLEMENTATION (when PROXYCURL_API_KEY is available):
    // const res = await fetch("https://nubela.co/proxycurl/api/v2/search/person", {
    //   headers: { Authorization: `Bearer ${process.env.PROXYCURL_API_KEY}` },
    //   ...query params for keyword + geo codes
    // })
    // ...map results to RawLead[]
    return generateMockBatch({ source: "LinkedIn", location, keyword, count: limit })
  },
}
