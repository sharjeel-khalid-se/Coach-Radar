"use server"

import { and, count, desc, eq, ilike, or, inArray, sql } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { leads, type Lead, type NewLead } from "@/lib/db/schema"
import { generatePitch } from "@/lib/pitch"
import { getEngine } from "@/lib/scrapers"
import type { LeadCategory, LeadSource, LeadStatus, PipelineResult } from "@/lib/types"
import { validateLead } from "@/lib/validate-lead"

/**
 * The full pipeline: scrape -> validate ("weak link") -> enrich (pitch) -> store.
 */
export async function runScrape(input: {
  source: LeadSource
  location: string
  keyword: string
  limit?: number
}): Promise<PipelineResult> {
  const { source, location, keyword, limit = 25 } = input

  if (!location.trim() || !keyword.trim()) {
    throw new Error("Location and keyword are required")
  }

  const engine = getEngine(source)
  const rawLeads = await engine.scrape({ location, keyword, limit })

  const breakdown: Record<LeadCategory, number> = {
    NO_WEBSITE: 0,
    LINK_IN_BIO: 0,
    SOCIAL_ONLY: 0,
  }
  let discarded = 0
  const toInsert: NewLead[] = []

  // Validate concurrently — Rule 4 involves network liveness checks
  const validations = await Promise.all(rawLeads.map((raw) => validateLead(raw.rawUrl)))

  for (let i = 0; i < rawLeads.length; i++) {
    const raw = rawLeads[i]
    const result = validations[i]

    if (!result.keep) {
      discarded++
      continue
    }

    breakdown[result.category]++
    toInsert.push({
      name: raw.name,
      type: raw.type,
      source: raw.source,
      country: raw.country,
      city: raw.city,
      rawUrl: raw.rawUrl ?? null,
      leadCategory: result.category,
      socialLinks: raw.socialLinks ?? {},
      contactInfo: raw.contactInfo ?? {},
      customPitchAngle: generatePitch({
        name: raw.name,
        type: raw.type,
        city: raw.city,
        category: result.category,
      }),
      rating: raw.rating != null ? String(raw.rating) : null,
      bio: raw.bio ?? null,
      status: "NEW",
    })
  }

  if (toInsert.length > 0) {
    await db.insert(leads).values(toInsert)
  }

  revalidatePath("/")
  return { inserted: toInsert.length, discarded, breakdown }
}

export interface LeadFilters {
  status?: LeadStatus | "ALL"
  category?: LeadCategory | "ALL"
  source?: LeadSource | "ALL"
  search?: string
}

export async function getLeads(filters: LeadFilters = {}): Promise<Lead[]> {
  const conditions = []
  if (filters.status && filters.status !== "ALL") conditions.push(eq(leads.status, filters.status))
  if (filters.category && filters.category !== "ALL") conditions.push(eq(leads.leadCategory, filters.category))
  if (filters.source && filters.source !== "ALL") conditions.push(eq(leads.source, filters.source))
  if (filters.search?.trim()) {
    const term = `%${filters.search.trim()}%`
    conditions.push(or(ilike(leads.name, term), ilike(leads.city, term), ilike(leads.type, term)))
  }

  return db
    .select()
    .from(leads)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(leads.createdAt))
    .limit(500)
}

export interface LeadStats {
  total: number
  newCount: number
  contacted: number
  rejected: number
  byCategory: Record<LeadCategory, number>
}

export async function getLeadStats(): Promise<LeadStats> {
  const rows = await db
    .select({
      status: leads.status,
      category: leads.leadCategory,
      count: count(),
    })
    .from(leads)
    .groupBy(leads.status, leads.leadCategory)

  const stats: LeadStats = {
    total: 0,
    newCount: 0,
    contacted: 0,
    rejected: 0,
    byCategory: { NO_WEBSITE: 0, LINK_IN_BIO: 0, SOCIAL_ONLY: 0 },
  }

  for (const row of rows) {
    stats.total += row.count
    if (row.status === "NEW") stats.newCount += row.count
    if (row.status === "CONTACTED") stats.contacted += row.count
    if (row.status === "REJECTED") stats.rejected += row.count
    const cat = row.category as LeadCategory
    if (cat in stats.byCategory) stats.byCategory[cat] += row.count
  }

  return stats
}

export async function updateLeadStatus(id: string, status: LeadStatus): Promise<void> {
  await db.update(leads).set({ status }).where(eq(leads.id, id))
  revalidatePath("/")
}

export async function deleteLead(id: string): Promise<void> {
  await db.delete(leads).where(eq(leads.id, id))
  revalidatePath("/")
}

export async function deleteLeads(ids: string[]): Promise<number> {
  if (ids.length === 0) return 0
  const result = await db.delete(leads).where(inArray(leads.id, ids)).returning({ id: leads.id })
  revalidatePath("/")
  return result.length
}

export async function clearRejectedLeads(): Promise<number> {
  const result = await db.delete(leads).where(eq(leads.status, "REJECTED")).returning({ id: leads.id })
  revalidatePath("/")
  return result.length
}
