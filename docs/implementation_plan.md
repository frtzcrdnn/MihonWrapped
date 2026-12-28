# Mihon Wrapped — Technical Blueprint & 4-Phase Learning Plan

## Goal Description
Build **Mihon Wrapped**, a 100% client-side web application built with **HTML5, CSS3, Vanilla JavaScript (ES Modules), and Vite**. Users import a Mihon backup file (`.tachibk`), inspect reading analytics scoped by **Year (defaulting to the latest active year)** or **All Time**, select their **Best Read Manhwa** (with custom local cover upload or a typographic fallback), and export a crisp **$1080 \times 1920\text{ px}$ (9:16) Story PNG** using **`@zumer/snapdom`**.

---

## User Review Required

> [!IMPORTANT]
> **Vite Entry Point (`src/index.html` vs. Root `index.html`)**
> Your workspace currently has an empty [index.html](file:///E:/downloads/UPLB/Projects/Mihon/src/index.html) inside `src/`. By default, Vite looks for `index.html` at the repository root. You have two clean options when starting Phase 1:
> 1. **Recommended:** Add a minimal `vite.config.js` with `root: 'src'` and `build: { outDir: '../dist', emptyOutDir: true }` so `src/index.html` stays right where it is.
> 2. Alternatively, move `index.html` to the root folder.

> [!IMPORTANT]
> **Mihon Data Model Nuance: `BackupChapter` vs. `BackupHistory`**
> In Mihon's protobuf schema, `read` status lives on `BackupChapter` (`chapters`), while `lastRead` (Unix epoch **milliseconds**) and `readDuration` (**milliseconds**) live on `BackupHistory` (`history`), joined by chapter `url`.
> - Chapters manually marked as read without opening the reader have `chapter.read === true`, **no** matching `BackupHistory` entry (or `readDuration === 0`), and no `lastRead` timestamp.
> - **Design decision:** In **All Time** mode, count all chapters where `chapter.read === true` (and also include any `history` entries whose `lastRead > 0` if a chapter entry is missing). In **Year** mode (e.g., `2026`), only chapters with a `lastRead` timestamp inside that calendar year can be attributed to that year—surface a small note in the UI (e.g., *"X manually marked chapters without dates are included in All Time"*).

> [!WARNING]
> **SnapDOM Capture with CSS `transform: scale(...)` & Web Fonts**
> Scaling down the $1080 \times 1920\text{ px}$ card via `transform: scale(...)` for screen preview can cause exported PNGs to inherit the scaled-down size if captured directly from the transformed wrapper.
> - **Solution:** Keep the `#story-card` element itself at native `width: 1080px; height: 1920px;` inside a preview wrapper that applies `transform: scale(...)`, and either temporarily reset the transform / clone off-screen or capture an unscaled export container via `snapdom.download()`. Also await `document.fonts.ready` before capturing and prefer system fonts or local `@font-face` WOFF2 assets so SVG `<foreignObject>` embeds fonts cleanly.

---

## Architecture & Data Flow

```mermaid
flowchart LR
    A[".tachibk File Input"] -->|"ArrayBuffer"| B["src/parser/backupParser.js\nDecompressionStream('gzip')\n+ protobufjs"]
    M["src/data/mockData.js\n(Phase 2-3 stand-in)"] -.->|"Same normalized shape"| C
    B -->|"Normalized Library JSON"| C["src/analytics/stats.js\nPure functions:\nfilterByYear, totals,\nactiveMonth, topGenre, rankManhwa"]
    C -->|"Computed Metrics"| D["src/ui/dashboard.js\nYear/All-Time selector,\nStats summary, Manhwa Picker,\nCustom Cover upload"]
    D -->|"Live DOM state"| E["#story-card (1080x1920)\nMinimalist Matte Dark Layout"]
    E -->|"@zumer/snapdom"| F["src/export/storyExport.js\nsnapdom.download / toBlob\n9:16 PNG"]
```

### Visual Design System (Minimalist Modern Dark, Zero Gradients)
Per your design direction, the UI and 9:16 Story Card avoid gradients and neon/vibrant colors in favor of high-contrast matte typography:
* **Canvas Background:** `#0A0A0C` (Matte Obsidian)
* **Card / Panel Surface:** `#131316` with `1px solid #26262C` hairline borders
* **Primary Text:** `#F4F4F5` (Crisp Off-White)
* **Secondary / Label Text:** `#94949E` (Muted Slate, uppercase tracked labels)
* **Single Restrained Accent:** `#E4E4E7` (High-contrast silver/white rule lines & active pill borders) or a muted cool slate `#CBD5E1` for the #1 stat callout.
* **9:16 Story Card Safe Zones ($1080 \times 1920\text{ px}$):**
  * Top safe margin: `padding-top: 260px` (clears IG/FB username & story progress bars)
  * Bottom safe margin: `padding-bottom: 280px` (clears reply bar & send/share controls)
  * Horizontal margin: `padding-inline: 88px`

---

## Proposed Changes (Organized by Component & Phase)

### 1. Project Tooling & Configuration (Phase 1 Setup)

#### [NEW] [package.json](file:///E:/downloads/UPLB/Projects/Mihon/package.json)
Minimal npm manifest with Vite for dev/build, `@zumer/snapdom` for Phase 3 PNG export, and `protobufjs` for Phase 4 binary decoding.
```json
{
  "name": "mihon-wrapped",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@zumer/snapdom": "^1.0.0",
    "protobufjs": "^7.4.0"
  },
  "devDependencies": {
    "vite": "^6.0.0"
  }
}
```
*(Install latest versions via `npm install -D vite` and `npm install @zumer/snapdom protobufjs` when starting.)*

#### [NEW] [vite.config.js](file:///E:/downloads/UPLB/Projects/Mihon/vite.config.js)
Points Vite to `src/` so [index.html](file:///E:/downloads/UPLB/Projects/Mihon/src/index.html) works without moving files.
```js
import { defineConfig } from 'vite';

export default defineConfig({
  root: 'src',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
});
```

---

### 2. Static Layout & 9:16 Story Card (Phase 1)

#### [MODIFY] [index.html](file:///E:/downloads/UPLB/Projects/Mihon/src/index.html)
Semantic HTML5 split into two main regions on desktop (stacked on mobile):
1. **Control & Analytics Panel (`.workspace-panel`)**:
   - File upload dropzone / `<input type="file" accept=".tachibk,.proto.gz">` with a short checklist reminding users of the 5 Mihon backup checkboxes (*History, Tracking, Chapters, Library entries, All read entries*).
   - Scope control (`<select id="year-filter">` with active years + `"all"` for All Time).
   - 4-card stats grid (`Total Chapters`, `Reading Time`, `Most Active Month`, `Top Genre`).
   - Best Read Manhwa picker (`<ul id="manhwa-picker">`) + Custom Cover `<input type="file" accept="image/*">` + Export PNG button (`#export-png-btn`).
2. **Story Card Preview Stage (`.preview-stage`)**:
   - Outer `.preview-viewport` sized to fit the screen (e.g., `360px × 640px` using CSS `--preview-scale: calc(360 / 1080)`).
   - Inner `#story-card` fixed at exact `1080px × 1920px` with `transform: scale(var(--preview-scale))` and `transform-origin: top left`.
   - Inside `#story-card`: header (`MIHON WRAPPED • 2026`), Best Read Manhwa hero block (cover image `<img>` OR typographic fallback `.cover-fallback` showing title + author + chapter badge), and a clean 2×2 architectural grid for the 4 stats.

#### [MODIFY] [style.css](file:///E:/downloads/UPLB/Projects/Mihon/src/style.css)
CSS custom properties, responsive Grid/Flexbox shell, and fixed-pixel Story Card typography (`tabular-nums` for numbers, `1px` structural dividers, zero gradients):
```css
:root {
  --bg-page: #0a0a0c;
  --bg-surface: #131316;
  --border-subtle: #26262c;
  --text-primary: #f4f4f5;
  --text-muted: #94949e;
  --card-width: 1080px;
  --card-height: 1920px;
  --preview-scale: 0.32;
}

.preview-viewport {
  width: calc(var(--card-width) * var(--preview-scale));
  height: calc(var(--card-height) * var(--preview-scale));
  overflow: hidden;
  border: 1px solid var(--border-subtle);
}

.story-card {
  width: var(--card-width);
  height: var(--card-height);
  padding: 260px 88px 280px; /* IG/FB Story safe zones */
  background-color: var(--bg-page);
  color: var(--text-primary);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transform: scale(var(--preview-scale));
  transform-origin: top left;
}
```

---

### 3. Normalized Data Contract & Analytics Engine (Phase 2)

Defining a **single clean JS data shape** lets Phase 2 (`mockData.js`) and Phase 4 (`backupParser.js`) swap seamlessly without touching analytics or UI code.

#### [NEW] [mockData.js](file:///E:/downloads/UPLB/Projects/Mihon/src/data/mockData.js)
Normalized library array representing 4–5 manhwa, explicitly including edge cases (`readDuration: 0`, `lastRead: null`, messy genre casing like `"Sci-Fi"` vs `" sci fi "`, multi-year timestamps):
```js
/**
 * Normalized shape returned by both mockData.js (Phase 2) and backupParser.js (Phase 4).
 * @typedef {Object} NormalizedChapter
 * @property {string} url
 * @property {string} name
 * @property {boolean} read
 * @property {number|null} lastRead       - Epoch ms from BackupHistory, or null if manually marked read
 * @property {number} readDuration        - Milliseconds spent reading (0 if unknown)
 */

/**
 * @typedef {Object} NormalizedManga
 * @property {string} id                  - `${source}_${url}`
 * @property {string} title
 * @property {string} author
 * @property {string[]} genres            - Raw genre tags from extension
 * @property {string} thumbnailUrl
 * @property {NormalizedChapter[]} chapters
 */
```

#### [NEW] [stats.js](file:///E:/downloads/UPLB/Projects/Mihon/src/analytics/stats.js)
Pure functions with zero DOM access (`import`/`export` only).

**Pseudocode you will implement in Phase 2:**
```text
FUNCTION getAvailableYears(library):
  1. Create an empty Set for years.
  2. Loop through each manga -> each chapter:
     - If chapter.lastRead is a valid positive number:
       - Convert to Date(chapter.lastRead).getFullYear() and add to Set.
  3. Convert Set to Array, sort descending (newest year first, e.g., [2026, 2025]).
  4. Return sorted years array.

FUNCTION filterLibraryByScope(library, scope):
  // scope is either 'all' or a number like 2026
  1. If scope === 'all':
     - Return library with chapters filtered to chapter.read === true OR chapter.lastRead > 0.
  2. Else (specific year):
     - For each manga, keep only chapters where:
       chapter.lastRead !== null AND new Date(chapter.lastRead).getFullYear() === Number(scope).
     - Exclude manga that have 0 matching chapters in that year.

FUNCTION normalizeGenre(rawTag):
  1. Trim whitespace and lowercase.
  2. Collapse multiple spaces / hyphens into a consistent comparison key (e.g. "sci fi" & "Sci-Fi" -> "sci-fi"), or normalize punctuation while keeping a clean display label.
  3. Return empty string if blank.

FUNCTION computeWrappedStats(library, scope):
  1. scopedManga = filterLibraryByScope(library, scope)
  2. totalChapters = sum of scopedManga[i].chapters.length
  3. totalReadMs = sum of chapter.readDuration (treat missing/NaN as 0)
  4. Format totalReadMs into { hours, minutes, formatted }
  5. Group dated chapters by "YYYY-MM" (or month index 0..11 within selected year) -> find month with highest count -> mostActiveMonth
  6. For each manga in scopedManga with >= 1 read chapter:
     - Deduplicate its normalized genres using a Set (so one manga with both "Action" and "action " counts once, or weight by chapters read — choose one rule consistently and document it!)
     - Tally counts across manga -> find highest-count genre -> topGenre
  7. Rank scopedManga by chaptersRead descending (tie-break by readDuration descending) -> rankedManhwa
  8. Return { scope, totalChapters, readingTime, mostActiveMonth, topGenre, rankedManhwa }
```

---

### 4. Interactive UI & SnapDOM PNG Export (Phase 3)

#### [NEW] [state.js](file:///E:/downloads/UPLB/Projects/Mihon/src/ui/state.js)
Small plain-JS state container holding `rawLibrary`, `selectedScope` (`latestYear` or `'all'`), `selectedMangaId`, and `customCoverDataUrl` (`null` or uploaded Data URL / Object URL).

#### [NEW] [dashboard.js](file:///E:/downloads/UPLB/Projects/Mihon/src/ui/dashboard.js)
DOM event wiring & rendering functions (`textContent` only—never `innerHTML` with untrusted backup titles/genres to prevent XSS!):
- Populates `#year-filter` from `getAvailableYears(library)` + `"All Time"`, defaulting to `years[0] ?? 'all'`.
- Renders the 4 dashboard metric cards and updates `#story-card` text nodes.
- Renders clickable Best Read Manhwa list items; clicking one sets `selectedMangaId` and updates the Story Card's title, chapter count, and cover.
- Handles custom cover upload via `FileReader.readAsDataURL(file)` (safe for SVG `<foreignObject>` inlining without CORS taint) and clears back to the **typographic fallback** when removed or when external cover fails `onerror`.

#### [NEW] [storyExport.js](file:///E:/downloads/UPLB/Projects/Mihon/src/export/storyExport.js)
Uses `@zumer/snapdom` to export the exact $1080 \times 1920\text{ px}$ card without capturing the preview scale transform.

**Reference snippet & pseudocode for SnapDOM export:**
```js
import { snapdom } from '@zumer/snapdom';

/**
 * Exports #story-card as a crisp 1080x1920 PNG via SnapDOM.
 * Pseudocode:
 * 1. Disable export button & show "Exporting..." status.
 * 2. Wait for `await document.fonts.ready` so custom/system fonts measure accurately.
 * 3. Clone `#story-card` into an off-screen host container with `transform: none`
 *    (or temporarily set `--preview-scale: 1` on a dedicated off-screen export node)
 *    so SnapDOM captures true 1080x1920 dimensions.
 * 4. Call `await snapdom.download(exportNode, { format: 'png', filename: 'mihon-wrapped-2026' })`.
 * 5. Clean up the temporary node and restore button state in `finally`.
 */
```

#### [NEW] [main.js](file:///E:/downloads/UPLB/Projects/Mihon/src/main.js)
Entry module imported by `<script type="module" src="./main.js"></script>` in `src/index.html`. Initially loads `mockData` (Phases 2–3), then swaps/adds the `.tachibk` file input listener in Phase 4.

---

### 5. Real `.tachibk` Gzip + Protobuf Parser (Phase 4)

#### [NEW] [mihon_backup.proto](file:///E:/downloads/UPLB/Projects/Mihon/src/parser/mihon_backup.proto)
Minimal subset of Mihon's protobuf schema covering the required fields (verified against Mihon's `@ProtoNumber` annotations; verify with a real `.tachibk` file from your Mihon app during Phase 4):
```protobuf
syntax = "proto2";

message Backup {
  repeated BackupManga backupManga = 1;
}

message BackupManga {
  required int64 source = 1;
  required string url = 2;
  optional string title = 3;
  optional string artist = 4;
  optional string author = 5;
  repeated string genre = 7;
  optional string thumbnailUrl = 9;
  repeated BackupChapter chapters = 16;
  repeated BackupHistory history = 104;
}

message BackupChapter {
  required string url = 1;
  required string name = 2;
  optional bool read = 4;
  optional float chapterNumber = 9;
}

message BackupHistory {
  required string url = 1;
  required int64 lastRead = 2;
  optional int64 readDuration = 3;
}
```

#### [NEW] [backupParser.js](file:///E:/downloads/UPLB/Projects/Mihon/src/parser/backupParser.js)
**Pseudocode for `.tachibk` parsing:**
```text
ASYNC FUNCTION parseTachibkFile(file):
  1. Validate file extension (.tachibk or .proto.gz) and non-empty size.
  2. Read gzipped bytes as a stream:
     - Check browser support for `DecompressionStream`.
     - Pipe `file.stream()` through `new DecompressionStream('gzip')`.
     - Collect decompressed bytes via `await new Response(decompressedStream).arrayBuffer()` -> `new Uint8Array(buffer)`.
  3. Load `mihon_backup.proto` using `protobufjs` (`protobuf.parse(protoSource).root` or `protobuf.load(...)`).
  4. Look up `Backup` message type and call `Backup.decode(uint8Array)`.
  5. Convert decoded message with `Backup.toObject(decoded, { longs: Number, defaults: true })`.
  6. Normalize each `BackupManga`:
     - Build a `Map<chapterUrl, BackupHistory>` from `manga.history`.
     - Map each `BackupChapter` by looking up matching history via `chapter.url`.
     - If a history entry exists for a URL not present in `manga.chapters`, optionally synthesize a chapter entry so reading time/dates aren't lost.
  7. Return `NormalizedManga[]` matching `mockData.js`.
```

---

## Learn-as-You-Build Roadmap (Anti-Vibe-Coding Checkpoints)

| Phase | Target Files | Concepts Practiced | Gate / `console.log` Check | Suggested Commit |
| :--- | :--- | :--- | :--- | :--- |
| **1. Static Story Card** | `package.json`, `vite.config.js`, `src/index.html`, `src/style.css` | Flexbox, Grid, CSS custom properties, `transform: scale()`, IG/FB safe zones | Card fits desktop/mobile without horizontal scroll; ruler check confirms `260px` top & `280px` bottom padding | `feat: static 9:16 story card and layout` |
| **2. Fake Data & Math** | `src/data/mockData.js`, `src/analytics/stats.js` | `Map`, `Set`, `.filter()`, `.reduce()`, `Date`, pure functions, edge-case guards | `console.table(stats)` matches hand-calculated totals for `2026`, `2025`, and `'all'` | `feat: pure analytics engine with mock data` |
| **3. Interactive UI & PNG** | `src/main.js`, `src/ui/state.js`, `src/ui/dashboard.js`, `src/export/storyExport.js` | DOM APIs (`querySelector`, `textContent`, `createElement`), `FileReader`, SnapDOM `download()` | Exported PNG opens at exact `1080 × 1920 px` with crisp text and working custom cover + fallback | `feat: interactive picker and snapdom png export` |
| **4. Real `.tachibk` Parser** | `src/parser/mihon_backup.proto`, `src/parser/backupParser.js` | `async`/`await`, Streams, `DecompressionStream('gzip')`, `protobufjs`, `Map` join | Upload real `.tachibk` -> `console.log(parsedLibrary.slice(0, 3))` shows real titles, chapters, and timestamps | `feat: client-side tachibk gzip protobuf parser` |

---

## Verification Plan

Since this is a **Blueprint Only** plan, no tests or build commands will run now. As you build each phase, verify with these exact checks:

### Automated / Dev Server Checks
1. **Build & Bundle Verification (from Phase 1 onward):**
   ```powershell
   npm run dev
   npm run build
   ```
   Confirm `vite build` completes with zero module-resolution errors and outputs to `dist/`.
2. **Analytics Console Verification Script (Phase 2):**
   Run a temporary check or browser console import of `computeWrappedStats(mockLibrary, 2026)` and `computeWrappedStats(mockLibrary, 'all')` asserting exact chapter counts, `0`-duration tolerance, and normalized genre tallies.

### Browser & Manual Verification
1. **Safe-Zone & Resolution Check (Phase 3):** Export the Story PNG via SnapDOM, open the downloaded `.png` file properties, and verify its dimensions are **`1080 × 1920`**. Preview it overlaid with 250px top/bottom margin guides to confirm no text overlaps story UI chrome.
2. **CORS & Fallback Check (Phase 3):** Test with a blocked/broken external `thumbnailUrl` (verify the typographic fallback renders cleanly in the exported PNG) and with a local `.jpg`/`.png` upload (verify the custom cover exports cleanly).
3. **Real Backup Privacy & Edge-Case Check (Phase 4):** Open Browser DevTools → **Network** tab, upload a real `.tachibk` file, and confirm **zero network requests** leave the browser during parsing, analytics, or PNG export.
