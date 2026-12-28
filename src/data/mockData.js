/**
 * Normalized shape returned by both mockData.js (Phase 2) and backupParser.js (Phase 4).
 *
 * @typedef {Object} NormalizedChapter
 * @property {string} url
 * @property {string} name
 * @property {boolean} read
 * @property {number|null} lastRead   - Epoch ms from BackupHistory, or null if manually marked read
 * @property {number} readDuration    - Milliseconds spent reading (0 if unknown)
 */

/**
 * @typedef {Object} NormalizedManga
 * @property {string} id              - `${source}_${url}`
 * @property {string} title
 * @property {string} author
 * @property {string[]} genres        - Raw genre tags from extension
 * @property {string} thumbnailUrl
 * @property {NormalizedChapter[]} chapters
 */

const MIN = 60 * 1000;
const ts = (isoDate) => Date.parse(`${isoDate}T12:00:00Z`);

/**
 * Mock library exercising multi-year timestamps, readDuration: 0,
 * lastRead: null (manually marked read), read: false with history entry,
 * blank/messy/duplicate genre tags, and tie-breaking.
 *
 * @type {NormalizedManga[]}
 */
export const mockLibrary = [
  {
    id: '1_orv',
    title: "Omniscient Reader's Viewpoint",
    author: 'singNsong',
    genres: ['Action', ' action ', 'Fantasy', 'Sci-Fi'],
    thumbnailUrl: '',
    chapters: [
      { url: '/orv/101', name: 'Chapter 101', read: true, lastRead: ts('2026-08-10'), readDuration: 10 * MIN },
      { url: '/orv/102', name: 'Chapter 102', read: true, lastRead: ts('2026-08-12'), readDuration: 15 * MIN },
      { url: '/orv/103', name: 'Chapter 103', read: true, lastRead: ts('2026-08-15'), readDuration: 0 },
      { url: '/orv/104', name: 'Chapter 104', read: true, lastRead: ts('2026-03-04'), readDuration: 20 * MIN },
      { url: '/orv/90', name: 'Chapter 90', read: true, lastRead: ts('2025-11-20'), readDuration: 25 * MIN },
      { url: '/orv/1', name: 'Chapter 1', read: true, lastRead: null, readDuration: 0 },
      { url: '/orv/105', name: 'Chapter 105', read: false, lastRead: null, readDuration: 0 },
    ],
  },
  {
    id: '1_ged',
    title: 'The Greatest Estate Developer',
    author: 'BK_Moon',
    genres: ['Fantasy', 'Comedy', '   '],
    thumbnailUrl: '',
    chapters: [
      { url: '/ged/50', name: 'Chapter 50', read: true, lastRead: ts('2026-08-20'), readDuration: 30 * MIN },
      { url: '/ged/51', name: 'Chapter 51', read: true, lastRead: ts('2026-05-10'), readDuration: 10 * MIN },
      // History entry exists (lastRead > 0) even though read === false
      { url: '/ged/52', name: 'Chapter 52', read: false, lastRead: ts('2026-05-11'), readDuration: 5 * MIN },
      { url: '/ged/40', name: 'Chapter 40', read: true, lastRead: ts('2025-02-14'), readDuration: 15 * MIN },
      { url: '/ged/41', name: 'Chapter 41', read: true, lastRead: ts('2025-02-18'), readDuration: 10 * MIN },
    ],
  },
  {
    id: '2_slr',
    title: 'Solo Leveling: Ragnarok',
    author: 'Daul',
    genres: ['ACTION', ' sci fi ', 'Sci-Fi'],
    thumbnailUrl: '',
    chapters: [
      { url: '/slr/10', name: 'Chapter 10', read: true, lastRead: ts('2026-01-09'), readDuration: 20 * MIN },
      { url: '/slr/11', name: 'Chapter 11', read: true, lastRead: ts('2026-08-25'), readDuration: 10 * MIN },
      { url: '/slr/1', name: 'Chapter 1', read: true, lastRead: null, readDuration: 0 },
    ],
  },
  {
    id: '2_pmu',
    title: 'Pick Me Up, Infinite Gacha',
    author: 'Hermod',
    genres: ['Action', 'Drama'],
    thumbnailUrl: '',
    chapters: [
      { url: '/pmu/20', name: 'Chapter 20', read: true, lastRead: ts('2025-02-22'), readDuration: 20 * MIN },
      { url: '/pmu/1', name: 'Chapter 1', read: true, lastRead: null, readDuration: 0 },
    ],
  },
  {
    id: '3_ml',
    title: 'Murim Login',
    author: 'ZAINO',
    genres: ['Martial Arts', 'Comedy', 'Action'],
    thumbnailUrl: '',
    chapters: [
      { url: '/ml/80', name: 'Chapter 80', read: true, lastRead: ts('2026-08-28'), readDuration: 30 * MIN },
    ],
  },
];
