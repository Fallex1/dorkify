# PRD: Google Dorking Helper Website

Nov 29, 2026 · @Leffi

## Overview

Dorkify (working name) is a free website that turns a simple search form into advanced Google queries, called dorks, so anyone can use operators like `site:`, `filetype:` and `intitle:` without memorizing the syntax. It runs entirely in the browser, works on desktop and mobile, and costs nothing to build, host or use.

**The problem:** Google's advanced operators are powerful but hard to remember, easy to mistype, and awkward to type on a phone. People end up copying queries from forums and cheat sheets without understanding them.

**The solution:** pick what you want to find, tick the techniques you want, and the site assembles a valid query, shows it live, and opens it in Google with one tap.

## Goals and non-goals

The main goal: a first-time visitor builds a working dork in under 30 seconds without knowing any operator.

**Goals**

- Build valid dork queries from a form, with no syntax knowledge needed
- Work equally well on phones (down to 360 px wide) and desktops
- Cost $0 to build, host and run
- Load in under 1 second on a mid-range phone over 4G (Lighthouse performance score of 90 or more)
- Collect no personal data and need no account

**Non-goals for the MVP**

- No scraping or storing of Google results; the site only builds a query and opens Google
- No backend, database or user accounts
- No automated or bulk searching
- No other search engines at launch (Bing and DuckDuckGo come later)

## Target users

The site serves people who need precise Google searches but do not want to learn operator syntax first.

| Persona | Need | Example task |
| --- | --- | --- |
| Student or beginner | Learn operators by using them | Find PDF lecture notes on a topic |
| Researcher or journalist | Precise, repeatable queries | Find reports on government or university sites only |
| Website owner or SEO | Audit their own site | List indexed pages and files on their own domain |
| Security or OSINT learner | Understand what public search can expose | Check their own domain for accidentally exposed files |
| Mobile-first user | Build queries on a phone | Compose a multi-operator query without typing symbols |

## Core features

The MVP is one page with a form, a technique selector and a live preview. Priority P0 ships in the MVP, P1 follows soon after, P2 is nice to have.

| Feature | How it behaves | Priority |
| --- | --- | --- |
| Search form | One required keyword field, plus optional fields for an exact phrase and words to exclude | P0 |
| Technique selector | Tappable chips for each operator; an operator that needs a value (for example `site:`) reveals its own input when selected | P0 |
| Live query preview | Shows the finished query as the user types, updating in under 100 ms, with operators highlighted | P0 |
| Copy and open | Copy the query, or open it in Google in a new tab (`google.com/search?q=` plus the encoded query) | P0 |
| Validation | Warns about empty required fields, duplicate operators and very long queries (Google ignores terms past roughly 32 words) | P0 |
| Presets | Ready-made recipes that fill the form for common jobs (see Presets) | P0 |
| Shareable link | The form state is stored in the page URL so a built query can be shared or bookmarked | P1 |
| Local history | Last 20 queries kept in the browser only, clearable in one tap | P1 |
| Explain this query | Plain-language breakdown of each part of the generated query, to teach operators | P1 |
| Dark mode and install as app | Follows the device theme; installable on a phone home screen as a progressive web app | P1 |
| More languages | UI translations beyond English | P2 |

## Operator catalog

The catalog below is the full set of operators that currently work reliably, grouped by purpose. The form shows them as chips under the same group names, and any of them can be combined. The Answer boxes group holds query patterns rather than true operators: they trigger Google's built-in answers and vary by country. Everything lives in one JSON file, so adding, renaming or removing an operator needs no code change.

