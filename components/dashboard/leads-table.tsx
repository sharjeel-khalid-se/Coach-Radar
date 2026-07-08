"use client"

import { ExternalLinkIcon, SearchIcon, Trash2Icon } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { clearRejectedLeads, deleteLeads } from "@/app/actions/leads"
import { CategoryBadge, StatusBadge } from "@/components/dashboard/badges"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { Lead } from "@/lib/db/schema"
import {
  LEAD_CATEGORIES,
  LEAD_SOURCES,
  LEAD_STATUSES,
  type LeadCategory,
  type LeadSource,
  type LeadStatus,
} from "@/lib/types"

export interface TableFilters {
  status: LeadStatus | "ALL"
  category: LeadCategory | "ALL"
  source: LeadSource | "ALL"
  search: string
}

interface LeadsTableProps {
  leads?: Lead[]
  isLoading: boolean
  filters: TableFilters
  onFiltersChange: (filters: TableFilters) => void
  onSelectLead: (lead: Lead) => void
  onClearRejected: () => void
}

const CATEGORY_LABELS: Record<LeadCategory, string> = {
  NO_WEBSITE: "No Website",
  LINK_IN_BIO: "Link-in-Bio",
  SOCIAL_ONLY: "Social Only",
}

const STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  REJECTED: "Rejected",
}

const STATUS_ITEMS = [
  { label: "All statuses", value: "ALL" },
  ...LEAD_STATUSES.map((s) => ({ label: STATUS_LABELS[s], value: s })),
]

const CATEGORY_ITEMS = [
  { label: "All categories", value: "ALL" },
  ...LEAD_CATEGORIES.map((c) => ({ label: CATEGORY_LABELS[c], value: c })),
]

const SOURCE_ITEMS = [
  { label: "All sources", value: "ALL" },
  ...LEAD_SOURCES.map((s) => ({ label: s, value: s })),
]

export function LeadsTable({ leads, isLoading, filters, onFiltersChange, onSelectLead, onClearRejected }: LeadsTableProps) {
  const [isClearing, setIsClearing] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const rejectedCount = leads?.filter((l) => l.status === "REJECTED").length ?? 0

  async function handleClearRejected() {
    setIsClearing(true)
    try {
      const removed = await clearRejectedLeads()
      toast.success(`Cleared ${removed} rejected lead${removed === 1 ? "" : "s"}`)
      onClearRejected()
    } catch {
      toast.error("Failed to clear rejected leads")
    } finally {
      setIsClearing(false)
    }
  }
  async function handleDeleteSelected() {
    setIsDeleting(true)
    try {
      const removed = await deleteLeads(Array.from(selectedIds))
      toast.success(`Deleted ${removed} lead${removed === 1 ? "" : "s"}`)
      setSelectedIds(new Set())
      onClearRejected() // trigger refresh
    } catch {
      toast.error("Failed to delete leads")
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        <div className="relative flex-1">
          <SearchIcon
            className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={filters.search}
            onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
            placeholder="Search name, city, or type..."
            className="pl-8"
            aria-label="Search leads"
          />
        </div>
        <div className="flex gap-2">
          {selectedIds.size > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleDeleteSelected}
              disabled={isDeleting}
              className="gap-1.5 text-destructive hover:text-destructive"
            >
              <Trash2Icon className="size-3.5" aria-hidden="true" />
              {isDeleting ? "Deleting…" : `Delete ${selectedIds.size}`}
            </Button>
          )}
          {rejectedCount > 0 && selectedIds.size === 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearRejected}
              disabled={isClearing}
              className="gap-1.5 text-destructive hover:text-destructive"
            >
              <Trash2Icon className="size-3.5" aria-hidden="true" />
              {isClearing ? "Clearing…" : `Clear ${rejectedCount} Rejected`}
            </Button>
          )}
          <Select
            items={STATUS_ITEMS}
            value={filters.status}
            onValueChange={(v) => onFiltersChange({ ...filters, status: v as TableFilters["status"] })}
          >
            <SelectTrigger className="w-32" aria-label="Filter by status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {STATUS_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Select
            items={CATEGORY_ITEMS}
            value={filters.category}
            onValueChange={(v) => onFiltersChange({ ...filters, category: v as TableFilters["category"] })}
          >
            <SelectTrigger className="w-36" aria-label="Filter by category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {CATEGORY_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Select
            items={SOURCE_ITEMS}
            value={filters.source}
            onValueChange={(v) => onFiltersChange({ ...filters, source: v as TableFilters["source"] })}
          >
            <SelectTrigger className="w-36" aria-label="Filter by source">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {SOURCE_ITEMS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12 text-center">
                <input
                  type="checkbox"
                  className="size-4 cursor-pointer rounded border-muted-foreground accent-primary"
                  checked={leads && leads.length > 0 && selectedIds.size === leads.length}
                  onChange={(e) => {
                    if (e.target.checked && leads) {
                      setSelectedIds(new Set(leads.map((l) => l.id)))
                    } else {
                      setSelectedIds(new Set())
                    }
                  }}
                  aria-label="Select all"
                />
              </TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">Type</TableHead>
              <TableHead className="hidden lg:table-cell">Location</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="hidden md:table-cell">Source</TableHead>
              <TableHead className="hidden lg:table-cell">Listed URL</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && !leads ? (
              Array.from({ length: 6 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={8}>
                    <Skeleton className="h-6 w-full" />
                  </TableCell>
                </TableRow>
              ))
            ) : !leads || leads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="p-0">
                  <Empty>
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <SearchIcon aria-hidden="true" />
                      </EmptyMedia>
                      <EmptyTitle>No leads found</EmptyTitle>
                      <EmptyDescription>
                        Run a scrape above or adjust your filters to see leads here.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                </TableCell>
              </TableRow>
            ) : (
              leads.map((lead) => (
                <TableRow
                  key={lead.id}
                  className="cursor-pointer"
                  onClick={() => onSelectLead(lead)}
                >
                  <TableCell className="text-center" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      className="size-4 cursor-pointer rounded border-muted-foreground accent-primary"
                      checked={selectedIds.has(lead.id)}
                      onChange={(e) => {
                        const next = new Set(selectedIds)
                        if (e.target.checked) next.add(lead.id)
                        else next.delete(lead.id)
                        setSelectedIds(next)
                      }}
                      aria-label={`Select ${lead.name}`}
                    />
                  </TableCell>
                  <TableCell className="max-w-44 truncate font-medium">{lead.name}</TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">{lead.type}</TableCell>
                  <TableCell className="hidden text-muted-foreground lg:table-cell">
                    {lead.city ? `${lead.city}, ${lead.country}` : lead.country}
                  </TableCell>
                  <TableCell>
                    <CategoryBadge category={lead.leadCategory as LeadCategory} />
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">{lead.source}</TableCell>
                  <TableCell className="hidden max-w-48 lg:table-cell">
                    {lead.rawUrl ? (
                      <a
                        href={lead.rawUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="flex items-center gap-1 truncate font-mono text-xs text-muted-foreground hover:text-foreground"
                      >
                        <span className="truncate">{lead.rawUrl.replace(/^https?:\/\/(www\.)?/, "")}</span>
                        <ExternalLinkIcon className="size-3 shrink-0" aria-hidden="true" />
                      </a>
                    ) : (
                      <span className="font-mono text-xs text-muted-foreground/50">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={lead.status as LeadStatus} />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
