# Dorkify --- Product & Technical Specification

> **Document type:** Product and implementation specification\
> **Source:** `PRD_dorkifypdf.pdf` (13 pages)\
> **Product name:** Dorkify (working name)\
> **Status:** Draft specification derived from the supplied PRD\
> **Primary release:** Phase 1 --- MVP

------------------------------------------------------------------------

## 1. Product Overview

Dorkify is a free, browser-based Google Dorking Helper. It turns a
simple form into advanced Google search queries ("dorks") so users can
combine Google search operators without memorizing their syntax.

Users enter a keyword, optionally provide an exact phrase or excluded
words, select search techniques, and see the generated query update
live. They can then copy the query or open it in Google Search.

The application runs entirely in the user's browser. It does not scrape,
fetch, store, or display Google search results.

### 1.1 Problem

Google advanced search operators are powerful but difficult for
beginners to remember, easy to mistype, and inconvenient to enter on
mobile devices. Users often copy queries from cheat sheets without
understanding how they work.

### 1.2 Solution

Provide a guided interface that lets users: 1. Enter what they want to
search for. 2. Select operators and techniques using chips or controls.
3. Fill in operator-specific values when needed. 4. See a live, readable
query preview. 5. Copy the query or open it in Google.

### 1.3 Product Principles

-   Beginner-friendly: no prior operator knowledge required.
-   Fast: a first-time visitor should create a working dork in under 30
    seconds.
-   Mobile-first: usable from 360 px wide and above.
-   Privacy-first: no account and no personal-data collection.
-   Static and free to operate: no backend, database, paid API, or
    required paid service.
-   Responsible use: security-oriented presets are restricted to
    checking domains the user owns or is authorized to test.

------------------------------------------------------------------------

## 2. Goals and Non-Goals

### 2.1 Goals

-   Generate valid Google dork queries from a guided form.
-   Make the experience work well on phones and desktops.
-   Keep build, hosting, and usage costs at \$0 using free tiers and
    free tooling.
-   Load in under one second on a mid-range phone over 4G.
-   Target Lighthouse performance score of 90 or higher.
-   Require no account and collect no personal data.
-   Keep query generation local to the browser.

### 2.2 Non-Goals for the MVP

-   Fetching, scraping, parsing, or storing Google results.
-   Backend services, databases, or user accounts.
-   Automated, scheduled, or bulk searching.
-   Supporting Bing, DuckDuckGo, or other search engines at launch.
-   Running security scans against remote systems.
-   Building a vulnerability scanner or exposing private information.

------------------------------------------------------------------------

## 3. Target Users

  -----------------------------------------------------------------------
  Persona                 Primary need            Example task
  ----------------------- ----------------------- -----------------------
  Student or beginner     Learn operators by      Find PDF lecture notes
                          using them              on a topic

  Researcher or           Build precise,          Find reports on
  journalist              repeatable queries      government or
                                                  university sites

  Website owner or SEO    Audit their own         List indexed pages and
  user                    website's indexed       files on their domain
                          content                 

  Security or OSINT       Understand what public  Check their own domain
  learner                 search can expose       for accidentally
                                                  exposed files

  Mobile-first user       Compose queries without Build a multi-operator
                          typing symbols          query on a phone
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 4. Scope and Release Priorities

The PRD identifies the following release priorities. The MVP is a
single-page application.

### 4.1 Phase 1 --- MVP (P0)

-   Search form.
-   Operator/technique selector.
-   Live query preview.
-   Copy query.
-   Open query in Google.
-   Query validation and warnings.
-   Presets and templates.
-   Responsible-use notice.
-   Responsive mobile and desktop layout.

### 4.2 Phase 2 --- v1.1 (P1)

-   Shareable links: encode form state in the page URL.
-   Local history: retain the last 20 queries in the browser, with a
    clear-history action.
-   Explain this query: plain-language explanation of each query
    component.
-   Dark mode following device preference.
-   Installable Progressive Web App (PWA).

### 4.3 Phase 3 --- v2 (P2)

-   Additional UI languages beyond English.
-   Other search engines, considered for a later release; not part of
    the MVP.

### 4.4 Additional Power Features

The PRD also describes the following capabilities beyond the core
operator catalog. Their exact release assignment is not specified; do
not silently treat them as mandatory MVP scope. Plan them as follow-up
enhancements unless the product owner prioritizes them:

-   Match mode: require all words or any word for the whole query.
-   Multiple values for an operator, joined with `OR` where valid.
-   Exclude lists for words and sites.
-   Raw query editor with syntax highlighting, synchronized both ways
    with the form.
-   Import/export user presets and history as JSON.
-   Searchable Learn mode / operator cheat sheet with live examples.

