import type { LeadSource } from "@/lib/types"
import { googleMapsEngine } from "./google-maps"
import { instagramEngine } from "./instagram"
import { linkedInEngine } from "./linkedin"
import type { ScraperEngine } from "./types"

const engines: Record<LeadSource, ScraperEngine> = {
  "Google Maps": googleMapsEngine,
  LinkedIn: linkedInEngine,
  Instagram: instagramEngine,
}

export function getEngine(source: LeadSource): ScraperEngine {
  const engine = engines[source]
  if (!engine) throw new Error(`Unknown scrape source: ${source}`)
  return engine
}

export type { ScrapeParams, ScraperEngine } from "./types"
