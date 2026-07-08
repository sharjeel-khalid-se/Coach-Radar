"use client"

import { RadarIcon } from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { runScrape } from "@/app/actions/leads"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { LEAD_SOURCES, type LeadSource } from "@/lib/types"

interface ScrapePanelProps {
  onComplete: () => void
}

export function ScrapePanel({ onComplete }: ScrapePanelProps) {
  const [source, setSource] = useState<LeadSource>("Google Maps")
  const [location, setLocation] = useState("Manchester, UK")
  const [keyword, setKeyword] = useState("Performance Coach")
  const [isRunning, setIsRunning] = useState(false)

  async function handleRun() {
    if (!location.trim() || !keyword.trim()) {
      toast.error("Location and keyword are required")
      return
    }
    setIsRunning(true)
    try {
      const result = await runScrape({ source, location, keyword, limit: 25 })
      toast.success(`Scrape complete: ${result.inserted} leads added`, {
        description: `${result.breakdown.NO_WEBSITE} no website, ${result.breakdown.LINK_IN_BIO} link-in-bio, ${result.breakdown.SOCIAL_ONLY} social only. ${result.discarded} discarded (live sites).`,
      })
      onComplete()
    } catch (error) {
      toast.error("Scrape failed", {
        description: error instanceof Error ? error.message : "Unknown error",
      })
    } finally {
      setIsRunning(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <RadarIcon className="size-4 text-primary" aria-hidden="true" />
          Run Scrape
        </CardTitle>
        <CardDescription>
          Query a platform for coaches, then auto-filter out anyone with a live custom website.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup className="flex flex-col gap-4 md:flex-row md:items-end">
          <Field className="md:w-44">
            <FieldLabel htmlFor="scrape-source">Source</FieldLabel>
            <Select value={source} onValueChange={(v) => setSource(v as LeadSource)}>
              <SelectTrigger id="scrape-source" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {LEAD_SOURCES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
          <Field className="flex-1">
            <FieldLabel htmlFor="scrape-location">Location</FieldLabel>
            <Input
              id="scrape-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Manchester, UK"
            />
          </Field>
          <Field className="flex-1">
            <FieldLabel htmlFor="scrape-keyword">Keyword</FieldLabel>
            <Input
              id="scrape-keyword"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="e.g. Performance Coach"
            />
          </Field>
          <Button onClick={handleRun} disabled={isRunning} className="md:w-36">
            {isRunning ? (
              <>
                <Spinner data-icon="inline-start" />
                Scraping
              </>
            ) : (
              "Find Leads"
            )}
          </Button>
        </FieldGroup>
      </CardContent>
    </Card>
  )
}
