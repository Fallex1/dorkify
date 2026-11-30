# Architecture Overview: Dorkify

## 1. System Context & Core Principles

Dorkify is a 100% client-side, zero-backend web application designed to construct advanced Google search queries ("dorks") through an accessible, mobile-first user interface. 

### Architectural Principles
* **Zero-Cost Infrastructure:** The application is deployed as a static bundle on free-tier hosting (Cloudflare Pages, GitHub Pages, or Netlify). No backend servers, databases, or paid third-party APIs are utilized.
* **Privacy by Design:** All form processing, query assembly, and history storage occur strictly within the user's browser. No telemetry, cookies, or personal data leave the client.
* **Pure Functional Core:** Query generation is isolated in a framework-agnostic pure function (`buildQuery`), decoupling business logic and Google operator syntax rules from the React UI layer.
* **Data-Driven Configuration:** Operators, quick-picks, search settings, and presets are defined in static JSON catalogs, enabling community contributions and operator updates without modifying application code.

---

## 2. High-Level System Diagram

```
+-------------------------------------------------------------------+
|                        Static Edge Host                           |
|          (Cloudflare Pages / GitHub Pages / Netlify)              |
+-------------------------------------------------------------------+
                                  |
                        1. Initial Asset Load
                       (< 150 KB JS Bundle + JSON)
                                  v
+-------------------------------------------------------------------+
|                     Client Browser Environment                    |
|                                                                   |
|  +-----------------------+           +-------------------------+  |
|  |   Static Catalogs     |           |      Browser Storage    |  |
|  |  - operators.json     |           |  - localStorage (Hist.) |  |
|  |  - presets.json       |           |  - URL SearchParams     |  |
|  +-----------------------+           +-------------------------+  |
|              |                                    ^               |
|              v                                    |               |
|  +-------------------------------------------------------------+  |
|  |                     React UI & State Layer                  |  |
|  |  [Search Form] <---> [Operator Chips] <---> [Raw Editor]    |  |
|  +-------------------------------------------------------------+  |
|              |                                    ^               |
|    2. FormState Object                 3. BuiltQuery & Warnings   |
|              v                                    |               |
|  +-------------------------------------------------------------+  |
|  |                 Core Engine: buildQuery()                   |  |
|  |       Pure Function: Validating, Escaping & Assembling      |  |
|  +-------------------------------------------------------------+  |
|                                  |                                |
+----------------------------------|--------------------------------+
                                   |
                         4. User Triggers Action
                        (window.open / <a target="_blank">)
                                   v
+-------------------------------------------------------------------+
|                       Google Search (External)                    |
|             https://www.google.com/search?q=<encoded>             |
+-------------------------------------------------------------------+
```

---

## 3. Technology Stack

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Framework** | React 18+ with TypeScript | Strong typing for complex query states and operator schemas; component reusability across desktop/mobile views. |
| **Build Tool** | Vite | Fast HMR, native TypeScript support, aggressive tree-shaking, and asset bundling to meet the `< 150 KB` JS budget. |
| **Styling** | Tailwind CSS | Utility-first CSS with minimal runtime overhead, built-in dark mode (`media`/`class`), and mobile-first breakpoints. |
| **Testing** | Vitest + Testing Library | Sub-millisecond unit test execution for `buildQuery()` permutations and operator regression suites. |
| **CI/CD** | GitHub Actions | Automated linting, Vitest execution, Lighthouse CI performance checks, and static deployment on push. |
| **PWA (Phase 2)** | `vite-plugin-pwa` (Workbox) | Service worker generation for offline capability and home-screen installation. |

---

## 4. Directory Structure

```text
dorkify/
├── .github/
│   └── workflows/
│       └── ci-deploy.yml        # Vitest, Lighthouse budget check, and deploy
├── public/
│   ├── manifest.json            # PWA manifest (Phase 2)
│   └── icons/                   # App icons and favicons
├── src/
│   ├── data/                    # Data-driven JSON catalogs
│   │   ├── operators.json       # Operator definitions, groups, and syntax rules
│   │   ├── presets.json         # Categorized one-tap recipes
│   │   ├── quickPicks.json      # Domain, document, and data type shortcuts
│   │   └── searchSettings.json  # Google URL parameters (tbm, tbs, lr, cr, hl)
│   ├── engine/                  # Pure TypeScript business logic (No React)
│   │   ├── buildQuery.ts        # Core query assembler & URL generator
│   │   ├── parseQuery.ts        # Bidirectional raw text parser (Power feature)
│   │   ├── explainQuery.ts      # Plain-language AST/token explainer (Phase 2)
│   │   ├── validator.ts         # Word count (~32 limit), duplicates, empty checks
│   │   └── buildQuery.test.ts   # Exhaustive unit tests against all catalogs
│   ├── state/                   # State management & persistence
│   │   ├── useQueryState.ts     # Main reducer/hook managing FormState
│   │   ├── urlSync.ts           # Base64/URLSearchParams state serialization (Phase 2)
│   │   └── storage.ts           # Safe localStorage wrapper for 20-item history
│   ├── components/
│   │   ├── layout/              # Responsive 1-col mobile / 2-col desktop shells
│   │   ├── form/                # Keyword inputs, match mode, exclude lists
│   │   ├── operators/           # Horizontally scrolling chips & desktop grid
│   │   ├── preview/             # Live syntax-highlighted box, warnings, actions
│   │   ├── modals/              # Preset browser, Learn mode cheat sheet, Legal
│   │   └── ui/                  # Accessible primitives (44px mobile tap targets)
│   ├── types/
│   │   └── schema.ts            # TypeScript interfaces for State & JSON catalogs
│   ├── App.tsx                  # Root application shell
│   └── main.tsx                 # Entry point
├── index.html                   # Minimal HTML shell with inline critical CSS
├── tailwind.config.js           # Custom theme, contrast tokens, reduced-motion
└── vite.config.ts               # Build config & bundle size limits
```

