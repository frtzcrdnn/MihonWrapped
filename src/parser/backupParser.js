import protobuf from 'protobufjs';
import protoSource from './mihon_backup.proto?raw';

const MAX_COMPRESSED_BYTES = 25 * 1024 * 1024; // 25 MB
const MAX_DECOMPRESSED_BYTES = 50 * 1024 * 1024; // 50 MB

let cachedBackupType = null;

function getBackupType() {
  if (!cachedBackupType) {
    const root = protobuf.parse(protoSource).root;
    cachedBackupType = root.lookupType('Backup');
  }
  return cachedBackupType;
}

function isSupportedBackupName(name) {
  const lower = String(name || '').toLowerCase();
  return lower.endsWith('.tachibk') || lower.endsWith('.proto.gz');
}

function safePositiveNumber(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
}

function sanitizeThumbnailUrl(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : '';
  } catch {
    return '';
  }
}

async function readStreamWithLimit(stream, maxBytes) {
  const reader = stream.getReader();
  const chunks = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        throw new Error('Backup file is too large after decompression (limit: 50 MB).');
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const combined = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    combined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return combined;
}

/**
 * Normalizes a decoded protobuf Backup object into NormalizedManga[].
 * Exported separately so unit checks can run cleanly in Node or browser.
 *
 * @param {{ backupManga?: any[] }} decoded
 * @returns {import('../data/mockData.js').NormalizedManga[]}
 */
export function normalizeBackupObject(decoded) {
  const mangaList = Array.isArray(decoded?.backupManga) ? decoded.backupManga : [];

  return mangaList.map((manga) => {
    const source = manga?.source ?? 0;
    const url = typeof manga?.url === 'string' ? manga.url : '';
    const title = typeof manga?.title === 'string' && manga.title.trim() ? manga.title.trim() : 'Untitled';
    const rawAuthor =
      typeof manga?.author === 'string' && manga.author.trim()
        ? manga.author.trim()
        : typeof manga?.artist === 'string' && manga.artist.trim()
          ? manga.artist.trim()
          : '';
    const genres = Array.isArray(manga?.genre) ? manga.genre.filter((g) => typeof g === 'string') : [];
    const thumbnailUrl = sanitizeThumbnailUrl(manga?.thumbnailUrl);

    const historyList = Array.isArray(manga?.history) ? manga.history : [];
    const historyByUrl = new Map();
    for (const entry of historyList) {
      if (typeof entry?.url !== 'string') continue;
      const existing = historyByUrl.get(entry.url);
      const lastRead = safePositiveNumber(entry.lastRead);
      const readDuration = safePositiveNumber(entry.readDuration);
      if (!existing || lastRead > existing.lastRead) {
        historyByUrl.set(entry.url, {
          url: entry.url,
          lastRead,
          readDuration: Math.max(readDuration, existing?.readDuration ?? 0),
        });
      } else {
        existing.readDuration = Math.max(readDuration, existing.readDuration);
      }
    }

    const chapterList = Array.isArray(manga?.chapters) ? manga.chapters : [];
    const seenUrls = new Set();
    const chapters = [];

    for (const chapter of chapterList) {
      if (typeof chapter?.url !== 'string') continue;
      seenUrls.add(chapter.url);
      const history = historyByUrl.get(chapter.url);
      const lastRead = history && history.lastRead > 0 ? history.lastRead : null;
      const readDuration = history ? history.readDuration : 0;

      chapters.push({
        url: chapter.url,
        name: typeof chapter.name === 'string' && chapter.name.trim() ? chapter.name.trim() : chapter.url,
        read: Boolean(chapter.read),
        lastRead,
        readDuration,
      });
    }

    // Preserve history entries whose chapter record is missing so reading time/dates aren't lost.
    for (const [chapterUrl, history] of historyByUrl.entries()) {
      if (seenUrls.has(chapterUrl)) continue;
      chapters.push({
        url: chapterUrl,
        name: chapterUrl,
        read: true,
        lastRead: history.lastRead > 0 ? history.lastRead : null,
        readDuration: history.readDuration,
      });
    }

    return {
      id: `${source}_${url}`,
      title,
      author: rawAuthor,
      genres,
      thumbnailUrl,
      chapters,
    };
  });
}

/**
 * Decodes raw decompressed protobuf bytes into NormalizedManga[].
 *
 * @param {Uint8Array} bytes
 * @returns {import('../data/mockData.js').NormalizedManga[]}
 */
export function decodeBackupBytes(bytes) {
  const Backup = getBackupType();
  const message = Backup.decode(bytes);
  const decoded = Backup.toObject(message, { longs: Number, defaults: true });
  return normalizeBackupObject(decoded);
}

/**
 * Parses a local Mihon backup file (.tachibk / .proto.gz) completely in the browser.
 * Zero network requests are made.
 *
 * @param {File} file
 * @returns {Promise<import('../data/mockData.js').NormalizedManga[]>}
 */
export async function parseTachibkFile(file) {
  if (!file) {
    throw new Error('No backup file selected.');
  }
  if (!isSupportedBackupName(file.name)) {
    throw new Error('Please choose a .tachibk or .proto.gz backup file.');
  }
  if (file.size === 0) {
    throw new Error('That backup file is empty.');
  }
  if (file.size > MAX_COMPRESSED_BYTES) {
    throw new Error('Backup file is too large (limit: 25 MB compressed).');
  }
  if (typeof DecompressionStream !== 'function') {
    throw new Error('This browser does not support DecompressionStream("gzip"). Try a modern Chromium, Firefox, or Safari browser.');
  }

  let decompressedBytes;
  try {
    const decompressedStream = file.stream().pipeThrough(new DecompressionStream('gzip'));
    decompressedBytes = await readStreamWithLimit(decompressedStream, MAX_DECOMPRESSED_BYTES);
  } catch (error) {
    if (error instanceof Error && error.message.includes('too large')) {
      throw error;
    }
    throw new Error('Could not decompress backup file. Make sure it is a valid gzipped .tachibk file.');
  }

  try {
    const library = decodeBackupBytes(decompressedBytes);
    if (library.length === 0) {
      throw new Error('This backup does not contain any library entries.');
    }
    return library;
  } catch (error) {
    if (error instanceof Error && error.message.includes('library entries')) {
      throw error;
    }
    console.error('Protobuf decode failed:', error);
    throw new Error('Could not decode Mihon protobuf backup. Verify the file was exported from Mihon.');
  }
}
