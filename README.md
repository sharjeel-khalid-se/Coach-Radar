# CoachRadar - Lead Generation Pipeline

CoachRadar is a fully automated lead generation and qualification pipeline designed to find high-value prospects (like coaches, trainers, schools, and local businesses) who have a **weak web presence**. By identifying businesses that rely solely on social media or link-in-bio tools (or have no website at all), CoachRadar allows you to pitch them custom website development services.

## Features

- **Multi-Source Scraping**: Scrape real-time leads from **Google Maps** (via SerpApi) and **Instagram** (via Apify) based on keywords and locations.
- **Smart Validation Engine**: Automatically pings scraped URLs to filter out leads that already have a live, custom `.com` website.
- **Lead Categorization**: Automatically categorizes prospects into:
  - `NO_WEBSITE`: The lead has no website listed at all.
  - `SOCIAL_ONLY`: The lead uses a Facebook, Instagram, or LinkedIn page as their primary website.
  - `LINK_IN_BIO`: The lead relies on tools like Linktree, Bio.link, or Taplink.
- **AI Pitch Generation**: Generates customized pitch angles for each lead to help you craft the perfect outreach message.
- **Modern Dashboard**: A clean, responsive UI to manage your pipeline:
  - Filter by Source, Status, and Category.
  - Multi-select bulk deletion.
  - One-click status updates (Mark Contacted, Reject, Delete).
  - Search by name, city, or type.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router, React 19)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) & [shadcn/ui](https://ui.shadcn.com/)
- **Database**: PostgreSQL (hosted on [Neon](https://neon.tech/))
- **ORM**: [Drizzle ORM](https://orm.drizzle.team/)
- **Scraping APIs**: [SerpApi](https://serpapi.com/) & [Apify](https://apify.com/)
- **Package Manager**: [pnpm](https://pnpm.io/)

## Prerequisites

To run this project locally, you will need:
- Node.js (v18+)
- `pnpm` installed
- A PostgreSQL database (e.g., Neon)
- API Keys for scraping:
  - **SerpApi**: For Google Maps scraping.
  - **Apify**: For Instagram hashtag scraping.

## Getting Started

1. **Clone the repository** (if you haven't already):
   ```bash
   git clone <your-repo-url>
   cd lead-generation-pipeline
   ```

2. **Install dependencies**:
   ```bash
   pnpm install
   ```

3. **Environment Setup**:
   Create a `.env.local` file in the root of the project and add your database URL and API keys:
   ```env
   DATABASE_URL=postgresql://your_db_user:your_db_password@your_db_host/your_db_name?sslmode=require
   SERPAPI_API_KEY=your_serpapi_key_here
   APIFY_API_TOKEN=your_apify_token_here
   ```

4. **Initialize the Database**:
   Push the database schema to your PostgreSQL instance using Drizzle Kit:
   ```bash
   pnpm run db:push
   ```

5. **Run the Development Server**:
   ```bash
   pnpm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

## Usage

1. Open the dashboard and navigate to the **Scrape Panel**.
2. Select your desired source (e.g., Google Maps or Instagram).
3. Enter a target location (e.g., "Mardan, Pakistan") and a keyword (e.g., "School and College").
4. Click **Run Scrape**. 
5. The pipeline will fetch raw data, run it through the validation engine to discard live custom websites, and populate your dashboard with highly qualified prospects.

## Project Structure

- `app/actions/`: Next.js Server Actions (Database operations, Triggering scrapes).
- `components/dashboard/`: UI components for the main interface (Table, Filters, Sidebar).
- `lib/db/`: Database configuration and Drizzle schemas.
- `lib/scrapers/`: The scraping engines (`google-maps.ts`, `instagram.ts`, etc.).
- `lib/validate-lead.ts`: The logic that pings websites and categorizes leads.