---

## 5. Core Data Models (`src/types/schema.ts`)

### 5.1 Form State Representation
The entire application state is encapsulated in a serializable `FormState` object. This allows trivial URL serialization, JSON import/export, and deterministic testing.

```typescript
export type MatchMode = 'ALL' | 'ANY';

export interface ActiveOperator {
  id: string;              // References OperatorDefinition.id (e.g., 'site', 'filetype')
  values: string[];        // Multiple values supported (auto-joined with OR)
}

export interface SearchSettingsState {
  resultType?: string;     // e.g., 'udm=14', 'tbm=isch'
  timeRange?: string;      // e.g., 'tbs=qdr:w'
  verbatim?: boolean;      // 'tbs=li:1'
  resultLanguage?: string; // e.g., 'lr=lang_en'
  resultCountry?: string;  // e.g., 'cr=countryID'
  uiLanguage?: string;     // e.g., 'hl=id'
  safeSearch?: boolean;    // 'safe=active'
}

export interface FormState {
  keywords: string;
  matchMode: MatchMode;
  exactPhrase: string;
  excludeWords: string[];
  excludeSites: string[];
  operators: ActiveOperator[];
  settings: SearchSettingsState;
  activePresetId?: string; // Tracks if an "Own-site exposure" disclaimer is required
}
```

### 5.2 Query Engine Output
```typescript
export interface ValidationWarning {
  code: 'EMPTY_QUERY' | 'WORD_LIMIT_EXCEEDED' | 'EMPTY_OPERATOR_VALUE' | 'DUPLICATE_OPERATOR';
  message: string;
  severity: 'error' | 'warning' | 'info';
  targetField?: string;
}

export interface QueryToken {
  type: 'keyword' | 'operator' | 'logic' | 'phrase' | 'exclusion';
  raw: string;
  explanation?: string;    // Used by "Explain this query" feature
}

export interface BuiltQueryResult {
  rawQuery: string;        // Human-readable query for live preview
  googleUrl: string;       // Fully encoded https://www.google.com/search?q=...
  tokens: QueryToken[];    // Tokenized output for syntax highlighting & explanations
  wordCount: number;       // Tracked against Google's ~32-word limit
  warnings: ValidationWarning[];
  isValid: boolean;        // Determines if Copy/Open buttons are enabled
}
```

---

## 6. Core Engine Design (`src/engine/`)

### 6.1 `buildQuery(state: FormState): BuiltQueryResult`
`buildQuery` executes synchronously in `< 5ms` (well under the `100ms` UI requirement) on every state mutation:

1. **Keyword & Match Mode Processing:**
   * Splits `state.keywords` by whitespace.
   * If `matchMode === 'ANY'` and multiple terms exist, wraps them in parentheses joined by `OR`: `(term1 OR term2)`.
2. **Exact Phrase & Exclusions:**
   * Wraps `state.exactPhrase` in double quotes (`"..."`), stripping internal unescaped quotes.
   * Maps `excludeWords` to `-word` (or `-"multi word"`) and `excludeSites` to `-site:domain.com`.
3. **Operator Assembly & Multi-Value Grouping:**
   * Iterates through `state.operators`.
   * Ignores operators with empty `values` arrays, emitting an `EMPTY_OPERATOR_VALUE` UI hint so the input is highlighted without breaking the query.
   * **Multi-value OR joining:** If an operator supports multiple values (e.g., `filetype: ['pdf', 'docx']` or `site: ['.gov', '.edu']`), formats them as `(filetype:pdf OR filetype:docx)`.
   * **Special Syntax Handling:** Handles non-colon patterns from `operators.json`, such as `AROUND(n)`, numeric ranges (`min..max`), and Answer Box templates (`define:`, `weather`).
4. **Validation Pass:**
   * Checks if the resulting query string is empty (`isValid = false`).
   * Counts space-delimited tokens; if `wordCount > 32`, appends a non-blocking `WORD_LIMIT_EXCEEDED` warning.
