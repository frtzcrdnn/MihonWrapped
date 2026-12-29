const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const GENRE_ALIASES = new Map([
  ['adulto', 'adult'],
  ['aventura', 'adventure'],
  ['fantasia', 'fantasy'],
  ['sobrenatural', 'supernatural'],
  ['poder-sobrenatural', 'supernatural'],
  ['vida-escolar', 'school-life'],
  ['sexo-forzado', 'sexual-violence'],
  ['sometimiento', 'submission'],
  ['demons', 'demon'],
  ['dungeons', 'dungeon'],
  ['video-games', 'video-game'],
]);

const CANONICAL_LABELS = new Map([
  ['sci-fi', 'Sci-Fi'],
  ['school-life', 'School Life'],
  ['slice-of-life', 'Slice of Life'],
  ['martial-arts', 'Martial Arts'],
  ['ntr', 'NTR'],
  ['nsfw', 'NSFW'],
]);

// Non-genre format, origin, language, status, and meta tags mixed into Mihon's genre field.
const IGNORED_GENRE_KEYS = new Set([
  'manhwa',
  'manga',
  'manhua',
  'webtoon',
  'webtoons',
  'web-comic',
  'web-comics',
  'webcomic',
  'webtoon-webcomic',
  'comic',
  'comics',
  'long-strip',
  'full-color',
  'full-colour',
  'adaptation',
  'adapted-to-audio-drama',
  'based-on-a-novel',
  'based-on-real-life',
  'web-comic-with-ost',
  'doujinshi',
  'oneshot',
  'one-shot',
  '4-koma',
  'anthology',
  'official',
  'official-colored',
  'official-english-uncensored',
  'award-winning',
  'biography-autobiography',
  'other',
  'english',
  'korean',
  'korean-s',
  'south-korea',
  'japanese',
  'chinese',
  'chinese-hong-kong',
  'spanish',
  'french',
  'indonesian',
  'portuguese',
  'end',
  'ended',
  'finished',
  'completed',
  'ongoing',
  'hiatus',
  'axed-cancelled-discontinued',
  'cancelled',
  'discontinued',
  '21st-century',
  'modern-era',
  'content-rating-pornographic',
]);

// 18+ / NSFW content-rating and explicit tags excluded from Top 3 Genres by default.
const ADULT_GENRE_KEYS = new Set([
  'adult',
  'mature',
  'ecchi',
  'smut',
  'nsfw',
  'borderline-h',
  'explicit-sex',
  'pornographic',
  'content-rating-pornographic',
  'hentai',
  'erotica',
  'ntr',
  'rape',
  'sexual-violence',
  'submission',
  'sex',
  'oral-intercourse',
  'fingering',
  'sex-toy-s',
  'sex-toys',
  'lust',
  'incest',
  'prostitution',
  'perverted-female-lead',
  'perverted-male-lead',
  'horny-male-lead',
  'sexual-curiosity',
  'sexual-tension',
  'female-lead-without-sexual-experience',
  'male-lead-without-sexual-experience',
  'official-english-uncensored',
  'uncensored',
]);

function isValidTimestamp(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function safeDuration(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
}

function toTitleCase(text) {
  return text.replace(/(^|[\s-])([a-z])/g, (_, sep, ch) => `${sep}${ch.toUpperCase()}`);
}

/**
 * Returns a normalized genre key (e.g. "sci-fi") and clean display label (e.g. "Sci-Fi"),
 * or null if the tag is blank or non-string.
 *
 * @param {string} rawTag
 * @returns {{ key: string, label: string } | null}
 */
export function normalizeGenre(rawTag) {
  if (typeof rawTag !== 'string') return null;

  const cleaned = rawTag.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!cleaned) return null;

  const rawKey = cleaned.replace(/[\s/-]+/g, '-').replace(/^-+|-+$/g, '');
  if (!rawKey) return null;

  const key = GENRE_ALIASES.get(rawKey) ?? rawKey;
  if (CANONICAL_LABELS.has(key)) {
    return { key, label: CANONICAL_LABELS.get(key) };
  }

  const label = key === rawKey
    ? toTitleCase(cleaned)
    : toTitleCase(key.replace(/-/g, ' '));

  return { key, label };
}

