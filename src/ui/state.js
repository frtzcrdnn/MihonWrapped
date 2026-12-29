import { getAvailableYears } from '../analytics/stats.js';

export const DEFAULT_BG_BLUR = 28;
export const DEFAULT_BG_DIM = 62;
export const MAX_PICKS = 3;

/**
 * Creates a small plain-JS state container for the dashboard.
 *
 * @param {import('../data/mockData.js').NormalizedManga[]} initialLibrary
 */
export function createAppState(initialLibrary) {
  const years = getAvailableYears(initialLibrary);

  return {
    rawLibrary: Array.isArray(initialLibrary) ? initialLibrary : [],
    selectedScope: years[0] ?? 'all',
    /** @type {string[]} Ordered pick IDs: index 0 is #1, 1 is #2, 2 is #3 */
    selectedMangaIds: [],
    /** @type {{ 1: string | null, 2: string | null, 3: string | null }} Data URLs for custom covers */
    customCoverDataUrls: { 1: null, 2: null, 3: null },
    /** @type {'default' | 'cover' | 'custom'} */
    bgMode: 'cover',
    /** @type {string | null} Data URL for uploaded story background */
    customBgDataUrl: null,
    bgBlur: DEFAULT_BG_BLUR,
    bgDim: DEFAULT_BG_DIM,
    hideAdult: true,
  };
}
