import { snapdom } from '@zumer/snapdom';

const EXPORT_WIDTH = 1080;
const EXPORT_HEIGHT = 1920;

function showImageFallback(img) {
  img.removeAttribute('src');
  img.hidden = true;
  const fallback = img.nextElementSibling;
  if (fallback && fallback.hidden) {
    fallback.hidden = false;
  }
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image blob.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Converts external image URLs in `container` into data URLs so both the blur canvas
 * and SnapDOM's SVG foreignObject can embed them without CORS taint or failures.
 * Returns the number of visible images that could not be inlined.
 */
async function inlineExternalImages(container) {
  const images = Array.from(container.querySelectorAll('img')).filter(
    (img) => !img.hidden && !img.closest('[hidden]') && img.src
  );

  const cache = new Map();
  let blockedCount = 0;

  await Promise.all(
    images.map(async (img) => {
      const src = img.getAttribute('src') || '';
      if (!src || /^data:/i.test(src)) return;

      if (!cache.has(src)) {
        cache.set(
          src,
          fetch(src, { mode: 'cors', credentials: 'omit', cache: 'reload' })
            .then((res) => {
              if (!res.ok) throw new Error(`HTTP ${res.status}`);
              return res.blob();
            })
            .then((blob) => blobToDataUrl(blob))
            .catch(() => null)
        );
      }

      const dataUrl = await cache.get(src);
      if (dataUrl) {
        img.src = dataUrl;
      } else {
        blockedCount += 1;
        showImageFallback(img);
      }
    })
  );

  return blockedCount;
}

async function waitForImages(container) {
  const images = Array.from(container.querySelectorAll('img')).filter(
    (img) => !img.hidden && !img.closest('[hidden]') && img.src
  );
  await Promise.all(
    images.map(async (img) => {
      if (!img.complete) {
        await new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', () => {
            showImageFallback(img);
            resolve();
          }, { once: true });
        });
      }

      if (!img.hidden && img.naturalWidth === 0) {
        showImageFallback(img);
        return;
      }

      if (!img.hidden && typeof img.decode === 'function') {
        try {
          await img.decode();
        } catch {
          showImageFallback(img);
        }
      }
    })
  );
}

/**
 * Draws a cover-cropped, pre-blurred copy of `img` onto a 1080x1920 canvas so the blur
 * is baked directly into the exported pixels (never lost if SVG foreignObject skips CSS filter).
 * Falls back silently to CSS filter if the image is cross-origin tainted.
 */
function bakeBlurredBackground(clone) {
  const bgImg = clone.querySelector('.card-bg-img');
  if (!bgImg || bgImg.hidden || !bgImg.src || bgImg.naturalWidth === 0) return;

  const rawBlur = clone.style.getPropertyValue('--bg-blur') || getComputedStyle(bgImg).getPropertyValue('--bg-blur');
  const blurPx = Math.max(0, Number.parseFloat(rawBlur) || 0);

  const canvas = document.createElement('canvas');
  canvas.width = EXPORT_WIDTH;
  canvas.height = EXPORT_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Compute object-fit: cover rect expanded slightly by blur bleed so edges stay solid.
  const bleed = blurPx > 0 ? Math.ceil(blurPx * 2.5) : 0;
  const targetW = EXPORT_WIDTH + bleed * 2;
  const targetH = EXPORT_HEIGHT + bleed * 2;
  const scale = Math.max(targetW / bgImg.naturalWidth, targetH / bgImg.naturalHeight);
  const drawW = bgImg.naturalWidth * scale;
  const drawH = bgImg.naturalHeight * scale;
  const drawX = (EXPORT_WIDTH - drawW) / 2;
  const drawY = (EXPORT_HEIGHT - drawH) / 2;

  try {
    ctx.fillStyle = '#0b0714';
    ctx.fillRect(0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);

    if (blurPx > 0 && 'filter' in ctx) {
      ctx.filter = `blur(${blurPx}px)`;
      ctx.drawImage(bgImg, drawX, drawY, drawW, drawH);
      ctx.filter = 'none';
    } else if (blurPx > 0) {
      // Downscale/upscale fallback for browsers without CanvasRenderingContext2D.filter
      const factor = Math.max(4, Math.round(blurPx * 0.6));
      const smallW = Math.max(8, Math.round(EXPORT_WIDTH / factor));
      const smallH = Math.max(8, Math.round(EXPORT_HEIGHT / factor));
      const small = document.createElement('canvas');
      small.width = smallW;
      small.height = smallH;
      const sctx = small.getContext('2d');
      if (sctx) {
        sctx.imageSmoothingEnabled = true;
        sctx.imageSmoothingQuality = 'high';
        sctx.drawImage(bgImg, drawX / factor, drawY / factor, drawW / factor, drawH / factor);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(small, 0, 0, EXPORT_WIDTH, EXPORT_HEIGHT);
      } else {
        ctx.drawImage(bgImg, drawX, drawY, drawW, drawH);
      }
    } else {
      ctx.drawImage(bgImg, drawX, drawY, drawW, drawH);
    }

    const bakedUrl = canvas.toDataURL('image/jpeg', 0.92);
    bgImg.src = bakedUrl;
    bgImg.style.filter = 'none';
    bgImg.style.transform = 'none';
  } catch {
    // Cross-origin image tainted the canvas; keep the live CSS blur filter fallback.
  }
}