| Group | Operator | What it does | Example |
| --- | --- | --- | --- |
| Phrase and logic | `"..."` | Matches the exact phrase | `"climate adaptation plan"` |
| Phrase and logic | `-` | Excludes a word, phrase or site | `jaguar -car`, `-site:pinterest.com` |
| Phrase and logic | `OR` | Matches either term (the pipe character works the same) | `solar OR wind` |
| Phrase and logic | `( )` | Groups terms so OR and exclusions apply to the whole group | `(solar OR wind) subsidy` |
| Phrase and logic | `*` | Wildcard for an unknown word | `"best * for beginners"` |
| Phrase and logic | `AROUND(n)` | Two terms within n words of each other | `solar AROUND(4) subsidy` |
| Phrase and logic | `..` | Number, year or price range | `laptop $500..$800` |
| Phrase and logic | `@` | Social media handle (results vary) | `@username` |
| Where to look | `site:` | One domain, subdomain or domain type | `site:wikipedia.org`, `site:.gov`, `site:go.id` |
| Where to look | `inurl:` | Word in the URL | `inurl:blog` |
| Where to look | `allinurl:` | All words in the URL | `allinurl:docs api` |
| Where to look | `intitle:` | Word in the page title | `intitle:report` |
| Where to look | `allintitle:` | All words in the title | `allintitle:annual budget` |
| Where to look | `intext:` | Word in the page body | `intext:"case study"` |
| Where to look | `allintext:` | All words in the body | `allintext:budget 2025 summary` |
| Where to look | `inanchor:` | Word in the link text pointing to the page (limited reliability) | `inanchor:pricing` |
| What kind | `filetype:` or `ext:` | A specific file type | `filetype:pdf` |
| What kind | `source:` | A news publisher, when searching news | `source:bbc` |
| When | `after:` | Published or updated after a date | `after:2025-01-01` |
| When | `before:` | Published or updated before a date | `before:2024-12-31` |
| Answer boxes | `define:` | Dictionary definition | `define:serendipity` |
| Answer boxes | Conversion | Currency and unit conversion | `10 USD in IDR`, `5 km in miles` |
| Answer boxes | Weather and time | Local weather and time | `weather jakarta`, `time in tokyo` |
| Answer boxes | Calculator | Math and percentages | `15% of 2400` |

Google changes its operators over time; for example, `cache:` was retired and is deliberately left out. The catalog should be re-checked against Google's current behavior before each release.

### Search settings

These are URL parameters Google reads rather than operators, and they let the form control more than the query text. They are unofficial and can change, so each one is covered by a test.

| Setting | Options | URL parameter |
| --- | --- | --- |
| Result type | Web only, images, videos, news, books | `udm=14`, `tbm=isch`, `tbm=vid`, `tbm=nws`, `tbm=bks` |
| Time range | Past hour, day, week, month, year | `tbs=qdr:h`, `qdr:d`, `qdr:w`, `qdr:m`, `qdr:y` |
| Verbatim | Exact terms, no synonyms or corrections | `tbs=li:1` |
| Result language | Any, Indonesian, English and others | `lr=lang_id`, `lr=lang_en` |
| Result country | Any country | `cr=countryID` |
| Interface language | Language of Google's own page | `hl=id` |
| SafeSearch | On | `safe=active` |

### Quick-picks

Quick-picks fill an operator with one tap instead of typing.

- **Domain types:** `.gov`, `.edu`, `.org`, `.go.id`, `.ac.id`, `.sch.id`
- **Documents:** pdf, doc, docx, rtf, odt, txt, epub
- **Spreadsheets and data:** xls, xlsx, csv, ods, xml, json
- **Presentations:** ppt, pptx, odp
- **Web and maps:** html, php, kml, kmz
- **Logs, backups and config (own-site audit presets only):** log, bak, sql, conf, ini, yml

### Power features beyond operators

- **Match mode:** require all words or any word, set once for the whole query
- **Several values per operator:** multiple sites or file types are joined with OR automatically
- **Exclude lists:** a list of words and sites to remove from results
- **Raw editor:** edit the query as text with highlighting; it stays in sync with the form both ways
- **Query import and export:** save your own presets and history as a JSON file
- **Learn mode:** a searchable cheat sheet that explains each operator with a live example

## Presets and templates

Presets are one-tap recipes that fill the form so beginners get a good result before they understand operators. Words in braces, such as `{topic}` and `{domain}`, are the fields the user fills in.

