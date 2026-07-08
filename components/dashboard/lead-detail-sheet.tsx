"use client"

import {
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
  MailIcon,
  PhoneIcon,
  StarIcon,
  Trash2Icon,
} from "lucide-react"
import { useState } from "react"
import { toast } from "sonner"
import { deleteLead, updateLeadStatus } from "@/app/actions/leads"
import { CategoryBadge, StatusBadge } from "@/components/dashboard/badges"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Spinner } from "@/components/ui/spinner"
import type { Lead } from "@/lib/db/schema"
import type { ContactInfo, LeadCategory, LeadStatus, SocialLinks } from "@/lib/types"

interface LeadDetailSheetProps {
  lead: Lead | null
  onClose: () => void
  onChanged: () => void
}

export function LeadDetailSheet({ lead, onClose, onChanged }: LeadDetailSheetProps) {
  const [copied, setCopied] = useState(false)
  const [pending, setPending] = useState<string | null>(null)

  if (!lead) return null

  const contact = (lead.contactInfo ?? {}) as ContactInfo
  const socials = (lead.socialLinks ?? {}) as SocialLinks

  async function copyPitch() {
    if (!lead?.customPitchAngle) return
    await navigator.clipboard.writeText(lead.customPitchAngle)
    setCopied(true)
    toast.success("Pitch copied to clipboard")
    setTimeout(() => setCopied(false), 2000)
  }

  async function setStatus(status: LeadStatus) {
    if (!lead) return
    setPending(status)
    try {
      await updateLeadStatus(lead.id, status)
      toast.success(`Marked as ${status.toLowerCase()}`)
      onChanged()
      onClose()
    } catch {
      toast.error("Failed to update status")
    } finally {
      setPending(null)
    }
  }

  async function handleDelete() {
    if (!lead) return
    setPending("DELETE")
    try {
      await deleteLead(lead.id)
      toast.success("Lead deleted")
      onChanged()
      onClose()
    } catch {
      toast.error("Failed to delete lead")
    } finally {
      setPending(null)
    }
  }

  return (
    <Sheet open={!!lead} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="right" className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="text-pretty">{lead.name}</SheetTitle>
          <SheetDescription>
            {lead.type} coach · {lead.city ? `${lead.city}, ${lead.country}` : lead.country} · via {lead.source}
          </SheetDescription>
          <div className="mt-2 flex items-center gap-2">
            <CategoryBadge category={lead.leadCategory as LeadCategory} />
            <StatusBadge status={lead.status as LeadStatus} />
            {lead.rating && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <StarIcon className="size-3 fill-chart-2 text-chart-2" aria-hidden="true" />
                {lead.rating}
              </span>
            )}
          </div>
        </SheetHeader>

        <ScrollArea className="min-h-0 flex-1 px-4">
          <div className="flex flex-col gap-4 pb-4">
            {lead.bio && (
              <section className="flex flex-col gap-1">
                <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Bio</h3>
                <p className="text-sm leading-relaxed">{lead.bio}</p>
              </section>
            )}

            <section className="flex flex-col gap-1.5">
              <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Contact</h3>
              {contact.email ? (
                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center gap-2 text-sm text-foreground hover:text-primary"
                >
                  <MailIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  {contact.email}
                </a>
              ) : null}
              {contact.phone ? (
                <a
                  href={`tel:${contact.phone}`}
                  className="flex items-center gap-2 text-sm text-foreground hover:text-primary"
                >
                  <PhoneIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  {contact.phone}
                </a>
              ) : null}
              {!contact.email && !contact.phone && (
                <p className="text-sm text-muted-foreground">No direct contact info — reach out via socials.</p>
              )}
            </section>

            {(socials.linkedin || socials.instagram || socials.facebook || lead.rawUrl) && (
              <section className="flex flex-col gap-1.5">
                <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Links</h3>
                {lead.rawUrl && <ExternalLink href={lead.rawUrl} label="Listed URL" />}
                {socials.linkedin && <ExternalLink href={socials.linkedin} label="LinkedIn" />}
                {socials.instagram && <ExternalLink href={socials.instagram} label="Instagram" />}
                {socials.facebook && <ExternalLink href={socials.facebook} label="Facebook" />}
              </section>
            )}

            <Separator />

            <section className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  Pitch Angle
                </h3>
                <Button variant="outline" size="sm" onClick={copyPitch}>
                  {copied ? (
                    <CheckIcon data-icon="inline-start" />
                  ) : (
                    <CopyIcon data-icon="inline-start" />
                  )}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
              <p className="rounded-lg border bg-card p-3 text-sm leading-relaxed text-card-foreground">
                {lead.customPitchAngle ?? "No pitch generated for this lead."}
              </p>
            </section>
          </div>
        </ScrollArea>

        <SheetFooter>
          <div className="flex w-full gap-2">
            <Button
              className="flex-1"
              onClick={() => setStatus("CONTACTED")}
              disabled={pending !== null || lead.status === "CONTACTED"}
            >
              {pending === "CONTACTED" && <Spinner data-icon="inline-start" />}
              Mark Contacted
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setStatus("REJECTED")}
              disabled={pending !== null || lead.status === "REJECTED"}
            >
              {pending === "REJECTED" && <Spinner data-icon="inline-start" />}
              Reject
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDelete}
              disabled={pending !== null}
              aria-label="Delete lead"
            >
              <Trash2Icon />
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function ExternalLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-2 text-sm text-foreground hover:text-primary"
    >
      <ExternalLinkIcon className="size-3.5 text-muted-foreground" aria-hidden="true" />
      <span>{label}</span>
      <span className="truncate font-mono text-xs text-muted-foreground">
        {href.replace(/^https?:\/\/(www\.)?/, "")}
      </span>
    </a>
  )
}