------------------------------------------------------------------------

## 5. Core Functional Requirements

### 5.1 Search Form

**Priority:** P0

The form must provide:

-   One required keyword field.
-   One optional exact-phrase field.
-   One optional excluded-words field.

Requirements:

-   The keyword is required before the query can be copied or opened.
-   Input changes must update the preview immediately.
-   Support Unicode and non-Latin text.
-   Properly handle spaces and special characters.
-   Every input must have an accessible label.
-   Do not display a generated query as if it were a search result.

### 5.2 Operator Selector

**Priority:** P0

-   Display operators as tappable chips.
-   Group chips by the categories defined in the operator catalog.
-   An operator that requires a value must reveal its associated input
    when selected.
-   A selected operator with an empty value must be excluded from the
    generated query and its input must show a validation state.
-   Operators must be combinable where Google syntax allows it.
-   On mobile, show a horizontally scrollable chip area and provide a
    full-screen sheet for the complete operator list.
-   On desktop, show all operator chips in a wrapped, category-grouped
    grid.

### 5.3 Live Query Preview

**Priority:** P0

-   Display the complete generated query as the user edits the form.
-   Update in under 100 ms after an input/state change.
-   Highlight operators in the preview so users can distinguish
    operators from ordinary terms.
-   Show the raw query text accurately.
-   The preview must not execute a search or fetch external results.
-   Show validation messages close to the relevant field or operator.

### 5.4 Copy Query

**Priority:** P0

-   Provide a Copy query action.
-   Copy the generated query text, not HTML or highlighted markup.
-   Disable the action when the required keyword is empty.
-   Provide user feedback when copying succeeds or fails.
-   Do not claim that the query was copied if the browser denies
    clipboard access.

### 5.5 Open in Google

**Priority:** P0

-   Open Google Search in a new tab.
-   Use the URL pattern `https://www.google.com/search?q=` followed by
    the correctly URL-encoded query.
-   Search settings, when implemented, must be added as URL parameters.
-   Do not use a Google API key.
-   Do not call Google's search endpoint from application code.
-   Disable the action when the required keyword is empty.
-   Open only after a user action; never run searches automatically.

### 5.6 Validation

**Priority:** P0

The interface must warn about:

-   Missing required keyword.
-   Selected operators with missing values.
-   Duplicate operator use when it is invalid or ambiguous.
-   Very long queries. The PRD notes that Google ignores terms beyond
    roughly 32 words; show a warning but allow the user to continue.
-   Invalid values where the selected operator requires a specific
    format, where validation rules are defined.

Behavior:

-   Empty required keyword: Copy and Open remain disabled, with a clear
    hint.
-   Selected operator with no value: omit it from the generated query
    and mark its input.
-   Duplicate operator: join values with `OR` when that is valid;
    otherwise show a warning.
-   Long query: warn without blocking the Open action.
-   Special characters and non-Latin text: URL-encode correctly while
    keeping the preview readable.

### 5.7 Presets

**Priority:** P0

-   Provide ready-made recipes grouped by use case.
-   Selecting a preset fills the appropriate form fields and operator
    state.
-   Presets with placeholders must prompt for or expose the required
    values.
-   A preset must produce a query consistent with its documented
    pattern.
-   Presets are data-driven and stored in JSON alongside the operator
    catalog.

