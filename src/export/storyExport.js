import { snapdom } from '@zumer/snapdom';

const EXPORT_WIDTH = 1080;
const EXPORT_HEIGHT = 1920;

async function waitForImages(container) {
  const images = Array.from(container.querySelectorAll('img')).filter(
    (img) => !img.hidden && !img.closest('[hidden]') && img.src
  );
  await Promise.all(
    images.map(async (img) => {
      const showFallback = () => {
        img.hidden = true;
        const fallback = img.nextElementSibling;
        if (fallback && fallback.hidden) {
          fallback.hidden = false;
        }
      };

      if (!img.complete) {
        await new Promise((resolve) => {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', () => {
            showFallback();
            resolve();
          }, { once: true });
        });
      }

      if (!img.hidden && img.naturalWidth === 0) {
        showFallback();
        return;
      }

      if (!img.hidden && typeof img.decode === 'function') {
        try {
          await img.decode();
        } catch {
          showFallback();
        }
      }
    })
  );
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

    await waitForImages(clone);

    const filename = `mihon-wrapped-${scope === 'all' ? 'all-time' : scope}`;
    await snapdom.download(clone, {
      format: 'png',
      filename,
      width: EXPORT_WIDTH,
      height: EXPORT_HEIGHT,
      scale: 1,
      dpr: 1,
      backgroundColor: '#07060c',
      embedFonts: false,
    });

    statusEl.textContent = `Downloaded ${filename}.png (1080 × 1920 px).`;
  } catch (error) {
    console.error('Story card export failed:', error);
    statusEl.textContent = 'Export failed. Check the browser console for details.';
  } finally {
    host.remove();
    buttonEl.disabled = false;
    buttonEl.textContent = originalLabel;
  }
}
