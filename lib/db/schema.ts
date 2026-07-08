import { jsonb, numeric, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"
import type { ContactInfo, SocialLinks } from "@/lib/types"

export const leads = pgTable("leads", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  type: text("type").notNull(),
  source: text("source").notNull(),
  country: text("country").notNull(),
  city: text("city"),
  rawUrl: text("raw_url"),
  leadCategory: text("lead_category").notNull(),
  socialLinks: jsonb("social_links").$type<SocialLinks>().notNull().default({}),
  contactInfo: jsonb("contact_info").$type<ContactInfo>().notNull().default({}),
  customPitchAngle: text("custom_pitch_angle"),
  rating: numeric("rating"),
  bio: text("bio"),
  status: text("status").notNull().default("NEW"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export type Lead = typeof leads.$inferSelect
export type NewLead = typeof leads.$inferInsert