| Group | Preset | Query pattern |
| --- | --- | --- |
| Study | Lecture notes and papers | `{topic} filetype:pdf` |
| Study | Slides on a topic | `{topic} (filetype:ppt OR filetype:pptx)` |
| Study | Free textbooks and ebooks | `{topic} (textbook OR ebook) (filetype:pdf OR filetype:epub)` |
| Study | Theses and dissertations | `{topic} (thesis OR dissertation) filetype:pdf` |
| Study | Past exam papers | `{topic} ("past paper" OR exam) filetype:pdf` |
| Study | Cheat sheets | `{topic} "cheat sheet" filetype:pdf` |
| Research | Official and academic sources | `{topic} (site:.gov OR site:.edu)` |
| Research | Indonesian government sources | `{topic} site:go.id` |
| Research | Indonesian university sources | `{topic} site:ac.id` |
| Research | Preprints | `{topic} site:arxiv.org` |
| Research | Datasets and statistics | `{topic} statistics (filetype:csv OR filetype:xlsx)` |
| Research | Recent coverage only | `{topic} after:2025-01-01` |
| Research | Fact-check a claim | `{topic} (intitle:"fact check" OR intitle:hoax)` |
| Research | Original wording of a quote | `"{phrase}"` |
| Research | Opposing views | `{topic} (criticism OR drawbacks OR alternatives)` |
| Shopping | Reviews without ads | `{product} review -ads -sponsored` |
| Shopping | Price range | `{product} {min}..{max}` |
| Shopping | Compare products | `{product} (intitle:vs OR intitle:comparison)` |
| Shopping | Manuals and spec sheets | `{product} (manual OR datasheet) filetype:pdf` |
| Careers | Job pages on a company site | `site:{domain} (intitle:careers OR intitle:jobs)` |
| Careers | Internships | `{field} (intitle:internship OR intitle:magang)` |
| Careers | Remote jobs | `{role} remote (intitle:jobs OR intitle:careers)` |
| Careers | Resume and CV templates | `{role} (resume OR cv) template (filetype:docx OR filetype:pdf)` |
| Developers | Official documentation | `{topic} (inurl:docs OR intitle:documentation)` |
| Developers | Code on GitHub | `{topic} site:github.com` |
| Developers | Fix an error message | `"{error}" (site:stackoverflow.com OR site:github.com)` |
| Developers | Tutorials | `{topic} intitle:tutorial` |
| Travel | City itineraries | `{city} itinerary filetype:pdf` |
| Travel | Local tips from forums | `{city} (site:reddit.com OR site:tripadvisor.com)` |
| Travel | Official tourism sites | `{city} tourism site:go.id` |
| Webmaster and SEO | What Google has indexed | `site:{domain}` |
| Webmaster and SEO | Indexed documents | `site:{domain} (filetype:pdf OR filetype:docx)` |
| Webmaster and SEO | Subdomains | `site:*.{domain} -site:www.{domain}` |
| Webmaster and SEO | Pages by keyword | `site:{domain} intext:{keyword}` |
| Webmaster and SEO | Mentions of my brand elsewhere | `"{brand}" -site:{domain}` |
| Webmaster and SEO | Copied content | `"{phrase}" -site:{domain}` |
| Own-site exposure check | Logs, backups and database dumps | `site:{domain} (filetype:log OR filetype:bak OR filetype:sql)` |
| Own-site exposure check | Config files | `site:{domain} (filetype:conf OR filetype:ini OR filetype:yml)` |
| Own-site exposure check | Open directory listings | `site:{domain} intitle:"index of"` |
| Own-site exposure check | Indexed admin and login pages | `site:{domain} (inurl:admin OR inurl:login)` |
| Own-site exposure check | Documents marked internal | `site:{domain} ("internal use only" OR confidential) filetype:pdf` |

The Own-site exposure check group requires a domain, shows a reminder to use it only on sites the user owns or is authorized to test, and is the only security-oriented group in the MVP. No preset targets other people's credentials, cameras or personal records. Presets are stored as JSON next to the operator catalog so the community can propose new ones.

## User flows

The main flow takes a visitor from a blank form to a Google results page in five steps.

1. The visitor lands on the page and sees the form, the operator chips and an empty preview.
2. They type a keyword, or pick a preset that fills the form for them.
3. They tap the operators they want; each one that needs a value shows an input.
4. The preview updates live; validation messages appear next to any problem.
5. They tap Open in Google (new tab) or Copy query.

**Edge cases**

- Keyword left empty: the Open and Copy buttons stay disabled and a hint explains why.
- Operator selected with no value: it is left out of the query and its input is marked.
- Same operator used twice: the site joins the values with OR where that is valid, otherwise warns.
- Query too long: a warning appears, but the user can still open it.
- Special characters and non-Latin text: the query is URL-encoded correctly, and the preview shows the raw text.
- JavaScript or storage blocked: the form and preview still work; history and shareable links are simply unavailable.

## Desktop and mobile UX

The site is designed mobile-first and scales up, so the same page serves both device types with one codebase.

| Area | Mobile (under 640 px) | Desktop (1024 px and up) |
| --- | --- | --- |
| Layout | Single column: form, then chips, then preview | Two columns: form and chips on the left, sticky preview on the right |
| Operator picker | Horizontally scrolling chips, with a full-screen sheet for the whole list | All chips visible in a wrapped grid, grouped by category |
| Actions | Copy and Open buttons pinned to the bottom of the screen | Buttons next to the preview |
| Input | 16 px minimum text size, so iOS does not zoom on focus | Keyboard shortcuts: Enter to open, Ctrl or Cmd+Shift+C to copy |
| Tap targets | At least 44 by 44 px | At least 32 by 32 px |

