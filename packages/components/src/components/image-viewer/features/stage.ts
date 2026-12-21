import { html, nothing } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { renderFeature } from '../../../base/features.js';
import type { WarImageViewerItem } from '../image-viewer-types.js';
import type { ImageViewerHost } from '../image-viewer-host.js';

/** Renders one toolbar button, or the slot of a custom tool. */
export function renderButton(host: ImageViewerHost, name: string) {
  const actions: Record<string, [string, () => unknown]> = {
    previous: ['viewerPrevious', () => host.previous()],
    next: ['viewerNext', () => host.next()],
    'zoom-in': ['viewerZoomIn', () => host.zoomBy(1)],
    'zoom-out': ['viewerZoomOut', () => host.zoomBy(-1)],
    fit: ['viewerFit', () => host.reset()],
    actual: ['viewerActual', () => (host.fit = 'none')],
    rotate: ['viewerRotate', () => host.rotate()],
    flip: ['viewerFlip', () => host.flip()],
    thumbs: ['viewerThumbs', () => (host.thumbnails = !host.thumbnails)],
    grid: ['viewerGrid', () => (host.grid = !host.grid)],
    play: [
      host.playing ? 'viewerPause' : 'viewerPlay',
      () => (host.playing = !host.playing),
    ],
    fullscreen: ['viewerFullscreen', () => host.toggleFullscreen()],
    download: ['viewerDownload', () => host.download()],
    print: ['viewerPrint', () => host.print()],
    share: ['viewerShare', () => host.share()],
    info: ['viewerInfo', () => (host.info = !host.info)],
    keys: ['viewerKeys', () => (host.showKeymap = !host.showKeymap)],
    close: ['viewerClose', () => (host.open = false)],
  };
  const action = actions[name];
  if (!action) return html`<slot name=${`tool-${name}`}></slot>`;
  const permission =
    host.permissions?.[name as 'download' | 'print' | 'share'];
  const off =
    (host.protect || permission === false) &&
    ['download', 'print', 'share'].includes(name);
  return html`<button
    type="button"
    data-tool=${name}
    ?disabled=${off}
    aria-describedby=${off ? 'permission-note' : nothing}
    @click=${() => void action[1]()}
  >
    ${host.text(action[0])}
  </button>`;
}

/** Renders the toolbar with the counter. */
function renderBar(host: ImageViewerHost) {
  return html`<div
    class="bar"
    part="toolbar"
    role="toolbar"
    aria-label=${host.label || host.text('viewerLabel')}
  >
    ${host.tools.split(/\s+/).map((name) => renderButton(host, name))}
    <span part="counter"
      >${host.format(host.index + 1)} /
      ${host.format(host.shown.length)}</span
    >
  </div>`;
}

/** Renders the stage with the picture, placeholder and overlays. */
function renderStage(host: ImageViewerHost, item: WarImageViewerItem) {
  const src = host.broken[item.src] ? item.fallback : item.src;
  return html`<div
    class="stage"
    part="stage"
    role="group"
    tabindex="0"
    aria-label=${`${host.label || host.text('viewerLabel')}. ${host.text(
      'viewerPosition',
      {
        index: host.index + 1,
        count: host.shown.length,
        name: item.alt ?? '',
      },
    )}`}
    aria-busy=${!host.ready}
    style=${styleMap({
      background: host.background || undefined,
      aspectRatio: host.ratio || undefined,
      blockSize: host.ratio ? 'auto' : undefined,
    })}
    @keydown=${host.key}
    @wheel=${(event: WheelEvent) => {
      event.preventDefault();
      host.zoomBy(event.deltaY < 0 ? 1 : -1);
    }}
    @dblclick=${() => (host.zoom > 1 ? host.reset() : host.setView({ zoom: 2 }))}
    @pointerdown=${(e: PointerEvent) => handlePointerDown(host, e)}
    @pointermove=${(e: PointerEvent) => handlePointerMove(host, e)}
    @pointerup=${(e: PointerEvent) => host.pointers.delete(e.pointerId)}
    @pointercancel=${(e: PointerEvent) => host.pointers.delete(e.pointerId)}
    @contextmenu=${(event: MouseEvent) => handleContextMenu(host, event)}
  >
    ${host.ambient && src ? html`<img class="ambient" part="ambient" src=${src} alt="" />` : nothing}
    ${renderPicture(host, item, src)}
    ${renderPlaceholder(host, src)}
    ${host.watermark ? html`<span class="mark" part="watermark">${host.watermark}</span>` : nothing}
    <slot name="overlay"></slot>
    ${renderFeature(host, 'overlays', ['stage'])}
  </div>`;
}

/** Renders the loading notice shown until the image is ready. */
function renderPlaceholder(host: ImageViewerHost, src: string | undefined) {
  return !host.ready && src
    ? html`<span part="placeholder" role="status"
        >${host.text('kitLoading')}</span
      >`
    : nothing;
}

/** Opens the custom context menu at the pointer, or blocks the native one when protected. */
function handleContextMenu(host: ImageViewerHost, event: MouseEvent) {
  if (host.protect) return event.preventDefault();
  if (!host.contextMenu) return;
  event.preventDefault();
  const box = (event.currentTarget as Element).getBoundingClientRect();
  host.menu = {
    x: event.clientX - box.left,
    y: event.clientY - box.top,
  };
}

