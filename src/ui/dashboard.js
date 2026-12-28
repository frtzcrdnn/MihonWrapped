import { computeWrappedStats, getAvailableYears } from '../analytics/stats.js';
import { DEFAULT_BG_BLUR, DEFAULT_BG_DIM, MAX_PICKS } from './state.js';
import { exportStoryCardPng } from '../export/storyExport.js';

function getInitials(title) {
  if (typeof title !== 'string' || !title.trim()) return 'MW';
  const words = title.trim().split(/\s+/).filter(Boolean);
  if (words.length === 1) {
    return words[0].slice(0, 3).toUpperCase();
  }
  return words
    .slice(0, 3)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

function readImageAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function createCategoryItem(genre, index, maxChapters, isCard) {
  const li = document.createElement('li');
  li.className = isCard ? 'card-cat-row' : 'category-row';

  const rank = document.createElement('span');
  rank.className = isCard ? 'card-cat-rank tabular' : 'category-rank';
  rank.textContent = String(index + 1).padStart(2, '0');

  const name = document.createElement('span');
  name.className = isCard ? 'card-cat-name' : 'category-name';
  name.textContent = genre.label;

  const count = document.createElement('span');
  count.className = isCard ? 'card-cat-count tabular' : 'category-count tabular';
  count.textContent = `${genre.chapters.toLocaleString()} ch`;

  const track = document.createElement('span');
  track.className = isCard ? 'card-cat-track' : 'category-track';
  track.setAttribute('aria-hidden', 'true');

  const fill = document.createElement('span');
  fill.className = isCard ? 'card-cat-fill' : 'category-fill';
  const pct = maxChapters > 0 ? Math.max(4, Math.round((genre.chapters / maxChapters) * 100)) : 0;
  fill.style.setProperty('--bar-pct', `${pct}%`);

  track.appendChild(fill);
  li.append(rank, name, count, track);
  return li;
}

function createEmptyCategoryItem(isCard) {
  const li = document.createElement('li');
  li.className = isCard ? 'card-cat-row' : 'category-row';

  const name = document.createElement('span');
  name.className = isCard ? 'card-cat-name' : 'category-name';
  name.textContent = 'No genres recorded';

  li.appendChild(name);
  return li;
}

/**
 * Syncs a cover image + fallback node, reverting cleanly to fallback on error or missing URL.
 */
function applyCover(imgEl, fallbackEl, src) {
  imgEl.onerror = null;

  if (!src) {
    imgEl.removeAttribute('src');
    imgEl.hidden = true;
    fallbackEl.hidden = false;
    return;
  }

  imgEl.onerror = () => {
    imgEl.hidden = true;
    fallbackEl.hidden = false;
  };
  imgEl.hidden = false;
  fallbackEl.hidden = true;
  imgEl.src = src;
}

function getSelectedMangaObjects(state, rankedManhwa) {
  const byId = new Map(rankedManhwa.map((item) => [item.id, item]));
  return state.selectedMangaIds.map((id) => byId.get(id)).filter(Boolean);
}

function syncDefaultPicks(state, rankedManhwa) {
  const validIds = new Set(rankedManhwa.map((item) => item.id));
  state.selectedMangaIds = state.selectedMangaIds.filter((id) => validIds.has(id));

  if (state.selectedMangaIds.length === 0) {
    state.selectedMangaIds = rankedManhwa.slice(0, MAX_PICKS).map((item) => item.id);
  }
}

/**
 * Initializes the interactive Mihon Wrapped dashboard.
 *
 * @param {ReturnType<import('./state.js').createAppState>} state
 */
export function initDashboard(state) {
  const el = {
    yearFilter: document.querySelector('#year-filter'),
    statTotalChapters: document.querySelector('#stat-total-chapters'),
    statReadingTime: document.querySelector('#stat-reading-time'),
    statActiveMonth: document.querySelector('#stat-active-month'),
    statTopCategories: document.querySelector('#stat-top-categories'),
    undatedNote: document.querySelector('#undated-note'),
    pickerCount: document.querySelector('#picker-selection-count'),
    manhwaPicker: document.querySelector('#manhwa-picker'),
    coverInput: document.querySelector('#cover-input'),
    clearCoverBtn: document.querySelector('#clear-cover-btn'),
    bgModeDefaultBtn: document.querySelector('#bg-mode-default'),
    bgModeCoverBtn: document.querySelector('#bg-mode-cover'),
    bgInput: document.querySelector('#bg-input'),
    bgBlur: document.querySelector('#bg-blur'),
    bgBlurValue: document.querySelector('#bg-blur-value'),
    bgDim: document.querySelector('#bg-dim'),
    bgDimValue: document.querySelector('#bg-dim-value'),
    clearBgBtn: document.querySelector('#clear-bg-btn'),
    exportBtn: document.querySelector('#export-png-btn'),
    exportStatus: document.querySelector('#export-status'),
    storyCard: document.querySelector('#story-card'),
    cardBgImg: document.querySelector('#card-bg-img'),
    cardYearLabel: document.querySelector('#card-year-label'),
    cardTotalChapters: document.querySelector('#card-total-chapters'),
    cardReadingTime: document.querySelector('#card-reading-time'),
    cardActiveMonth: document.querySelector('#card-active-month'),
    cardTopCategories: document.querySelector('#card-top-categories'),
    slots: [1, 2, 3].map((slot) => ({
      slot,
      container: document.querySelector(`[data-slot="${slot}"]`),
      coverImg: document.querySelector(`#card-cover-img-${slot}`),
      coverFallback: document.querySelector(`#card-cover-fallback-${slot}`),
      fallbackTitle: slot === 1 ? document.querySelector('#fallback-title-1') : null,
      title: document.querySelector(`#card-manhwa-title-${slot}`),
      author: document.querySelector(`#card-manhwa-author-${slot}`),
      chapters: document.querySelector(`#card-manhwa-chapters-${slot}`),
    })),
  };

  let currentStats = computeWrappedStats(state.rawLibrary, state.selectedScope, {
    hideAdult: state.hideAdult,
  });

  function populateYearFilter() {
    const years = getAvailableYears(state.rawLibrary);
    el.yearFilter.replaceChildren();

    for (const year of years) {
      const option = document.createElement('option');
      option.value = String(year);
      option.textContent = String(year);
      el.yearFilter.appendChild(option);
    }

    const allOption = document.createElement('option');
    allOption.value = 'all';
    allOption.textContent = 'All Time';
    el.yearFilter.appendChild(allOption);

    const hasSelected =
      state.selectedScope === 'all' || years.includes(Number(state.selectedScope));
    if (!hasSelected) {
      state.selectedScope = years[0] ?? 'all';
    }
    el.yearFilter.value = String(state.selectedScope);
  }

  function renderTopGenres(topGenres) {
    el.statTopCategories.replaceChildren();
    el.cardTopCategories.replaceChildren();

    if (topGenres.length === 0) {
      el.statTopCategories.appendChild(createEmptyCategoryItem(false));
      el.cardTopCategories.appendChild(createEmptyCategoryItem(true));
      return;
    }

    const maxChapters = topGenres[0].chapters;
    topGenres.forEach((genre, index) => {
      el.statTopCategories.appendChild(createCategoryItem(genre, index, maxChapters, false));
      el.cardTopCategories.appendChild(createCategoryItem(genre, index, maxChapters, true));
    });
  }

  function getActiveCoverForPick(pick, slot) {
    if (slot === 1 && state.customCoverDataUrl) {
      return state.customCoverDataUrl;
    }
    return pick?.thumbnailUrl || '';
  }

  function renderStoryPicks(rankedManhwa) {
    const selected = getSelectedMangaObjects(state, rankedManhwa);

    for (const slotEls of el.slots) {
      const pick = selected[slotEls.slot - 1] ?? null;
      if (!pick) {
        slotEls.container.hidden = true;
        applyCover(slotEls.coverImg, slotEls.coverFallback, '');
        continue;
      }

      slotEls.container.hidden = false;
      slotEls.title.textContent = pick.title || 'Untitled';
      slotEls.author.textContent = pick.author || 'Unknown author';
      slotEls.chapters.textContent = `${pick.chaptersRead.toLocaleString()} CH`;

      if (slotEls.fallbackTitle) {
        slotEls.fallbackTitle.textContent = getInitials(pick.title);
      }

      const coverSrc = getActiveCoverForPick(pick, slotEls.slot);
      applyCover(slotEls.coverImg, slotEls.coverFallback, coverSrc);
    }
  }

  function renderBackground(rankedManhwa) {
    el.storyCard.style.setProperty('--bg-blur', `${state.bgBlur}px`);
    el.storyCard.style.setProperty('--bg-dim', String(state.bgDim / 100));
    el.bgBlur.value = String(state.bgBlur);
    el.bgBlurValue.textContent = `${state.bgBlur}px`;
    el.bgDim.value = String(state.bgDim);
    el.bgDimValue.textContent = `${state.bgDim}%`;

    const isDefault = state.bgMode === 'default';
    const isCover = state.bgMode === 'cover';
    el.bgModeDefaultBtn.classList.toggle('is-active', isDefault);
    el.bgModeDefaultBtn.setAttribute('aria-pressed', String(isDefault));
    el.bgModeCoverBtn.classList.toggle('is-active', isCover);
    el.bgModeCoverBtn.setAttribute('aria-pressed', String(isCover));

    let bgSrc = '';
    if (state.bgMode === 'custom' && state.customBgDataUrl) {
      bgSrc = state.customBgDataUrl;
    } else if (state.bgMode === 'cover') {
      const firstPick = getSelectedMangaObjects(state, rankedManhwa)[0] ?? null;
      bgSrc = firstPick ? getActiveCoverForPick(firstPick, 1) : '';
    }

    el.cardBgImg.onerror = null;
    if (!bgSrc) {
      el.cardBgImg.removeAttribute('src');
      el.cardBgImg.hidden = true;
      return;
    }

    el.cardBgImg.onerror = () => {
      el.cardBgImg.hidden = true;
    };
    el.cardBgImg.hidden = false;
    el.cardBgImg.src = bgSrc;
  }

  function renderPicker(rankedManhwa) {
    const selectedCount = state.selectedMangaIds.length;
    el.pickerCount.textContent = `${selectedCount} / ${MAX_PICKS} Selected`;
    el.manhwaPicker.replaceChildren();

    if (rankedManhwa.length === 0) {
      const li = document.createElement('li');
      const note = document.createElement('p');
      note.className = 'note-text';
      note.textContent = 'No read manhwa in this time range.';
      li.appendChild(note);
      el.manhwaPicker.appendChild(li);
      return;
    }

    for (const manga of rankedManhwa) {
      const rankIdx = state.selectedMangaIds.indexOf(manga.id);
      const isSelected = rankIdx !== -1;

      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isSelected ? 'picker-item is-selected' : 'picker-item';
      btn.setAttribute('aria-pressed', String(isSelected));
      if (isSelected) {
        btn.dataset.rank = String(rankIdx + 1);
      } else if (selectedCount >= MAX_PICKS) {
        btn.disabled = true;
      }

      const rank = document.createElement('span');
      rank.className = 'picker-rank';
      rank.textContent = isSelected ? `#${rankIdx + 1}` : '--';

      const meta = document.createElement('span');
      meta.className = 'picker-meta';

      const title = document.createElement('span');
      title.className = 'picker-title';
      title.textContent = manga.title || 'Untitled';

      const sub = document.createElement('span');
      sub.className = 'picker-sub';
      sub.textContent = manga.author || 'Unknown author';
      meta.append(title, sub);

      const count = document.createElement('span');
      count.className = 'picker-count';
      count.textContent = `${manga.chaptersRead.toLocaleString()} ch`;

      btn.append(rank, meta, count);
      btn.addEventListener('click', () => {
        if (isSelected) {
          state.selectedMangaIds = state.selectedMangaIds.filter((id) => id !== manga.id);
        } else if (state.selectedMangaIds.length < MAX_PICKS) {
          state.selectedMangaIds = [...state.selectedMangaIds, manga.id];
        }
        renderPicker(currentStats.rankedManhwa);
        renderStoryPicks(currentStats.rankedManhwa);
        renderBackground(currentStats.rankedManhwa);
      });

      li.appendChild(btn);
      el.manhwaPicker.appendChild(li);
    }
  }

  function renderAll() {
    currentStats = computeWrappedStats(state.rawLibrary, state.selectedScope, {
      hideAdult: state.hideAdult,
    });
    syncDefaultPicks(state, currentStats.rankedManhwa);

    const scopeLabel = state.selectedScope === 'all' ? 'ALL TIME' : String(state.selectedScope);
    const chaptersText = currentStats.totalChapters.toLocaleString();
    const timeText = currentStats.readingTime.formatted;
    const peakText = currentStats.mostActiveMonth ? currentStats.mostActiveMonth.label : '—';

    el.cardYearLabel.textContent = scopeLabel;
    el.statTotalChapters.textContent = chaptersText;
    el.cardTotalChapters.textContent = chaptersText;
    el.statReadingTime.textContent = timeText;
    el.cardReadingTime.textContent = timeText;
    el.statActiveMonth.textContent = peakText;
    el.cardActiveMonth.textContent = peakText;

    if (currentStats.undatedReadChapters > 0) {
      const n = currentStats.undatedReadChapters.toLocaleString();
      el.undatedNote.textContent =
        state.selectedScope === 'all'
          ? `Includes ${n} manually marked chapters without dates.`
          : `${n} manually marked chapters without dates are counted in All Time.`;
    } else {
      el.undatedNote.textContent = 'All read chapters in this library have timestamps.';
    }

    renderTopGenres(currentStats.topGenres);
    renderPicker(currentStats.rankedManhwa);
    renderStoryPicks(currentStats.rankedManhwa);
    renderBackground(currentStats.rankedManhwa);
  }

  // Event wiring
  el.yearFilter.addEventListener('change', () => {
    state.selectedScope = el.yearFilter.value === 'all' ? 'all' : Number(el.yearFilter.value);
    renderAll();
  });

  el.coverInput.addEventListener('change', async () => {
    const file = el.coverInput.files?.[0];
    if (!file) return;
    try {
      state.customCoverDataUrl = await readImageAsDataUrl(file);
      renderStoryPicks(currentStats.rankedManhwa);
      renderBackground(currentStats.rankedManhwa);
      el.exportStatus.textContent = 'Custom #1 cover applied.';
    } catch {
      el.exportStatus.textContent = 'Could not read that cover image.';
    }
  });

  el.clearCoverBtn.addEventListener('click', () => {
    state.customCoverDataUrl = null;
    el.coverInput.value = '';
    renderStoryPicks(currentStats.rankedManhwa);
    renderBackground(currentStats.rankedManhwa);
    el.exportStatus.textContent = 'Cover reset to default.';
  });

  el.bgModeDefaultBtn.addEventListener('click', () => {
    state.bgMode = 'default';
    renderBackground(currentStats.rankedManhwa);
  });

  el.bgModeCoverBtn.addEventListener('click', () => {
    state.bgMode = 'cover';
    const firstPick = getSelectedMangaObjects(state, currentStats.rankedManhwa)[0] ?? null;
    const hasCover = Boolean(firstPick && getActiveCoverForPick(firstPick, 1));
    renderBackground(currentStats.rankedManhwa);
    if (!hasCover) {
      el.exportStatus.textContent =
        'No cover on your #1 pick yet — upload one or choose a custom background image.';
    }
  });

  el.bgInput.addEventListener('change', async () => {
    const file = el.bgInput.files?.[0];
    if (!file) return;
    try {
      state.customBgDataUrl = await readImageAsDataUrl(file);
      state.bgMode = 'custom';
      renderBackground(currentStats.rankedManhwa);
      el.exportStatus.textContent = 'Custom background applied. Adjust blur and overlay for contrast.';
    } catch {
      el.exportStatus.textContent = 'Could not read that background image.';
    }
  });

  el.bgBlur.addEventListener('input', () => {
    state.bgBlur = Number(el.bgBlur.value);
    el.storyCard.style.setProperty('--bg-blur', `${state.bgBlur}px`);
    el.bgBlurValue.textContent = `${state.bgBlur}px`;
  });

  el.bgDim.addEventListener('input', () => {
    state.bgDim = Number(el.bgDim.value);
    el.storyCard.style.setProperty('--bg-dim', String(state.bgDim / 100));
    el.bgDimValue.textContent = `${state.bgDim}%`;
  });

  el.clearBgBtn.addEventListener('click', () => {
    state.bgMode = 'default';
    state.customBgDataUrl = null;
    state.bgBlur = DEFAULT_BG_BLUR;
    state.bgDim = DEFAULT_BG_DIM;
    el.bgInput.value = '';
    renderBackground(currentStats.rankedManhwa);
    el.exportStatus.textContent = 'Background reset to Obsidian / Purple.';
  });

  el.exportBtn.addEventListener('click', () => {
    exportStoryCardPng({
      storyCardEl: el.storyCard,
      buttonEl: el.exportBtn,
      statusEl: el.exportStatus,
      scope: state.selectedScope,
    });
  });

  // Initial render
  populateYearFilter();
  renderAll();

  return {
    /** Replaces the loaded library (used by Phase 4 .tachibk parser). */
    setLibrary(nextLibrary) {
      state.rawLibrary = Array.isArray(nextLibrary) ? nextLibrary : [];
      state.selectedMangaIds = [];
      state.customCoverDataUrl = null;
      el.coverInput.value = '';
      populateYearFilter();
      renderAll();
    },
    renderAll,
  };
}
