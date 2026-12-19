import { detectType, initialView, safeUrl, stepIndex, type WarLightboxItem, type WarLightboxType } from './lightbox-model.js';
import type { WarLightboxCause, WarLightboxChangeDetail } from './lightbox-types.js';
import type { LightboxHost } from './lightbox-host.js';
import type { WarLightbox } from './war-lightbox.js';

/** Computes slides for WarLightbox. */
export function slides(host: LightboxHost): readonly WarLightboxItem[] {
  const group = host.group;
  return group && host.items.some((i) => i.group !== undefined)
    ? host.items.filter((i) => i.group === group)
    : host.items;
}

/** Computes current for WarLightbox. */
export function current(host: LightboxHost): WarLightboxItem | undefined {
  return host.slides[host.index];
}

/** Executes typeOf for WarLightbox. */
export function typeOf(host: LightboxHost, item: WarLightboxItem): WarLightboxType {
  return detectType(item, host.typeRules ?? []);
}

/** Executes goTo for WarLightbox. */
export function goTo(host: LightboxHost, index: number, cause: WarLightboxCause = 'api'): boolean {
  const next = Math.max(0, Math.min(host.slides.length - 1, index));
  if (next === host.index || !host.slides.length) return false;
  host.direction_ = next > host.index ? 1 : -1;
  host.renderRoot
    ?.querySelectorAll<HTMLMediaElement>('.stage video, .stage audio')
    .forEach((media) => media.pause?.());
  host.index = next;
  host.visited.push(next);
  if (!host.keepView) host.view = initialView();
  host.page = 1;
  host.reveal = 50;
  host.popup = '';
  host.pixel = '';
  host.mapLoaded = false;
  host.panel = null;
  host.count('change');
  host.send('change', {
    index: next,
    item: host.slides[next]!,
    cause,
  } satisfies WarLightboxChangeDetail);
  host.speak(
    host.text('lightboxShown', {
      name: host.name(),
      index: next + 1,
      count: host.slides.length,
    }),
  );
  if (host.opened) host.writeHistory();
  host.preloadNeighbours();
  void host.fetchMore();
  return true;
}

/** Executes next for WarLightbox. */
export function next(host: LightboxHost, cause: WarLightboxCause = 'api'): boolean {
  return host.goTo(
    stepIndex(host.index, 1, host.slides.length, host.loop),
    cause,
  );
}

/** Executes previous for WarLightbox. */
export function previous(host: LightboxHost, cause: WarLightboxCause = 'api'): boolean {
  return host.goTo(
    stepIndex(host.index, -1, host.slides.length, host.loop),
    cause,
  );
}

/** Executes updateItem for WarLightbox. */
export function updateItem(host: LightboxHost, index: number, changes: WarLightboxItem): void {
  const target = host.slides[index];
  host.items = host.items.map((item) =>
    item === target ? { ...item, ...changes } : item,
  );
  host.failed.delete(index);
  host.sources.delete(index);
}

/** Executes appendItems for WarLightbox. */
export function appendItems(host: LightboxHost, items: readonly WarLightboxItem[]): void {
  host.items = [...host.items, ...items];
}

/** Executes setGroup for WarLightbox. */
export function setGroup(host: LightboxHost, group: string): void {
  host.group = group;
  host.index = 0;
  host.send('group-change', { group });
}

/** Executes fetchMore for WarLightbox. */
export async function fetchMore(host: LightboxHost): Promise<void> {
  if (
    !host.loadMore ||
    !host.hasMore ||
    host.fetching ||
    host.index < host.items.length - 2
  )
    return;
  host.fetching = true;
  const request = host.request;
  host.requestUpdate();
  try {
    const page = await host.loadMore(host.items.length, host.filter);
    if (request !== host.request) return;
    host.items = [...host.items, ...page.items];
    host.hasMore = page.hasMore;
  } catch (error) {
    host.fail(error);
  } finally {
    host.fetching = false;
    host.requestUpdate();
  }
}