Preset catalog is defined in [Section 8](#8-presets-and-templates).

------------------------------------------------------------------------

## 6. Google Operator Catalog

The operator catalog is the source of truth for the operator selector
and learning explanations. Store it in a bundled JSON file so operators
can be added, renamed, or removed without changing UI logic.

### 6.1 Phrase and Logic

  -----------------------------------------------------------------------------
  Operator / syntax       Purpose                 Example
  ----------------------- ----------------------- -----------------------------
  `"..."`                 Match an exact phrase   `"climate adaptation plan"`

  `-`                     Exclude a word, phrase, `jaguar -car`,
                          or site                 `-site:pinterest.com`

  `OR`                    Match either term; pipe `solar OR wind`
                          (`|`) is an alternative 

  `( )`                   Group terms so OR and   `(solar OR wind) subsidy`
                          exclusions apply to a   
                          group                   

  `*`                     Wildcard for an unknown `"best * for beginners"`
                          word                    

  `AROUND(n)`             Find two terms within n `solar AROUND(4) subsidy`
                          words of each other     

  `..`                    Number, year, or price  `laptop $500..$800`
                          range                   

  `@`                     Social media handle;    `@username`
                          results vary            
  -----------------------------------------------------------------------------

### 6.2 Where to Look

  ---------------------------------------------------------------------------------
  Operator                Purpose                 Example
  ----------------------- ----------------------- ---------------------------------
  `site:`                 Restrict to a domain,   `site:wikipedia.org`,
                          subdomain, or domain    `site:.gov`, `site:go.id`
                          type                    

  `inurl:`                Find a word in the URL  `inurl:blog`

  `allinurl:`             Find all specified      `allinurl:docs api`
                          words in the URL        

  `intitle:`              Find a word in the page `intitle:report`
                          title                   

  `allintitle:`           Find all specified      `allintitle:annual budget`
                          words in the title      

  `intext:`               Find a word or phrase   `intext:"case study"`
                          in the page body        

  `allintext:`            Find all specified      `allintext:budget 2025 summary`
                          words in the body       

  `inanchor:`             Find a word in link     `inanchor:pricing`
                          text pointing to the    
                          page; limited           
                          reliability             
  ---------------------------------------------------------------------------------

### 6.3 What Kind

  Operator                Purpose                                     Example
  ----------------------- ------------------------------------------- ----------------
  `filetype:` or `ext:`   Restrict by file type                       `filetype:pdf`
  `source:`               News publisher when searching Google News   `source:bbc`

### 6.4 When

  -----------------------------------------------------------------------
  Operator                Purpose                 Example
  ----------------------- ----------------------- -----------------------
  `after:`                Results published or    `after:2025-01-01`
                          updated after a date    

  `before:`               Results published or    `before:2024-12-31`
                          updated before a date   
  -----------------------------------------------------------------------

### 6.5 Answer Boxes / Search Patterns

These are query patterns that may trigger Google's built-in answers;
they are not true search operators and can vary by country.

  -----------------------------------------------------------------------
  Pattern                 Purpose                 Example
  ----------------------- ----------------------- -----------------------
  `define:`               Dictionary definition   `define:serendipity`

  Conversion query        Currency or unit        `10 USD in IDR`,
                          conversion              `5 km in miles`

  Weather/time query      Local weather or time   `weather jakarta`,
                                                  `time in tokyo`

  Calculator query        Math and percentages    `15% of 2400`
  -----------------------------------------------------------------------

### 6.6 Operator Catalog Rules

-   Keep operator metadata (group, syntax, description, example, whether
    a value is required, and any input guidance) in JSON.
-   Treat Answer Boxes as query patterns rather than ordinary operators
    in the UI and documentation.
-   Do not add retired operators such as `cache:`.
-   Re-check operator behavior against Google's current behavior before
    each release.
-   Do not promise that every operator or pattern returns the same
    results in every country or at every time.

------------------------------------------------------------------------

## 7. Google Search URL Settings

These are Google URL parameters, not query operators. They control the
search-results page and must be kept separate from the query string in
application state.

  -----------------------------------------------------------------------
  Setting                 Options                 URL parameter / value
  ----------------------- ----------------------- -----------------------
  Result type             Web only, images,       Web: `udm=14`; images:
                          videos, news, books     `tbm=isch`; videos:
                                                  `tbm=vid`; news:
                                                  `tbm=nws`; books:
                                                  `tbm=bks`

  Time range              Past hour, day, week,   `tbs=qdr:h`, `qdr:d`,
                          month, year             `qdr:w`, `qdr:m`,
                                                  `qdr:y`

  Verbatim                Exact terms, no         `tbs=li:1`
                          synonyms or corrections 

  Result language         Any, Indonesian,        Examples: `lr=lang_id`,
                          English, and others     `lr=lang_en`

  Result country          Any country             `cr=countryID`

  Interface language      Language of Google's    Example: `hl=id`
                          own page                

  SafeSearch              On                      `safe=active`
  -----------------------------------------------------------------------

Requirements:

-   These parameters are unofficial and may change.
-   Cover each supported parameter with tests.
-   Keep query text and search-page settings as distinct data.
-   Only include parameters selected by the user.
-   Do not infer a country code or language value not represented by an
    explicit supported option.
-   The PRD does not define a complete country/language option list;
    that list remains a product decision.

------------------------------------------------------------------------

## 8. Quick-Picks

Quick-picks populate operator values with one tap.

### 8.1 Domain Types

-   `.gov`
-   `.edu`
-   `.org`
-   `.go.id`
-   `.ac.id`
-   `.sch.id`

### 8.2 Document Types

-   `pdf`, `doc`, `docx`, `rtf`, `odt`, `txt`, `epub`

### 8.3 Spreadsheets and Data

-   `xls`, `xlsx`, `csv`, `ods`, `xml`, `json`

### 8.4 Presentations

-   `ppt`, `pptx`, `odp`

### 8.5 Web and Maps

-   `html`, `php`, `kml`, `kmz`

### 8.6 Logs, Backups, and Config

-   `log`, `bak`, `sql`, `conf`, `ini`, `yml`

**Safety constraint:** Logs, backups, and configuration-file quick-picks
are for own-site audit presets only. Do not present them as
general-purpose ways to search other people's systems.

------------------------------------------------------------------------

## 9. Presets and Templates

Presets are one-tap recipes. Placeholders such as `{topic}` and
`{domain}` represent values the user supplies.

### 9.1 Study

  ---------------------------------------------------------------------------------------------------
  Preset                              Query pattern
  ----------------------------------- ---------------------------------------------------------------
  Lecture notes and papers            `{topic} filetype:pdf`

  Slides on a topic                   `{topic} (filetype:ppt OR filetype:pptx)`

  Free textbooks and ebooks           `{topic} (textbook OR ebook) (filetype:pdf OR filetype:epub)`

  Theses and dissertations            `{topic} (thesis OR dissertation) filetype:pdf`

  Past exam papers                    `{topic} ("past paper" OR exam) filetype:pdf`

  Cheat sheets                        `{topic} "cheat sheet" filetype:pdf`
  ---------------------------------------------------------------------------------------------------

### 9.2 Research

  ------------------------------------------------------------------------------------------
  Preset                              Query pattern
  ----------------------------------- ------------------------------------------------------
  Official and academic sources       `{topic} (site:.gov OR site:.edu)`

  Indonesian government sources       `{topic} site:go.id`

  Indonesian university sources       `{topic} site:ac.id`

  Preprints                           `{topic} site:arxiv.org`

  Datasets and statistics             `{topic} statistics (filetype:csv OR filetype:xlsx)`

  Recent coverage only                `{topic} after:2025-01-01`

  Fact-check a claim                  `{topic} (intitle:"fact check" OR intitle:hoax)`

  Original wording of a quote         `"{phrase}"`

  Opposing views                      `{topic} (criticism OR drawbacks OR alternatives)`
  ------------------------------------------------------------------------------------------

### 9.3 Shopping

  ------------------------------------------------------------------------------------
  Preset                              Query pattern
  ----------------------------------- ------------------------------------------------
  Reviews without ads                 `{product} review -ads -sponsored`

  Price range                         `{product} {min}..{max}`

  Compare products                    `{product} (intitle:vs OR intitle:comparison)`

  Manuals and spec sheets             `{product} (manual OR datasheet) filetype:pdf`
  ------------------------------------------------------------------------------------

### 9.4 Careers

  ------------------------------------------------------------------------------------------------------
  Preset                              Query pattern
  ----------------------------------- ------------------------------------------------------------------
  Job pages on a company site         `site:{domain} (intitle:careers OR intitle:jobs)`

  Internships                         `{field} (intitle:internship OR intitle:magang)`

  Remote jobs                         `{role} remote (intitle:jobs OR intitle:careers)`

  Resume and CV templates             `{role} (resume OR cv) template (filetype:docx OR filetype:pdf)`
  ------------------------------------------------------------------------------------------------------

### 9.5 Developers

  ---------------------------------------------------------------------------------------------
  Preset                              Query pattern
  ----------------------------------- ---------------------------------------------------------
  Official documentation              `{topic} (inurl:docs OR intitle:documentation)`

  Code on GitHub                      `{topic} site:github.com`

  Fix an error message                `"{error}" (site:stackoverflow.com OR site:github.com)`

  Tutorials                           `{topic} intitle:tutorial`
  ---------------------------------------------------------------------------------------------

### 9.6 Travel

  ----------------------------------------------------------------------------------------
  Preset                              Query pattern
  ----------------------------------- ----------------------------------------------------
  City itineraries                    `{city} itinerary filetype:pdf`

  Local tips from forums              `{city} (site:reddit.com OR site:tripadvisor.com)`

  Official tourism sites              `{city} tourism site:go.id`
  ----------------------------------------------------------------------------------------

### 9.7 Webmaster and SEO

  Preset                           Query pattern
  -------------------------------- -------------------------------------------------
  What Google has indexed          `site:{domain}`
  Indexed documents                `site:{domain} (filetype:pdf OR filetype:docx)`
  Subdomains                       `site:*.{domain} -site:www.{domain}`
  Pages by keyword                 `site:{domain} intext:{keyword}`
  Mentions of my brand elsewhere   `"{brand}" -site:{domain}`
  Copied content                   `"{phrase}" -site:{domain}`

### 9.8 Own-Site Exposure Check

These are the only security-oriented presets in the MVP.

  --------------------------------------------------------------------------------------------------------
  Preset                              Query pattern
  ----------------------------------- --------------------------------------------------------------------
  Logs, backups and database dumps    `site:{domain} (filetype:log OR filetype:bak OR filetype:sql)`

  Config files                        `site:{domain} (filetype:conf OR filetype:ini OR filetype:yml)`

  Open directory listings             `site:{domain} intitle:"index of"`

  Indexed admin and login pages       `site:{domain} (inurl:admin OR inurl:login)`

  Documents marked internal           `site:{domain} ("internal use only" OR confidential) filetype:pdf`
  --------------------------------------------------------------------------------------------------------

#### Own-Site Exposure Safety Requirements

-   Require a domain value.
-   Label the group clearly as **Check your own site**.
-   Show a reminder that the user may only check sites they own or have
    written permission to test.
-   Do not include presets targeting other people's credentials,
    cameras, personal records, or private individuals.
-   Keep this group clearly separated from general research and learning
    presets.

------------------------------------------------------------------------

## 10. User Flows and Edge Cases

### 10.1 Main Flow

1.  Visitor opens the page and sees the form, operator chips, and an
    empty preview.
2.  Visitor types a keyword or chooses a preset.
3.  Visitor selects desired operators; operators requiring values reveal
    inputs.
4.  The preview updates live and validation messages appear where
    needed.
5.  Visitor copies the query or opens it in Google in a new tab.

### 10.2 Edge Cases

  -----------------------------------------------------------------------
  Situation                           Required behavior
  ----------------------------------- -----------------------------------
  Keyword is empty                    Disable Copy and Open; show a
                                      helpful hint

  Selected operator has no value      Omit it from query and mark its
                                      input

  Same operator selected or entered   Join values with `OR` where valid;
  more than once                      otherwise warn

  Query is very long                  Show warning; allow the user to
                                      open it

  Special characters                  Encode URL correctly

  Non-Latin text                      Preserve readable preview and
                                      encode URL correctly

  JavaScript or storage is blocked    Core form and preview should work
                                      where possible; history and
                                      shareable links are unavailable

  Clipboard access is blocked         Show a clear copy failure state

  Browser popup/new-tab is blocked    Provide a clear fallback link or
                                      message
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 11. Responsive UX Requirements

The application uses one responsive page for mobile and desktop.

  -----------------------------------------------------------------------
  Area                    Mobile: under 640 px    Desktop: 1024 px and up
  ----------------------- ----------------------- -----------------------
  Layout                  Single column: form,    Two columns: form and
                          chips, preview          chips on left, sticky
                                                  preview on right

  Operator picker         Horizontally scrolling  Wrapped grid grouped by
                          chips; full-screen      category
                          sheet for full list     

  Actions                 Copy and Open controls  Actions beside the
                          pinned near the bottom  preview

  Input text              At least 16 px to       Standard accessible
                          prevent iOS zoom on     sizing
                          focus                   

  Tap targets             At least 44 × 44 px     At least 32 × 32 px
  -----------------------------------------------------------------------

The PRD does not prescribe the exact tablet breakpoint or visual
styling. Choose sensible intermediate responsive behavior without
changing the functional requirements.

------------------------------------------------------------------------

## 12. Accessibility and Quality

Target WCAG 2.1 AA.

Requirements:

-   Adequate text and control contrast.
-   Visible keyboard focus.
-   Full keyboard operation.
-   Every form field has a programmatic label.
-   Every operator chip has an accessible name and exposes its
    selected/on-off state.
-   Validation is communicated to assistive technology.
-   Respect reduced-motion preferences.
-   Respect device dark-mode preference when dark mode is implemented.
-   Avoid conveying state by color alone.
-   Maintain logical heading order and semantic controls.

Browser support:

-   Current Chrome, Safari, Firefox, and Edge.
-   Last two major versions of mobile Safari.
-   Last two major versions of Chrome for Android.

------------------------------------------------------------------------

## 13. Technical Architecture

### 13.1 Architecture Principles

-   Static website; no application server.
-   Query generation is a pure browser-side function.
-   No database.
-   No Google API key.
-   No server-side search.
-   Only the final user-requested query is sent to Google when the user
    opens it.
-   Operator catalog and presets are bundled JSON files.

### 13.2 Suggested Technology

  -----------------------------------------------------------------------
  Layer                   PRD choice              Cost target
  ----------------------- ----------------------- -----------------------
  Front end               React + TypeScript +    Free
                          Vite, or plain          
                          HTML/CSS/JavaScript     

  Styling                 Tailwind CSS            Free

  Data                    Bundled JSON for        Free
                          operators and presets   

  State                   React state; URL        Free
                          parameters for sharing; 
                          localStorage for        
                          history                 

  Hosting                 Cloudflare Pages,       Free tier
                          GitHub Pages, or        
                          Netlify free tier       

  Domain                  Host-provided free      Free without custom
                          subdomain; custom       domain
                          domain optional         

  Code and releases       GitHub and GitHub       Free tier
                          Actions                 

  Tests                   Vitest for query        Free
                          builder                 
  -----------------------------------------------------------------------

The PRD permits React/TypeScript/Vite or plain HTML/CSS/JavaScript. The
implementation team should choose one approach and use it consistently.
React + TypeScript + Vite is the documented primary option, not an
additional product requirement.

Free-tier limits and terms can change. Verify current hosting terms
before launch.

### 13.3 Key Architecture Decisions

1.  Implement one pure function named `buildQuery(options)` that
    transforms normalized form state into a query string.
2.  Keep `buildQuery` independent from UI components and browser side
    effects.
3.  Unit-test every supported operator and preset.
4.  Open Google using a normal URL of the form
    `https://www.google.com/search?q=` plus the encoded query and
    selected supported settings.
5.  Do not call Google's servers from the app itself.
6.  Do not include analytics or cookies in the MVP.
7.  Keep the shipped JavaScript under 150 KB as the performance budget.

### 13.4 Logical Components

A suggested logical separation (not a mandated exact folder structure):

-   **Application shell:** page layout and responsive composition.
-   **Search form:** keyword, exact phrase, exclusions.
-   **Operator picker:** groups, chips, operator-specific fields.
-   **Preset browser:** category navigation and preset selection.
-   **Query preview:** live output and syntax highlighting.
-   **Validation layer:** field and query warnings.
-   **Query builder:** pure query construction function.
-   **Google URL builder:** query encoding and search settings.
-   **Catalog data:** operator and preset JSON.
-   **Phase 2 local features:** history, shareable URL, explain mode,
    PWA behavior.

Keep data, query logic, and presentation separate.

------------------------------------------------------------------------

## 14. Query Builder Specification

### 14.1 Function Contract

Implement a deterministic, side-effect-free function:

``` ts
buildQuery(options): string
```

The exact TypeScript interface may be designed during implementation,
but it must represent:

-   Required keyword.
-   Optional exact phrase.
-   Optional excluded words.
-   Selected operators and their values.
-   Any supported multi-value operator inputs.
-   Match mode, if/when the power feature is implemented.

The function must not read the DOM, localStorage, URL, network, or
browser globals.

### 14.2 Query Construction Rules

-   Trim accidental leading/trailing whitespace from form values.
-   Preserve meaningful spaces inside phrases.
-   Quote exact phrases using Google phrase syntax.
-   Prefix excluded terms/sites with `-` according to the selected
    exclusion.
-   Render selected operators using their catalog syntax.
-   Omit selected operators that have no valid value; report the missing
    value through validation outside the pure builder or through a
    separately defined result model.
-   For multiple values of an operator, join with `OR` only where the
    operator's syntax supports it.
-   Preserve grouping parentheses for preset patterns.
-   Do not double-encode query text in the preview.
-   URL-encode only when creating the Google destination URL.

### 14.3 Separation of Responsibilities

Recommended separation:

-   `buildQuery`: form state → plain query text.
-   `validateQuery`: form state/query → validation messages and
    severity.
-   `buildGoogleUrl`: query + search settings → Google URL.
-   `serializeShareState` / `parseShareState`: phase 2 URL state
    handling.
-   `explainQuery`: phase 2 plain-language explanation.

This separation is intended to make each behavior independently
testable.

### 14.4 Query Correctness

-   Test every operator.
-   Test every preset.
-   Test combinations of operators.
-   Test empty and malformed values.
-   Test Unicode and reserved URL characters.
-   Test duplicate operator behavior.
-   Test query-length warning behavior.
-   Test Google URL parameter construction independently from query
    construction.

------------------------------------------------------------------------

## 15. Data Model Guidance

The PRD requires JSON-driven operator and preset data but does not
prescribe an exact schema. A practical schema should support:

### 15.1 Operator Record

-   Stable ID.
-   Display name.
-   Group/category.
-   Syntax token or pattern.
-   Description.
-   Example.
-   Whether a value is required.
-   Input type or value guidance, where relevant.
-   Whether multiple values are supported.
-   Whether the entry is an operator or an Answer Box query pattern.

### 15.2 Preset Record

-   Stable ID.
-   Display name.
-   Group/category.
-   Description or helper text.
-   Query template.
-   Required placeholders.
-   Safety classification, where relevant.
-   Whether the preset requires an own-site authorization reminder.

The JSON files must be validated by tests so malformed catalog entries
do not silently break the form.

------------------------------------------------------------------------

## 16. Privacy, Safety, Legal, and Ethics

### 16.1 Responsible-Use Notice

Show a notice on the first visit and in the footer. It must state that
the site is intended for:

-   Education.
-   Research.
-   Auditing websites the user owns or has written permission to test.

### 16.2 No Automated Searching

-   Never fetch Google result pages.
-   Never scrape or parse Google results.
-   Never run bulk searches.
-   Never execute searches automatically when a user changes a field.
-   Open Google only after the user explicitly chooses the Open action.

### 16.3 Privacy by Design

-   No account or sign-in.
-   No cookies in the MVP.
-   No server-side storage of queries.
-   No analytics in the MVP.
-   Query state remains in the browser.
-   Phase 2 history is local and clearable.
-   The hosting provider's server logs are the stated infrastructure
    exception; the privacy page must explain this.

### 16.4 Google Affiliation

-   State in the footer that Dorkify is independent and is not endorsed
    by Google.
-   Use the Google name only to describe the intended search
    destination.
-   Do not imply partnership or official affiliation.

### 16.5 Required Legal Pages

Provide:

-   Terms and Disclaimer page.
-   Privacy page.

The PRD recommends review by a legal professional before public launch.
This specification is not legal advice.

------------------------------------------------------------------------

## 17. Performance Requirements

-   Initial load under one second on a mid-range phone over 4G (product
    target).
-   Lighthouse performance score: 90 or higher.
-   Query preview update: under 100 ms.
-   JavaScript shipped: under 150 KB.
-   Avoid unnecessary dependencies and large UI libraries.
-   Keep the MVP static and lightweight.
-   Measure performance on every release.

The exact Lighthouse test device, network profile, and measurement
procedure should be documented by the implementation team for
repeatability.

------------------------------------------------------------------------

## 18. Testing Strategy

### 18.1 Unit Tests

Use Vitest for the query builder and related pure functions.

Test:

-   Every operator in the catalog.
-   Every preset in the preset catalog.
-   Operator combinations.
-   Exact phrase formatting.
-   Exclusion formatting.
-   OR grouping and parentheses.
-   Multiple values where supported.
-   Missing required values.
-   Duplicate operators.
-   Long-query warning threshold behavior.
-   Unicode and non-Latin text.
-   Special characters and URL encoding.
-   Search settings URL parameters.

### 18.2 UI and Accessibility Tests

Verify:

-   Required keyword validation.
-   Operator chip selected/unselected state.
-   Operator-specific input visibility.
-   Preset population.
-   Live preview updates.
-   Copy and Open disabled states.
-   Mobile operator sheet.
-   Responsive layout.
-   Keyboard navigation and visible focus.
-   Accessible names and selected states.
-   Reduced-motion behavior.
-   Dark-mode behavior when phase 2 is implemented.

Use axe or an equivalent accessibility checker.

### 18.3 Browser Compatibility

Run the agreed test suite on supported desktop browsers and supported
mobile browser versions.

### 18.4 Release Checks

-   Unit tests pass in CI.
-   Lighthouse performance target is met.
-   Accessibility target is met.
-   No critical axe issues.
-   Manual smoke test confirms query preview, copy, and Google
    navigation.
-   Re-check operator behavior against Google's current behavior before
    release.

------------------------------------------------------------------------

## 19. Success Metrics and Acceptance Criteria

The MVP is successful when it is fast, correct, accessible, free to run,
and first-time users can create a working query without assistance.

  -----------------------------------------------------------------------
  Metric                  Target                  Measurement
  ----------------------- ----------------------- -----------------------
  Time to first working   Under 30 seconds        Test with 5 first-time
  query                                           users

  Mobile performance      Lighthouse score ≥ 90   Lighthouse on every
                                                  release

  Accessibility           Lighthouse score ≥ 95;  Lighthouse and axe
                          no critical axe issues  

  Query correctness       Every operator and      Vitest in CI
                          preset covered by       
                          passing unit tests      

  Running cost            \$0 per month           Hosting dashboard
  -----------------------------------------------------------------------

### MVP Acceptance Checklist

-   [ ] User can enter a required keyword.
-   [ ] User can add an exact phrase and excluded words.
-   [ ] User can select and deselect operator chips.
-   [ ] Operators requiring values expose the appropriate input.
-   [ ] Query preview updates in under 100 ms.
-   [ ] Preview highlights operators.
-   [ ] Invalid or missing values are clearly indicated.
-   [ ] Copy query copies plain query text.
-   [ ] Open in Google opens a correctly encoded URL in a new tab.
-   [ ] Copy and Open are disabled when the keyword is empty.
-   [ ] Long queries show a warning but can still be opened.
-   [ ] Presets fill the form correctly.
-   [ ] Own-site exposure presets require a domain and show an
    authorization reminder.
-   [ ] Mobile layout works at 360 px width.
-   [ ] Desktop layout uses a two-column composition with a sticky
    preview.
-   [ ] No backend, database, account, analytics, or Google API is
    required.
-   [ ] Terms/Disclaimer and Privacy pages are present before public
    launch.
-   [ ] Operator and preset tests pass.
-   [ ] Performance and accessibility targets are checked.

------------------------------------------------------------------------

## 20. Roadmap and Release Gates

### Phase 1 --- MVP

Includes:

-   Form.
-   Operator chips.
-   Live preview.
-   Copy and Open actions.
-   Validation.
-   Presets.

**Gate 1:** Every target in the success metrics table must be met before
moving to the next phase.

### Phase 2 --- v1.1

Includes:

-   Shareable links.
-   Local history (last 20 queries, clearable).
-   Explain this query.
-   Dark mode.
-   Installable PWA.

**Gate 2:** Continue to meet the success targets with phase 2 features
added.

### Phase 3 --- v2

Includes:

-   More UI languages.
-   Other search engines.

Other search engines are a future direction, not part of the MVP. Their
query syntax and URL behavior will need separate support rather than
assuming Google operators work unchanged.

------------------------------------------------------------------------

## 21. Open Product Decisions

The source PRD leaves these questions unresolved. Do not invent final
decisions without product-owner approval.

1.  What is the final product name, and which free subdomain will it
    use?
2.  Will the code be a public GitHub repository to support GitHub Pages
    and GitHub Actions?
3.  Will launch UI language be English only, or include Indonesian from
    the start?
4.  Will anonymous usage counts be collected with a free
    privacy-friendly tool, or will there be no usage tracking at all?
    The MVP baseline is no analytics.
5.  Are own-site exposure checks sufficient for the security-related
    scope, or should presets remain education-only?
6.  Which implementation option will be selected: React + TypeScript +
    Vite or plain HTML/CSS/JavaScript?
7.  What exact country and language options should be offered in Search
    Settings?
8.  What visual design system and brand identity should be used? The
    source PRD does not specify colors, typography, or a final visual
    style.

------------------------------------------------------------------------

## 22. Instructions for AI Coding Agents

When implementing this specification:

1.  Treat this document as the product contract. Do not silently remove
    requirements.
2.  Build Phase 1 first. Do not let P1/P2 features delay a complete MVP.
3.  Keep the app static and browser-only. Do not add a backend,
    database, authentication, paid API, analytics, or tracking.
4.  Do not scrape, fetch, or automate Google searches. The only external
    navigation is the user's explicit Open in Google action.
5.  Keep operator and preset definitions in JSON data files.
6.  Keep query construction in a pure, independently tested
    `buildQuery(options)` function.
7.  Keep query text separate from Google URL settings.
8.  Use safe, accessible, responsive UI patterns and meet the stated
    mobile tap-target and input-size requirements.
9.  Implement the responsible-use notice and own-site exposure
    safeguards exactly as described.
10. Do not create presets targeting credentials, cameras, private
    records, or private individuals.
11. Do not claim an operator is guaranteed to work; Google behavior can
    change. Re-check the catalog before releases.
12. If a requirement is ambiguous, record the ambiguity and ask for a
    decision rather than inventing product behavior.
13. Do not mark a phase complete until its acceptance criteria and
    release gate have been verified.

------------------------------------------------------------------------

## 23. Source Traceability

This specification is derived from the supplied **PRD: Google Dorking
Helper Website**, dated November 29, 2026.

  -----------------------------------------------------------------------
  Specification section               Source PRD pages
  ----------------------------------- -----------------------------------
  Overview, goals, non-goals          1

  Target users, core features         2--3

  Operator catalog                    3--5

  Search settings and quick-picks     5--6

  Power features and Study/Research   6--7
  presets                             

  Shopping, Careers, Developers,      7--9
  Travel, SEO and own-site presets    

  User flows, edge cases, responsive  9--10
  UX                                  

  Accessibility, architecture and     10--11
  technical stack                     

  Safety, privacy, success metrics    11--13
  and roadmap                         
  -----------------------------------------------------------------------

**Interpretation note:** Requirements explicitly stated in the PRD are
preserved as product requirements. Where the PRD does not define
implementation-level details (for example, exact TypeScript interfaces,
JSON schema, visual styling, or intermediate breakpoints), this document
labels them as implementation guidance or open decisions rather than
presenting them as source facts.
