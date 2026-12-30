# Mihon Wrapped

A client-side web app that reads your Mihon backup (`.tachibk` or `.proto.gz`), summarizes your reading, and exports a 1080 × 1920 px (9:16) PNG for Instagram or Facebook Stories.

The backup is parsed in your browser and is never uploaded. Cover images are different: your browser requests them from the sites that host them, so those sites see the request.

**Online site:** https://mihon.wrapped1.workers.dev/

## Features

- Reads `.tachibk` and `.proto.gz` files with `DecompressionStream("gzip")` and a pre-compiled `protobufjs/minimal` static decoder (CSP-safe, no `'unsafe-eval'`).
- Opens on your latest year with reading activity. You can switch to another year or to All Time, which also counts chapters you marked as read without a date.
- Shows total chapters, top genre, reading time, peak month, and a 12-month chapter chart.
- Lets you pick up to three titles, in rank order, for the Story card.
- Accepts a local cover image for each of the three picks. A title without a usable cover shows its initials or rank.
- Offers three backgrounds (the #1 cover, solid dark, or your own image) with blur and dark overlay sliders.
- Exports with `@zumer/snapdom`, leaving 260 px of padding at the top and 280 px at the bottom for the Story interface.

## Requirements

- [Node.js](https://nodejs.org/) (v18 or later recommended) and npm
- A browser that supports `DecompressionStream("gzip")`, such as a recent Chrome, Edge, Firefox, or Safari

## Run locally

Install the dependencies and start the development server:

```bash
npm install
npm run dev
```

Open the address printed in your terminal, usually `http://localhost:5173/`.

To build the static site into `dist/` and preview it:

```bash
npm run build
npm run preview
```

If you edit `src/parser/mihon_backup.proto`, regenerate the static decoder with:

```bash
npm run proto:build
```

## Export a backup from Mihon

1. Open Mihon on your device.
2. Go to **More → Data and storage → Create backup**.
3. Enable **History**, **Tracking**, **Chapters**, **Library entries**, and **All read entries**.
4. Save the `.tachibk` file and copy it to your computer.

## Make your Story PNG

1. Click **Choose Mihon backup**, or drag the file onto the drop area.
2. In **Reading Summary**, choose a year or **All Time**.
3. In **Top 3 Best Read**, click up to three titles. The order you click sets the ranking.
4. Upload covers with **Upload Cover (#1)**, **(#2)**, and **(#3)**. Many cover hosts block cross-origin (CORS) requests, so a cover can appear in the preview and still be missing from the PNG. **Reset Covers** or loading another backup clears your uploads.
5. Under **Story Background**, choose **Use #1 Cover**, **Solid Dark**, or **Upload Image**. Adjust **Blur** and **Dark Overlay (Contrast)** until the text is easy to read.
6. Click **Export 1080×1920 PNG**. The file downloads as `mihon-wrapped-<year>.png` or `mihon-wrapped-all-time.png`.

## Built with

- HTML, CSS, and vanilla JavaScript (ES modules)
- [Vite](https://vite.dev/) for development and builds
- [`protobufjs`](https://github.com/protobufjs/protobuf.js) (`protobufjs/minimal` runtime + `protobufjs-cli` static decoder) to decode Mihon's backup format
- [`@zumer/snapdom`](https://github.com/zumerlab/snapdom) to turn the card into a PNG