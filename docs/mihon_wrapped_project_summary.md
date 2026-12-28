### Mihon Wrapped — Project Summary & Blueprint
#### 1. Project Overview
**Mihon Wrapped**  is a 100% client-side web application inspired by "Spotify Wrapped" for users of  **Mihon** , a mobile application for reading manhwa/manga from various sources.
Users export a backup file (.tachibk) from Mihon, upload it directly in their browser (with zero server uploads, ensuring full privacy), view a personalized summary of their reading habits, choose their  **Best Read Manhwa** , and download a shareable  **9:16 Story PNG**  formatted for Instagram, Facebook, and other social media platforms.
This project is also designed as a structured, hands-on learning vehicle to build foundational  **HTML, CSS, and Vanilla JavaScript**  skills ahead of university web development coursework—strictly avoiding "vibe coding."

--------------------------------------------------------------------------------

#### 2. Core Features
1.  **Local .tachibk Backup Import:**
    *  Reads Mihon backup files directly in the browser.
    *  Required Mihon export checkboxes:  **History** ,  **Tracking** ,  **Chapters** ,  **Library entries** , and  **All read entries** .
2.  **Reading Analytics Dashboard:**
    *   **Total Chapters Read:**  Aggregate count of all read chapters across the library.
    *   **Total Reading Time:**  Sum of recorded readDuration values.
    *   **Most Active Month:**  Calculated by grouping chapters by their lastRead Unix timestamps.
    *   **Most Read Genre:**  Ranked after normalizing genre tags (lowercasing, trimming, and deduplicating across different sources).
3.  **Interactive "Best Read Manhwa" Selector:**
    *  Presents the user with their read manhwa titles (ranked/filtered by chapters read or time spent) so they can pick their personal #1 favorite.
    *  Includes an optional  **"Upload Custom Cover"**  feature to cleanly bypass browser CORS restrictions on external cover URLs, paired with a styled typographic fallback card.
4.  **Downloadable 9:16 Story PNG Export:**
    *  Generates a high-resolution $1080 \times 1920\text{ px}$ PNG card ready for Instagram/Facebook Stories.
    *  Respects platform UI safe zones (leaving ~250 px clear at the top and ~250–300 px clear at the bottom).

--------------------------------------------------------------------------------

#### 3. Technical Architecture & Stack
To keep the learning curve aligned with university fundamentals and avoid framework bloat, v1 uses a lightweight, client-side stack:
*   **Core Languages:**  HTML5, CSS3, and Vanilla JavaScript (ES Modules).
*   **Build Tool:**   **Vite**  (used solely to bundle npm packages cleanly and run a local dev server).
*   **Backup Parsing:**  Browser-native DecompressionStream (for gzip) + protobufjs paired with an open-source Mihon .proto schema.
*   **PNG Export:**  A modern SVG foreignObject capture library such as  **html-to-image** ,  **modern-screenshot** , or  **SnapDOM**  (avoiding legacy html2canvas).
*   **Hosting:**  Static hosting (e.g., GitHub Pages, Netlify, or Vercel) with zero backend costs.
##### Module Structure
Keeping the codebase modular prevents confusion and makes testing straightforward:
*  src/parser/ — Handles .tachibk file upload, gzip decompression, and protobuf decoding into a clean JS object.
*  src/analytics/ — Pure JavaScript functions that calculate all stats (completely separate from UI code).
*  src/ui/ — Manages DOM updates, file input events, and the Best Read Manhwa picker.
*  src/export/ — Renders the $1080 \times 1920\text{ px}$ Story card and triggers the PNG download.

--------------------------------------------------------------------------------

#### 4. Key Technical Considerations & Edge Cases
*   **Gzipped Protobuf Format:**  .tachibk files are not plain JSON; they must be decompressed and decoded using Mihon's protobuf schema.
*   **Missing Metadata:**  Chapters manually marked as read (rather than read inside the app) will have readDuration === 0 and may lack lastRead timestamps. Analytics functions must safely handle 0 and null values without crashing.
*   **Messy Genre Tags:**  Different Mihon extensions use inconsistent casing and spacing (e.g., "Sci-Fi" vs. "sci fi"). Normalization is required before counting.
*   **CORS & Tainted Canvas:**  External manhwa cover image URLs often block canvas exports. Supporting a local custom cover upload + typographic fallback guarantees the PNG export never breaks.
*   **Scaled Preview vs. Full-Res Export:**  Display the Story card scaled down on screen using CSS transform: scale(...), while exporting the full $1080 \times 1920\text{ px}$ node for crisp mobile quality.
