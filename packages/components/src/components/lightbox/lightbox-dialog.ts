import type { WarLightboxCause } from './lightbox-types.js';
import type { LightboxHost } from './lightbox-host.js';
import type { WarLightbox } from './war-lightbox.js';

/** Computes dialog for WarLightbox. */
export function dialog(host: LightboxHost): HTMLDialogElement | null {
  return host.renderRoot?.querySelector('dialog') ?? null;
}

/** Executes open for WarLightbox. */
export function open(host: LightboxHost, index = host.index, cause: WarLightboxCause = 'api', origin?: Element,): boolean {
  if (!host.send('before-open', { index, cause }, true)) return false;
  host.opener = origin ?? host.ownerDocument.activeElement;
  host.index = Math.max(0, Math.min(host.slides.length - 1, index));
  host.visited = [host.index];
  host.opened = true;
  host.count('open');
  host.send('open', { index: host.index, cause });
  host.send('open-change', { open: true, reason: cause });
  host.speak(
    host.text('lightboxShown', {
      name: host.name(),
      index: host.index + 1,
      count: host.slides.length,
    }),
  );
  return true;
}

/** Executes close for WarLightbox. */
export function close(host: LightboxHost, cause: WarLightboxCause = 'api'): boolean {
  if (!host.opened) return false;
  if (!host.send('before-close', { index: host.index, cause }, true))
    return false;
  host.opened = false;
  host.count('close');
  host.send('close', { index: host.index, cause });
  host.send('open-change', { open: false, reason: cause });
  return true;
}

/** Executes getUrl for WarLightbox. */
export function getUrl(host: LightboxHost): string {
  const location = host.ownerDocument.defaultView?.location;
  const base = location?.href.split('#')[0] ?? '';
  return `${base}#${host.hashFormat
    .replace('{index}', String(host.index + 1))
    .replace('{id}', String(host.current?.id ?? host.index + 1))}`;
}

/** Executes writeHistory for WarLightbox. */
export function writeHistory(host: LightboxHost): void {
  const view = host.ownerDocument.defaultView;
  if (!host.history || !view) return;
  view.history.replaceState(view.history.state, '', host.getUrl());
}

/** Executes clearHash for WarLightbox. */
export function clearHash(host: LightboxHost): void {
  const view = host.ownerDocument.defaultView;
  view?.history.replaceState(
    view.history.state,
    '',
    view.location.href.split('#')[0],
  );
}

/** Executes openFromUrl for WarLightbox. */
export function openFromUrl(host: LightboxHost, url?: string): boolean {
  const hash = (
    url ??
    host.ownerDocument.defaultView?.location.href ??
    ''
  ).split('#')[1];
  if (!hash) return false;
  for (let i = 0; i < host.slides.length; i += 1) {
    const expected = host.hashFormat
      .replace('{index}', String(i + 1))
      .replace('{id}', String(host.slides[i]!.id ?? i + 1));
    if (hash === expected) return host.open(i, 'history');
  }
  return false;
}

/** Executes enterFullscreen for WarLightbox. */
export async function enterFullscreen(host: LightboxHost): Promise<void> {
  host.expanded = true;
  try {
    await host.requestFullscreen?.();
  } catch {
    // Embedded pages may refuse; the expanded layout still fills the window.
  }
}

/** Executes exitFullscreen for WarLightbox. */
export async function exitFullscreen(host: LightboxHost): Promise<void> {
  host.expanded = false;
  if (host.ownerDocument.fullscreenElement)
    await host.ownerDocument.exitFullscreen?.();
}

/** Executes focus for WarLightbox. */
export function focus(host: LightboxHost, options?: FocusOptions): void {
  host.renderRoot.querySelector<HTMLElement>('.close')?.focus(options);
}

/** Executes prepare for WarLightbox. */
export async function prepare(host: LightboxHost): Promise<void> {
  if (!host.loadFeature || host.lazyRequested) return;
  host.lazyRequested = true;
  try {
    host.lazyTemplate = await host.loadFeature();
    host.requestUpdate();
  } catch (error) {
    host.fail(error);
  }
}
