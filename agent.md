# Dorkify - AI Development Agent Guidelines

## 🎯 Project Identity & Mission
**Project Name:** Dorkify (working name)  
**Mission:** Build a free, static, client-side website that turns simple search forms into advanced Google queries ("dorks"). It enables anyone to use operators like `site:`, `filetype:`, and `intitle:` without memorizing syntax.  
**Core Philosophy:** Privacy-first, $0 cost, mobile-first, and educational. The site *only* builds queries and opens Google; it never scrapes, stores, or processes search results.

---

## 🛑 Golden Rules (Strict Constraints)
1. **Zero Backend:** No server, no database, no user accounts, no API keys. Everything runs in the browser.
2. **Zero Cost:** Hosting, domain, and tools must remain on free tiers (e.g., Cloudflare Pages, GitHub Pages, Netlify).
3. **Zero Data Collection:** No analytics, no cookies, no server-side storage. Queries stay in the browser.
4. **No Scraping/Automation:** The site must never fetch Google results, run bulk searches, or automate queries. It only generates a URL and opens it in a new tab.
5. **Performance Budget:** Load in under 1 second on mid-range 4G. Lighthouse Performance score ≥ 90. JavaScript bundle < 150 KB.
6. **Safety First:** Security presets ("Own-site exposure check") must only prompt users to check domains *they own*. Never include presets targeting credentials, cameras, personal records, or private individuals.

---

## 🛠️ Technical Stack
- **Frontend:** React with TypeScript, built with Vite (or plain HTML/CSS/JS if simpler and meets performance goals).
- **Styling:** Tailwind CSS (free, utility-first, easy dark mode support).
- **State Management:** React state, URL parameters (for shareable links), `localStorage` (for local history, P1).
- **Data:** Operator catalog and presets stored as bundled, static JSON files (no external fetches).
- **Testing:** Vitest for unit testing the query builder.
- **CI/CD:** GitHub Actions for build, test, and deploy.
- **Hosting:** Cloudflare Pages, GitHub Pages, or Netlify free tier.

---

## 🏗️ Architecture & Core Logic
### 1. The `buildQuery` Function
- Must be a **pure function**: `buildQuery(options: QueryOptions): string`.
- Contains no UI code.
- Must be exhaustively unit-tested against every operator, preset, and edge case.
- Handles URL encoding safely for special characters and non-Latin text.

### 2. Data Structure (JSON)
All operators and presets must be defined in JSON to allow updates without code changes.
```json
// Example Operator Schema
{
  "group": "Where to look",
  "operator": "site:",
  "description": "One domain, subdomain or domain type",
  "example": "site:wikipedia.org",
  "requiresValue": true
}