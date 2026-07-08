import type { LeadSource, RawLead } from "@/lib/types"

export interface ScrapeParams {
  /** e.g. "Manchester, UK" or "Austin, US" */
  location: string
  /** e.g. "Performance Coach" */
  keyword: string
  /** Max results to return */
  limit?: number
}

/**
 * Adapter interface for scraping engines. Each engine (Google Maps, LinkedIn,
 * Instagram) implements this. Swap the mock implementation for a live one
 * (SerpApi, Proxycurl, Apify) without touching the pipeline or UI.
 */
export interface ScraperEngine {
  source: LeadSource
  scrape(params: ScrapeParams): Promise<RawLead[]>
}