5. **URL Construction:**
   * Encodes `rawQuery` using `encodeURIComponent()`.
   * Appends active `SearchSettingsState` parameters (e.g., `&udm=14&tbs=li:1`) to `https://www.google.com/search?q=`.

### 6.2 Bidirectional Raw Editor (`parseQuery.ts`)
To support the **Raw Editor** power feature without desynchronizing the UI:
* **Form $\rightarrow$ Text:** `buildQuery` generates `rawQuery`.
* **Text $\rightarrow$ Form:** When a user types directly into the raw editor, a lightweight regex/lexer tokenizer parses recognized operators (`site:`, `filetype:`, `-`, `"..."`, `OR`) back into `FormState`. Unrecognized or complex nested boolean expressions are preserved in the raw text buffer until reset.

---

## 7. Responsive UX & Accessibility Architecture

### 7.1 Layout Strategy
A single responsive React tree adapts via CSS Grid/Flexbox breakpoints rather than conditional JS user-agent sniffing:
* **Mobile (`< 640px`):**
  * Single-column vertical flow: `Form -> Horizontal Scrollable Operator Chips -> Live Preview`.
  * **Sticky Action Bar:** `Copy` and `Open in Google` buttons are pinned to `bottom: 0` with `env(safe-area-inset-bottom)` padding.
  * **Full-Screen Sheet:** Tapping "All Operators" opens an accessible modal sheet to avoid endless horizontal scrolling.
  * **iOS Zoom Prevention:** All `<input>` and `<select>` elements enforce `font-size: 16px` (`text-base`).
  * **Touch Targets:** Minimum `44px x 44px` hit areas on all chips and buttons.
* **Desktop (`>= 1024px`):**
  * Two-column grid (`grid-template-columns: 1.4fr 1fr`).
  * Left pane houses the form and wrapped category grids of operator chips; right pane houses a `position: sticky` preview card with inline action buttons and keyboard shortcut hints (`Enter` to search, `Cmd/Ctrl + Shift + C` to copy).

### 7.2 Accessibility (WCAG 2.1 AA)
* **Chip Semantics:** Operator chips render as `<button type="button" aria-pressed={isActive}>`, providing clear on/off announcements for screen readers.
* **Live Preview Announcements:** The query preview container uses `aria-live="polite"` with debounced screen-reader updates so typing does not flood assistive technology.
* **Motion & Theme:** Uses Tailwind's `motion-reduce:` variants and CSS `prefers-color-scheme` variables initialized via a tiny blocking script in `<head>` to prevent dark-mode flash (FOUC).

---

## 8. Performance & Storage Strategy

### 8.1 Meeting the `< 1s` Load & `< 150 KB` JS Budget
* **Zero Heavy Dependencies:** No UI component libraries (e.g., MUI, Chakra), no state libraries (e.g., Redux), and no runtime CSS-in-JS. Custom accessible primitives are built directly with semantic HTML and Tailwind.
* **Tree-Shaken Icons:** Only required SVG icons (e.g., `lucide-react` individual imports or inline SVG sprites) are bundled.
* **Static JSON Bundling:** `operators.json` and `presets.json` (~15 KB total) are imported directly so Vite bundles them into the main chunk, avoiding secondary network waterfalls on 4G connections.

### 8.2 Graceful Degradation (Storage & JS Blocked)
* **Safe Storage Wrapper (`storage.ts`):** All reads/writes to `localStorage` (used for the 20-item local history) are wrapped in `try/catch` blocks. If the user is in strict private browsing or blocks storage, history features silently degrade without crashing React.
* **Shareable URLs (`urlSync.ts`):** Form state is serialized into URL query parameters (`?s=...`) using `history.replaceState` to avoid polluting the browser's Back button stack while allowing instant bookmarking and link sharing.

---

## 9. Security, Ethics & Compliance Guardrails

1. **No Server-Side Execution:** Because Dorkify never proxies requests to Google, it cannot be abused as an automated scraping or DDoS vector.
2. **Scoped Security Presets:** Presets under the `"Own-site exposure check"` category enforce a required `{domain}` input field and trigger a persistent inline banner reminding the user to only audit domains they own or have explicit written authorization to test.
3. **XSS Prevention:** User inputs in the syntax-highlighted preview and "Explain this query" breakdown are rendered strictly as React text nodes (`<span>{token.raw}</span>`)—never via `dangerouslySetInnerHTML`.
4. **External Link Safety:** The "Open in Google" anchor uses `target="_blank" rel="noopener noreferrer"` to prevent reverse tabnabbing.
```

I have created `ARCHITECTURE.md` covering the system diagram, directory layout, TypeScript data schemas, `buildQuery()` engine logic, responsive/accessibility design, performance budgets, and safety guardrails from the PRD. Let me know if you would like to expand any specific section, such as the JSON schemas for `operators.json` and `presets.json`, or dive into the implementation.