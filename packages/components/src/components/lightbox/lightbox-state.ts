import type { PropertyValues } from 'lit';
import type { WarLightboxItem } from './lightbox-model.js';
import type { WarLightboxState } from './lightbox-types.js';
import { catalog } from './lightbox-constants.js';
import type { LightboxHost } from './lightbox-host.js';
import type { WarLightbox } from './war-lightbox.js';

/** Executes now for WarLightbox. */
export function now(host: LightboxHost): number {
  return host.clock ? host.clock() : Date.now();
}

/** Executes send for WarLightbox. */
export function send(host: LightboxHost, name: string, detail: unknown, cancelable = false): boolean {
  host.eventLog.push({ type: `war-${name}`, at: host.now(), detail });
  if (host.eventLog.length > 50) host.eventLog.shift();
  return host.emit(name, detail, { cancelable });
}

/** Executes count for WarLightbox. */
export function count(host: LightboxHost, action: string): void {
  host.stats[action] = (host.stats[action] ?? 0) + 1;
  host.send('interaction', { action, index: host.index });
}

/** Executes getStats for WarLightbox. */
export function getStats(host: LightboxHost): Record<string, number> {
  return { ...host.stats };
}

/** Executes fail for WarLightbox. */
export function fail(host: LightboxHost, error: unknown): void {
  const message = error instanceof Error ? error.message : String(error);
  if (host.thrown === message) return;
  host.thrown = message;
  queueMicrotask(() => {
    host.send('error', { message });
    host.requestUpdate();
  });
}

/** Executes later for WarLightbox. */
export function later(host: LightboxHost, key: string, run: () => void, ms: number): void {
  clearTimeout(host.timers.get(key));
  host.timers.set(
    key,
    setTimeout(() => {
      host.timers.delete(key);
      run();
    }, ms),
  );
}

/** Executes getState for WarLightbox. */
export function getState(host: LightboxHost): WarLightboxState {
  return {
    open: host.opened,
    index: host.index,
    zoom: host.view.zoom,
    x: host.view.x,
    y: host.view.y,
    rotation: host.view.rotation,
    selection: [...host.selection],
    group: host.group,
  };
}

/** Executes setState for WarLightbox. */
export function setState(host: LightboxHost, state: Partial<WarLightboxState>): void {
  if (state.group !== undefined) host.group = state.group;
  if (state.index !== undefined) host.index = state.index;
  if (state.selection) host.selection = [...state.selection];
  host.view = {
    ...host.view,
    zoom: state.zoom ?? host.view.zoom,
    x: state.x ?? host.view.x,
    y: state.y ?? host.view.y,
    rotation: state.rotation ?? host.view.rotation,
  };
  if (state.open === true && !host.opened) host.open(host.index);
  if (state.open === false) host.close();
  host.requestUpdate();
}

/** Executes savePreferences for WarLightbox. */
export function savePreferences(host: LightboxHost): void {
  if (!host.persistKey) return;
  try {
    localStorage.setItem(
      host.persistKey,
      JSON.stringify({
        info: host.showInfo,
        thumbnails: host.thumbnails,
        captionPosition: host.captionPosition,
      }),
    );
  } catch {
    // Storage can be blocked.
  }
}

/** Executes restorePreferences for WarLightbox. */
export function restorePreferences(host: LightboxHost): void {
  if (!host.persistKey) return;
  try {
    const saved = JSON.parse(
      localStorage.getItem(host.persistKey) ?? 'null',
    ) as {
      info: boolean | null;
      thumbnails: boolean;
      captionPosition: WarLightbox['captionPosition'];
    } | null;
    if (!saved) return;
    host.showInfo = saved.info;
    host.thumbnails = saved.thumbnails;
    host.captionPosition = saved.captionPosition;
  } catch {
    // Ignore damaged preferences.
  }
}

/** Executes resetPreferences for WarLightbox. */
export function resetPreferences(host: LightboxHost): void {
  try {
    if (host.persistKey) localStorage.removeItem(host.persistKey);
  } catch {
    // Storage can be blocked.
  }
  host.showInfo = null;
  host.thumbnails = false;
  host.captionPosition = 'bottom';
}

/** Computes model for WarLightbox. */
export function model(host: LightboxHost): unknown {
  return host.adapter ? host.adapter.fromModel(host.items) : host.items;
}

/** Updates model on WarLightbox. */
export function setModel(host: LightboxHost, source: unknown): void {
  host.items = host.adapter
    ? host.adapter.toModel(source as never)
    : (source as WarLightboxItem[]);
}

/** Executes diagnostics for WarLightbox. */
export function diagnostics(host: LightboxHost): { renders: number; lastRenderMs: number; timers: number; cached: number; thumbs: number; items: number; } {
  return {
    renders: host.renders,
    lastRenderMs: host.lastRenderMs,
    timers: host.timers.size,
    cached: host.cache.size,
    thumbs: host.renderRoot.querySelectorAll('.thumbs button').length,
    items: host.items.length,
  };
}

/** Executes retry for WarLightbox. */
export function retry(host: LightboxHost): void {
  host.thrown = '';
  host.error = '';
  host.failed.delete(host.index);
  host.refreshed.delete(host.index);
  if (host.loadMore && !host.items.length) void host.reload();
  host.requestUpdate();
}

/** Handles onTrigger callback for WarLightbox. */
export function onTrigger(host: LightboxHost, event: Event): void {
  if (!host.trigger) return;
  const target = (event.composedPath()[0] as Element).closest?.(host.trigger);
  if (!target) return;
  event.preventDefault();
  const all = [
    ...(host.getRootNode() as Document).querySelectorAll(host.trigger),
  ];
  const group = target.getAttribute('data-group') ?? '';
  if (group !== host.group && group) host.setGroup(group);
  const index = Number(
    target.getAttribute('data-index') ?? all.indexOf(target),
  );
  host.open(index, 'trigger', target);
}

/** Executes destroy for WarLightbox. */
export function destroy(host: LightboxHost): void {
  host.cache.clear();
  host.eventLog.length = 0;
  host.visited = [];
  host.remove();
}

/** Executes willUpdate for WarLightbox. */
export function willUpdate(host: LightboxHost, changed: PropertyValues<WarLightbox>): void {
  host.renderStart = performance.now();
  if (!host.hasUpdated) host.restorePreferences();
  if (changed.has('locale' as never) && host.locale)
    void catalog.load(host.locale).then(
      () => {
        host.requestUpdate();
        host.send('locale-change', { locale: host.locale });
      },
      () => undefined,
    );
  if (changed.has('loadMore' as never) && !host.items.length)
    void host.reload();
  if (changed.has('filter' as never) && host.hasUpdated) void host.reload();
}

/** Executes updated for WarLightbox. */
export function updated(host: LightboxHost, changed: PropertyValues<WarLightbox>): void {
  host.renders += 1;
  host.lastRenderMs = performance.now() - host.renderStart;
  if (host.renderBudget > 0 && host.lastRenderMs > host.renderBudget)
    host.send('budget', {
      ms: host.lastRenderMs,
      budget: host.renderBudget,
    });
  if (changed.has('opened' as never)) {
    if (host.opened) host.show();
    else if (changed.get('opened' as never) !== undefined) host.hide();
  }
}