/**
 * Exports #story-card at true 1080×1920 px by cloning it into an unscaled off-screen container.
 *
 * @param {{
 *   storyCardEl: HTMLElement,
 *   buttonEl: HTMLButtonElement,
 *   statusEl: HTMLElement,
 *   scope: 'all' | number
 * }} params
 */
export async function exportStoryCardPng({ storyCardEl, buttonEl, statusEl, scope }) {
  const originalLabel = buttonEl.textContent;
  buttonEl.disabled = true;
  buttonEl.textContent = 'Exporting...';
  statusEl.textContent = 'Rendering 1080 × 1920 PNG...';

  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  Object.assign(host.style, {
    position: 'fixed',
    left: '-9999px',
    top: '0',
    width: `${EXPORT_WIDTH}px`,
    height: `${EXPORT_HEIGHT}px`,
    overflow: 'hidden',
    pointerEvents: 'none',
    zIndex: '-1',
  });

  try {
    await document.fonts.ready;

    const clone = storyCardEl.cloneNode(true);
    clone.removeAttribute('id');
    clone.style.transform = 'none';
    clone.style.setProperty('--preview-scale', '1');
    clone.style.width = `${EXPORT_WIDTH}px`;
    clone.style.height = `${EXPORT_HEIGHT}px`;

    host.appendChild(clone);
    document.body.appendChild(host);

    const blockedCount = await inlineExternalImages(clone);
    await waitForImages(clone);
    bakeBlurredBackground(clone);
    await waitForImages(clone);

    const filename = `mihon-wrapped-${scope === 'all' ? 'all-time' : scope}`;
    await snapdom.download(clone, {
      format: 'png',
      filename,
      width: EXPORT_WIDTH,
      height: EXPORT_HEIGHT,
      scale: 1,
      dpr: 1,
      backgroundColor: '#0b0714',
      embedFonts: false,
      placeholders: false,
    });

    if (blockedCount > 0) {
      statusEl.textContent = `Downloaded ${filename}.png (1080 × 1920 px). ${blockedCount} external image${blockedCount === 1 ? '' : 's'} blocked by CORS — upload a local cover/background to include them.`;
    } else {
      statusEl.textContent = `Downloaded ${filename}.png (1080 × 1920 px).`;
    }
  } catch (error) {
    console.error('Story card export failed:', error);
    statusEl.textContent = 'Export failed. Check the browser console for details.';
  } finally {
    host.remove();
    buttonEl.disabled = false;
    buttonEl.textContent = originalLabel;
  }
}
