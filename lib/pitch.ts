import type { LeadCategory } from "@/lib/types"

interface PitchInput {
  name: string
  type: string
  city?: string | null
  category: LeadCategory
}

/**
 * Template-based pitch generation. Produces a personalized, copy-paste-ready
 * outreach angle based on the lead's category and coach type.
 */
export function generatePitch({ name, type, city, category }: PitchInput): string {
  const firstName = name.split(" ")[0]
  const location = city ? ` in ${city}` : ""
  const niche = type.toLowerCase()

  switch (category) {
    case "NO_WEBSITE":
      return `Hi ${firstName}, I came across your ${niche} coaching practice${location} and noticed you don't have a website yet. Coaches with a professional site typically convert 2-3x more inquiries into paying clients because prospects can vet you before reaching out. I build conversion-focused sites specifically for coaches — would you be open to seeing a quick mockup of what yours could look like?`

    case "LINK_IN_BIO":
      return `Hi ${firstName}, I found your ${niche} coaching profile${location} and saw you're using a link-in-bio page as your main web presence. Those pages are great for socials, but they don't rank on Google and rarely convert cold visitors. A dedicated one-page site with your story, offers, and booking link could capture the clients currently slipping through. Want me to send over a free concept?`

    case "SOCIAL_ONLY":
      return `Hi ${firstName}, your ${niche} coaching content${location} clearly resonates — but right now everything lives on social, where the algorithm decides who sees you. A simple website would let you own your audience, capture emails, and book discovery calls on autopilot. I specialize in sites for coaches; can I show you a 2-minute example of what I'd build for you?`
  }
}