/** Executes reload for WarLightbox. */
export async function reload(host: LightboxHost): Promise<void> {
  if (!host.loadMore) return;
  const request = ++host.request;
  host.loading = true;
  try {
    const page = await host.loadMore(0, host.filter);
    if (request !== host.request) return;
    host.items = page.items;
    host.hasMore = page.hasMore;
    host.index = 0;
    host.thrown = '';
  } catch (error) {
    host.fail(error);
  } finally {
    if (request === host.request) host.loading = false;
  }
}

/** Executes source for WarLightbox. */
export function source(host: LightboxHost, index: number): string {
  return safeUrl(host.sources.get(index) ?? host.slides[index]?.src);
}

/** Executes preloadNeighbours for WarLightbox. */
export function preloadNeighbours(host: LightboxHost): void {
  const view = host.ownerDocument.defaultView;
  if (!view) return;
  for (let step = 1; step <= host.preload; step += 1)
    for (const at of [host.index + step, host.index - step]) {
      const item = host.slides[at];
      if (!item || host.typeOf(item) !== 'image') continue;
      const src = host.source(at);
      if (!src || host.cache.has(src)) continue;
      const image = new view.Image();
      image.src = src;
      host.cache.set(src, image);
      while (host.cache.size > host.cacheSize)
        host.cache.delete(host.cache.keys().next().value as string);
    }
}

/** Computes preloaded for WarLightbox. */
export function preloaded(host: LightboxHost): string[] {
  return [...host.cache.keys()];
}

/** Executes play for WarLightbox. */
export function play(host: LightboxHost): void {
  host.playing = true;
  const tick = () => {
    if (!host.playing) return;
    const moved = host.next('autoplay');
    if (moved) host.later('slideshow', tick, host.interval);
    else host.pause();
  };
  host.later('slideshow', tick, host.interval);
  host.requestUpdate();
}

/** Executes pause for WarLightbox. */
export function pause(host: LightboxHost): void {
  host.playing = false;
  clearTimeout(host.timers.get('slideshow'));
  host.timers.delete('slideshow');
  host.requestUpdate();
}

/** Executes toggleSelected for WarLightbox. */
export function toggleSelected(host: LightboxHost, index = host.index): void {
  const chosen = new Set(host.selection);
  if (chosen.has(index)) chosen.delete(index);
  else chosen.add(index);
  host.selection = [...chosen].sort((a, b) => a - b);
  host.send('selection-change', { selection: host.selection });
}

/** Executes fromLinks for WarLightbox. */
export function fromLinks(host: LightboxHost, root: ParentNode = host, selector = host.selector || 'a[href]') {
  host.items = [...root.querySelectorAll<HTMLElement>(selector)].map(
    (node) => {
      const image = node.querySelector('img');
      return {
        src: node.getAttribute('href') ?? image?.getAttribute('src') ?? '',
        thumb: image?.getAttribute('src') ?? undefined,
        title: node.dataset['title'] ?? image?.alt ?? node.textContent.trim(),
        alt: image?.alt ?? node.textContent.trim(),
        caption: node.dataset['caption'],
      };
    },
  );
  return host.items;
}

/** Executes onMediaError for WarLightbox. */
export async function onMediaError(host: LightboxHost, index: number): Promise<void> {
  const item = host.slides[index];
  if (!item) return;
  if (host.refreshSource && !host.refreshed.has(index)) {
    host.refreshed.add(index);
    try {
      host.sources.set(index, await host.refreshSource(item));
      host.requestUpdate();
      return;
    } catch (error) {
      host.send('error', { message: String(error), index });
    }
  }
  host.failed.add(index);
  host.send('error', { message: 'load failed', index });
  host.requestUpdate();
}

/** Executes onMediaLoad for WarLightbox. */
export function onMediaLoad(host: LightboxHost, index: number): void {
  if (host.loaded.has(index)) return;
  host.loaded.add(index);
  host.send('load', { index });
  host.requestUpdate();
}
