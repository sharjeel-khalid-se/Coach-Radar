"use client"

import { GlobeIcon, InboxIcon, LinkIcon, SendIcon, UsersIcon, XCircleIcon } from "lucide-react"
import type { LeadStats } from "@/app/actions/leads"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

interface StatsCardsProps {
  stats?: LeadStats
  isLoading: boolean
}

export function StatsCards({ stats, isLoading }: StatsCardsProps) {
  const items = [
    { label: "Total Leads", value: stats?.total, icon: UsersIcon },
    { label: "New / Uncontacted", value: stats?.newCount, icon: InboxIcon },
    { label: "Contacted", value: stats?.contacted, icon: SendIcon },
    { label: "Rejected", value: stats?.rejected, icon: XCircleIcon },
    { label: "No Website", value: stats?.byCategory.NO_WEBSITE, icon: GlobeIcon },
    {
      label: "Bio / Social Only",
      value: stats ? stats.byCategory.LINK_IN_BIO + stats.byCategory.SOCIAL_ONLY : undefined,
      icon: LinkIcon,
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="flex flex-col gap-1">
            <div className="flex items-center gap-2 text-muted-foreground">
              <item.icon className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate text-xs">{item.label}</span>
            </div>
            {isLoading || item.value == null ? (
              <Skeleton className="h-7 w-12" />
            ) : (
              <span className="font-mono text-2xl font-semibold tabular-nums">{item.value}</span>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