/**
 * Returns true if a normalized genre key should be excluded from Top Genres.
 *
 * @param {string} key
 * @param {{ hideAdult?: boolean }} [options]
 * @returns {boolean}
 */
export function isExcludedGenre(key, { hideAdult = true } = {}) {
  if (IGNORED_GENRE_KEYS.has(key)) return true;
  if (hideAdult && ADULT_GENRE_KEYS.has(key)) return true;
  return false;
}

/**
 * Formats milliseconds into hours/minutes.
 *
 * @param {number} totalMs
 * @returns {{ totalMs: number, hours: number, minutes: number, formatted: string }}
 */
export function formatReadingTime(totalMs) {
  const safeMs = safeDuration(totalMs);
  const totalMinutes = Math.floor(safeMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return {
    totalMs: safeMs,
    hours,
    minutes,
    formatted: `${hours}h ${minutes}m`,
  };
}

/**
 * Extracts all active years from valid chapter.lastRead timestamps, sorted newest first.
 *
 * @param {import('../data/mockData.js').NormalizedManga[]} library
 * @returns {number[]}
 */
export function getAvailableYears(library) {
  if (!Array.isArray(library)) return [];

  const years = new Set();
  for (const manga of library) {
    if (!Array.isArray(manga?.chapters)) continue;
    for (const chapter of manga.chapters) {
      if (isValidTimestamp(chapter?.lastRead)) {
        years.add(new Date(chapter.lastRead).getFullYear());
      }
    }
  }

  return Array.from(years).sort((a, b) => b - a);
}

/**
 * Counts chapters manually marked read without a lastRead date.
 * These are included in 'all' scope and excluded from specific year scopes.
 *
 * @param {import('../data/mockData.js').NormalizedManga[]} library
 * @returns {number}
 */
export function countUndatedReadChapters(library) {
  if (!Array.isArray(library)) return 0;

  let count = 0;
  for (const manga of library) {
    if (!Array.isArray(manga?.chapters)) continue;
    for (const chapter of manga.chapters) {
      if (chapter?.read === true && !isValidTimestamp(chapter?.lastRead)) {
        count += 1;
      }
    }
  }

  return count;
}

/**
 * Filters a library by scope ('all' or a specific year number/string like 2026).
 * - 'all': keeps chapters where chapter.read === true OR lastRead > 0.
 * - year: keeps chapters with a valid lastRead timestamp inside that calendar year.
 * Excludes manga with zero matching chapters.
 *
 * @param {import('../data/mockData.js').NormalizedManga[]} library
 * @param {'all'|number|string} scope
 * @returns {import('../data/mockData.js').NormalizedManga[]}
 */
export function filterLibraryByScope(library, scope) {
  if (!Array.isArray(library)) return [];

  const isAll = scope === 'all';
  const targetYear = isAll ? null : Number(scope);

  if (!isAll && !Number.isInteger(targetYear)) {
    return [];
  }

  const result = [];
  for (const manga of library) {
    if (!Array.isArray(manga?.chapters)) continue;

    const chapters = manga.chapters.filter((chapter) => {
      const hasDate = isValidTimestamp(chapter?.lastRead);
      if (isAll) {
        return chapter?.read === true || hasDate;
      }
      return hasDate && new Date(chapter.lastRead).getFullYear() === targetYear;
    });

    if (chapters.length > 0) {
      result.push({ ...manga, chapters });
    }
  }

  return result;
}

/**
 * Computes all Wrapped statistics for the given scope.
 * Genres are deduplicated per manga (by normalized key) and weighted by chapters read in scope.
 * Format/meta tags are excluded, language aliases are merged, and 18+ tags are hidden by default.
 *
 * @param {import('../data/mockData.js').NormalizedManga[]} library
 * @param {'all'|number|string} scope
 * @param {{ hideAdult?: boolean }} [options]
 */
export function computeWrappedStats(library, scope = 'all', { hideAdult = true } = {}) {
  const normalizedScope = scope === 'all' ? 'all' : Number(scope);
  const scopedManga = filterLibraryByScope(library, normalizedScope);
  const undatedReadChapters = countUndatedReadChapters(library);

  let totalChapters = 0;
  let totalReadMs = 0;

  /** @type {Map<string, { year: number, monthIndex: number, chapters: number }>} */
  const monthBuckets = new Map();
  const monthlyTotals = new Array(12).fill(0);
  /** @type {Map<string, { key: string, label: string, chapters: number }>} */
  const genreTotals = new Map();
  const rankedManhwa = [];

  for (const manga of scopedManga) {
    const chaptersRead = manga.chapters.length;
    let mangaReadMs = 0;

    for (const chapter of manga.chapters) {
      mangaReadMs += safeDuration(chapter?.readDuration);

      if (isValidTimestamp(chapter?.lastRead)) {
        const date = new Date(chapter.lastRead);
        const year = date.getFullYear();
        const monthIndex = date.getMonth();
        monthlyTotals[monthIndex] += 1;
        const bucketKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
        const existing = monthBuckets.get(bucketKey);
        if (existing) {
          existing.chapters += 1;
        } else {
          monthBuckets.set(bucketKey, { year, monthIndex, chapters: 1 });
        }
      }
    }

    totalChapters += chaptersRead;
    totalReadMs += mangaReadMs;

    // Deduplicate normalized genres per manga before adding its chapter count
    if (Array.isArray(manga.genres)) {
      const seenKeys = new Set();
      for (const rawGenre of manga.genres) {
        const normalized = normalizeGenre(rawGenre);
        if (!normalized || isExcludedGenre(normalized.key, { hideAdult }) || seenKeys.has(normalized.key)) continue;
        seenKeys.add(normalized.key);

        const existing = genreTotals.get(normalized.key);
        if (existing) {
          existing.chapters += chaptersRead;
        } else {
          genreTotals.set(normalized.key, {
            key: normalized.key,
            label: normalized.label,
            chapters: chaptersRead,
          });
        }
      }
    }

    rankedManhwa.push({
      id: manga.id,
      title: manga.title,
      author: manga.author,
      thumbnailUrl: manga.thumbnailUrl,
      genres: manga.genres,
      chaptersRead,
      readDuration: mangaReadMs,
      readingTime: formatReadingTime(mangaReadMs),
    });
  }

  // Pick most active month (chapters desc, newest bucket wins ties)
  let mostActiveMonth = null;
  for (const [key, bucket] of monthBuckets.entries()) {
    if (
      !mostActiveMonth ||
      bucket.chapters > mostActiveMonth.chapters ||
      (bucket.chapters === mostActiveMonth.chapters && key > mostActiveMonth.key)
    ) {
      const monthName = MONTH_NAMES[bucket.monthIndex];
      mostActiveMonth = {
        key,
        year: bucket.year,
        monthIndex: bucket.monthIndex,
        monthName,
        label: normalizedScope === 'all' ? `${monthName} ${bucket.year}` : monthName,
        chapters: bucket.chapters,
      };
    }
  }

  // Sort genres by chapters read descending, then label ascending
  const sortedGenres = Array.from(genreTotals.values()).sort((a, b) => {
    if (b.chapters !== a.chapters) return b.chapters - a.chapters;
    return a.label.localeCompare(b.label);
  });

  const topGenres = sortedGenres.slice(0, 3);
  const topGenre = topGenres[0] ?? null;

  // Rank manhwa by chaptersRead desc, readDuration desc, then title asc
  rankedManhwa.sort((a, b) => {
    if (b.chaptersRead !== a.chaptersRead) return b.chaptersRead - a.chaptersRead;
    if (b.readDuration !== a.readDuration) return b.readDuration - a.readDuration;
    return a.title.localeCompare(b.title);
  });

  const monthlyChapters = monthlyTotals.map((chapters, monthIndex) => ({
    monthIndex,
    short: MONTH_SHORT[monthIndex],
    label: MONTH_NAMES[monthIndex],
    chapters,
  }));

  return {
    scope: normalizedScope,
    totalChapters,
    readingTime: formatReadingTime(totalReadMs),
    mostActiveMonth,
    monthlyChapters,
    topGenres,
    topGenre,
    rankedManhwa,
    undatedReadChapters,
  };
}
