import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { LeadCategory, LeadStatus } from "@/lib/types"

const CATEGORY_CONFIG: Record<LeadCategory, { label: string; className: string }> = {
  NO_WEBSITE: {
    label: "No Website",
    className: "border-chart-1/40 bg-chart-1/10 text-chart-1",
  },
  LINK_IN_BIO: {
    label: "Link-in-Bio",
    className: "border-chart-2/40 bg-chart-2/10 text-chart-2",
  },
  SOCIAL_ONLY: {
    label: "Social Only",
    className: "border-chart-3/40 bg-chart-3/10 text-chart-3",
  },
}

export function CategoryBadge({ category, className }: { category: LeadCategory; className?: string }) {
  const config = CATEGORY_CONFIG[category] ?? CATEGORY_CONFIG.NO_WEBSITE
  return (
    <Badge variant="outline" className={cn("font-mono text-xs", config.className, className)}>
      {config.label}
    </Badge>
  )
}

const STATUS_CONFIG: Record<LeadStatus, { label: string; className: string }> = {
  NEW: { label: "New", className: "border-primary/40 bg-primary/10 text-primary" },
  CONTACTED: { label: "Contacted", className: "border-chart-3/40 bg-chart-3/10 text-chart-3" },
  REJECTED: { label: "Rejected", className: "border-muted-foreground/30 bg-muted text-muted-foreground" },
}

export function StatusBadge({ status, className }: { status: LeadStatus; className?: string }) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.NEW
  return (
    <Badge variant="outline" className={cn("font-mono text-xs", config.className, className)}>
      {config.label}
    </Badge>
  )
}
