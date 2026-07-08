export const LEAD_CATEGORIES = ["NO_WEBSITE", "LINK_IN_BIO", "SOCIAL_ONLY"] as const
export type LeadCategory = (typeof LEAD_CATEGORIES)[number]

export const LEAD_STATUSES = ["NEW", "CONTACTED", "REJECTED"] as const
export type LeadStatus = (typeof LEAD_STATUSES)[number]

export const LEAD_SOURCES = ["Google Maps", "LinkedIn", "Instagram"] as const
export type LeadSource = (typeof LEAD_SOURCES)[number]

export const COACH_TYPES = ["Executive", "Fitness", "Business", "Performance", "Life", "Career"] as const
export type CoachType = (typeof COACH_TYPES)[number]

export interface SocialLinks {
  linkedin?: string
  instagram?: string
  facebook?: string
}

export interface ContactInfo {
  email?: string
  phone?: string
}

/** Raw result returned by a scraping engine, before validation/enrichment. */
export interface RawLead {
  name: string
  type: string
  source: LeadSource
  country: string
  city?: string
  rawUrl?: string | null
  socialLinks?: SocialLinks
  contactInfo?: ContactInfo
  rating?: number
  bio?: string
}

/** Result of running the filter pipeline on a batch of raw leads. */
export interface PipelineResult {
  inserted: number
  discarded: number
  breakdown: Record<LeadCategory, number>
}
