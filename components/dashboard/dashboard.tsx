"use client"

import { RadarIcon } from "lucide-react"
import { useState } from "react"
import useSWR from "swr"
import { getLeads, getLeadStats } from "@/app/actions/leads"
import { LeadDetailSheet } from "@/components/dashboard/lead-detail-sheet"
import { LeadsTable, type TableFilters } from "@/components/dashboard/leads-table"
import { ScrapePanel } from "@/components/dashboard/scrape-panel"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import type { Lead } from "@/lib/db/schema"

const DEFAULT_FILTERS: TableFilters = {
  status: "ALL",
  category: "ALL",
  source: "ALL",
  search: "",
}

export function Dashboard() {
  const [filters, setFilters] = useState<TableFilters>(DEFAULT_FILTERS)
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)

  const {
    data: leads,
    isLoading: leadsLoading,
    mutate: mutateLeads,
  } = useSWR(["leads", filters], () => getLeads(filters), { keepPreviousData: true })

  const {
    data: stats,
    isLoading: statsLoading,
    mutate: mutateStats,
  } = useSWR("lead-stats", () => getLeadStats())

  function refresh() {
    mutateLeads()
    mutateStats()
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
            <RadarIcon className="size-5 text-primary" aria-hidden="true" />
          </div>
          <div className="flex flex-col">
            <h1 className="text-lg font-semibold tracking-tight">CoachRadar</h1>
            <p className="text-xs text-muted-foreground">
              Find coaches with weak web presence. Pitch them a site.
            </p>
          </div>
        </div>
        <ThemeToggle />
      </header>

      <ScrapePanel onComplete={refresh} />

      <StatsCards stats={stats} isLoading={statsLoading} />

      <LeadsTable
        leads={leads}
        isLoading={leadsLoading}
        filters={filters}
        onFiltersChange={setFilters}
        onSelectLead={setSelectedLead}
        onClearRejected={refresh}
      />

      <LeadDetailSheet lead={selectedLead} onClose={() => setSelectedLead(null)} onChanged={refresh} />
    </div>
  )
}