/** Renders the transformed picture: tiles, the image or the broken notice, with its overlays. */
function renderPicture(host: ImageViewerHost, item: WarImageViewerItem, src: string | undefined) {
  const v = host.view;
  return html`<div
    class="picture"
    style=${styleMap({
      transform: `translate(${v.x}px, ${v.y}px) scale(${host.zoom}) rotate(${v.rotation}deg) scale(${v.flipX ? -1 : 1}, ${v.flipY ? -1 : 1})`,
      transition:
        host.motion === 'reduce' || host.pointers.size
          ? 'none'
          : 'transform 0.2s ease-out',
    })}
  >
    ${
      host.tiles
        ? renderFeature(host, 'tiles', [])
        : src
          ? renderImage(host, item, src)
          : html`<p role="alert" part="broken">
              <slot name="broken">${host.text('viewerBroken')}</slot>
            </p>`
    }
    ${renderFeature(host, 'overlays', ['notes'])}
    ${renderFeature(host, 'inspector', ['grid'])}
  </div>`;
}

/** Renders the image element with its source set, fit and error handling. */
function renderImage(host: ImageViewerHost, item: WarImageViewerItem, src: string) {
  return html`<img
    part="image"
    src=${src}
    srcset=${item.srcset ?? nothing}
    sizes=${item.srcset ? '(min-width: 40rem) 40rem, 100vw' : nothing}
    alt=${item.alt ?? ''}
    draggable="false"
    style=${styleMap({
      objectFit: host.fit,
      imageRendering: host.rendering,
      imageOrientation: host.respectOrientation ? 'from-image' : 'none',
      filter: host.adjust || undefined,
    })}
    @load=${() => (host.ready = true)}
    @error=${() => {
      host.broken = { ...host.broken, [item.src]: true };
      (host as unknown as { send(name: string, detail: unknown): void }).send('error', { message: item.src });
    }}
  />`;
}

/** Starts a pan or pinch, or adds a note when annotating. */
function handlePointerDown(host: ImageViewerHost, event: PointerEvent) {
  if (host.annotating) {
    const box = (event.currentTarget as Element).getBoundingClientRect();
    host.addNote({
      x: (event.clientX - box.left) / (box.width || 1),
      y: (event.clientY - box.top) / (box.height || 1),
      text: String(Object.values(host.notes).flat().length + 1),
    });
    return;
  }
  host.pointers.set(event.pointerId, [event.clientX, event.clientY]);
  (event.currentTarget as Element).setPointerCapture?.(event.pointerId);
}

/** Pans, pinches or swipes the image while a pointer is down. */
function applyPointerDrag(host: ImageViewerHost, event: PointerEvent) {
  const from = host.pointers.get(event.pointerId);
  if (!from) return;
  const now: [number, number] = [event.clientX, event.clientY];
  const other = [...host.pointers].find(
    ([id]) => id !== event.pointerId,
  )?.[1];
  if (other) {
    const before = Math.hypot(from[0] - other[0], from[1] - other[1]);
    const after = Math.hypot(now[0] - other[0], now[1] - other[1]);
    if (before) host.setView({ zoom: host.zoom * (after / before) });
  } else if (host.zoom > 1)
    host.setView({
      x: host.view.x + now[0] - from[0],
      y: host.view.y + now[1] - from[1],
    });
  else if (Math.abs(now[0] - from[0]) > 60) {
    // A swipe on a fitted image changes it.
    host.pointers.clear();
    host.go(host.index + (now[0] < from[0] ? 1 : -1));
    return;
  } else return;
  host.pointers.set(event.pointerId, now);
}

/** Reads the pixel under the pointer for the inspector panel. */
function handlePixelInspect(host: ImageViewerHost, event: PointerEvent) {
  if (!host.inspector) return;
  const image =
    host.renderRoot.querySelector<HTMLImageElement>('.picture > img');
  if (!image?.naturalWidth) return;
  const box = image.getBoundingClientRect();
  const scale = Math.min(
    box.width / image.naturalWidth,
    box.height / image.naturalHeight,
  );
  const shownW = image.naturalWidth * scale;
  const shownH = image.naturalHeight * scale;
  const x = (event.clientX - box.left - (box.width - shownW) / 2) / scale;
  const y = (event.clientY - box.top - (box.height - shownH) / 2) / scale;
  if (x < 0 || y < 0 || x >= image.naturalWidth || y >= image.naturalHeight) {
    host.pixel = null;
    return;
  }
  host.pixel = host.readPixel(x, y) ?? {
    x: Math.floor(x),
    y: Math.floor(y),
    hex: '',
    css: '',
  };
}

/** Handles a pointer move on the stage: drags the view and reads the pixel for the inspector. */
function handlePointerMove(host: ImageViewerHost, event: PointerEvent): void {
  applyPointerDrag(host, event);
  handlePixelInspect(host, event);
}

/** Renders one part of the viewer: the toolbar, or the stage of an item. */
export function render(host: ImageViewerHost, part: 'bar' | 'stage', item?: WarImageViewerItem): unknown {
  return part === 'bar' ? renderBar(host) : renderStage(host, item!);
}