**Accessibility and quality bars**

- Meets WCAG 2.1 AA: color contrast, visible focus, full keyboard use
- Every field has a label; every chip has a clear name and on/off state for screen readers
- Respects reduced-motion and dark-mode device settings
- Works on current Chrome, Safari, Firefox and Edge, plus the last two major versions of mobile Safari and Chrome for Android

## Technical approach

The whole product is a static website: no server, no database, no paid service. Query building is a pure function in the browser, which keeps hosting free and the site fast.

&#91;embedded content: architecture · static host, browser app, Google\]

The page is served once from a free static host; after that every step runs in the visitor's browser, and only the final query goes to Google.

| Layer | Choice | Cost |
| --- | --- | --- |
| Front end | React with TypeScript, built with Vite (or plain HTML, CSS and JavaScript if you prefer fewer tools) | Free |
| Styling | Tailwind CSS | Free |
| Data | Operator catalog and presets as bundled JSON files | Free |
| State | React state, URL parameters for sharing, `localStorage` for history | Free |
| Hosting | Cloudflare Pages, GitHub Pages or Netlify free tier | Free |
| Domain | The free subdomain the host provides (`*.pages.dev`, `*.github.io`); a custom domain is optional and costs money | Free |
| Code and releases | GitHub, with GitHub Actions for build and deploy | Free |
| Tests | Vitest for the query builder | Free |

Free-tier limits and terms change, so check the host's current plan before launch; a static site this size sits far below typical limits.

**Key design decisions**

- A single `buildQuery(options)` function turns form state into the query string; it has no UI code and is unit-tested against every operator and preset.
- "Open in Google" is a plain link to `https://www.google.com/search?q=` plus the encoded query, so the site never calls Google's servers or uses an API key.
- No analytics or cookies in the MVP. If usage numbers are wanted later, a privacy-friendly free option can be added.
- Performance budget: under 150 KB of JavaScript, shipped as a single page.

## Safety, legal and ethics

Google dorking uses only Google's public search, and building a query is legal. What a person does with what they find can be illegal, so the product is designed for learning, research and checking your own assets.

- **Responsible-use notice:** shown on first visit and in the footer, stating the site is for education, research, and auditing sites you own or have written permission to test.
- **Limited security presets:** the security-oriented presets (the Own-site exposure check group) only check a domain the user enters, are labeled "check your own site", and carries a reminder. No presets target credentials, cameras, personal records or private individuals.
- **No automation:** the site never fetches results, scrapes Google or runs bulk searches; it opens Google in the user's own tab, which keeps it within Google's terms.
- **Privacy by design:** no account, no cookies, no server-side storage. Queries stay in the browser, and history is local and clearable. The host's own server logs are the only exception, and the privacy page says so.
- **Not affiliated:** a footer note states the site is independent and not endorsed by Google; "Google" is used only to describe what the queries are for.
- **Required pages:** a short Terms and Disclaimer page and a Privacy page, both reviewed by a legal professional before launch if the site will be public.

This section is a product requirement, not legal advice.

## Success metrics

The MVP counts as successful when it is fast, correct and free to run, and when new users reach a working query without help. None of these need user tracking.

| Metric | Target | How it is measured |
| --- | --- | --- |
| Time to first working query | Under 30 seconds | Test with 5 first-time users |
| Mobile performance | Lighthouse score of 90 or more | Lighthouse on every release |
| Accessibility | Lighthouse score of 95 or more, no critical axe issues | Lighthouse and axe |
| Query correctness | Every operator and preset covered by a passing unit test | Vitest in CI |
| Running cost | $0 per month | Hosting dashboard |

## Roadmap

The work is split into three phases, and each phase ships only when its exit criteria are met.

&#91;embedded content: roadmap · 3 phases, 2 gates\]

Phase 1 is the MVP; phases 2 and 3 add the P1 and P2 features from the feature table.

## Open questions

- What is the final product name, and which free subdomain will it use?
- Will the code be a public GitHub repository, which keeps GitHub Pages and Actions free?
- English only at launch, or another UI language such as Indonesian from the start?
- Should anonymous usage counts be collected with a free privacy-friendly tool, or nothing at all?
- Are the own-site exposure checks enough on the security side, or should the preset list stay education-only?
