import type { PropertyValues } from 'lit';
import { runAdapter } from './breadcrumb-data.js';
import { detectDir, readableSegment, routesTrail } from './breadcrumb-extras.js';
import type { BreadcrumbHost } from './breadcrumb-host.js';
import { hierarchyTrail, urlTrail } from './breadcrumb-path.js';
import type { WarBreadcrumb } from './war-breadcrumb.js';
import { computeFinalTrail } from './breadcrumb-trail.js';
import { getActiveIndex, getDomActiveIndex } from './breadcrumb-navigation.js';
import { emitChangeAnnouncement } from './breadcrumb-announcements.js';
import { syncSections } from './breadcrumb-sections.js';
import { applyLabelExpiry, updateLabel } from './breadcrumb-labels.js';
import { applyTokens } from './breadcrumb-theme.js';
import { getHiddenCount } from './breadcrumb-layout.js';

/** Executes willUpdate for WarBreadcrumb. */
export function willUpdate(host: BreadcrumbHost, changes: PropertyValues<WarBreadcrumb>): void {
  if (changes.has('labelResolver')) {
    host.resolverVersion++;
    host.labelCache.clear();
    host.pending.clear();
  }
  if (host.routerAdapter || host.routes) {
    const table = host.routes ?? host.routerAdapter?.routes ?? [];
    const path =
      host.routerAdapter?.currentPath() ??
      globalThis.location?.pathname ??
      '/';
    if (!host.items.length || changes.has('routerAdapter'))
      host.items = routesTrail(table, path);
  }
  applyModelSource(host);
}

/** Builds the breadcrumb model from the adapter, the tree, the routes or the items. */
function applyModelSource(host: BreadcrumbHost) {
  {
    if (host.adapter && host.data !== undefined) {
      host.model = runAdapter(host.adapter, host.data);
    } else if (host.currentId !== undefined && Array.isArray(host.tree)) {
      const result = hierarchyTrail(
        host.tree,
        host.currentId,
        host.idField,
        host.parentField
      );
      host.model = result.items;
      if (result.cycle)
        queueMicrotask(() => host.emit('breadcrumb-path-error', { reason: 'cycle' })
        );
    } else {
      host.model = host.fromUrl
        ? urlTrail(
          host.fromUrl,
          host.segmentLabels ?? {},
          host.labelFormatter ??
          (host.decodeSegments || host.titleCase
            ? (segment: string) => readableSegment(
              segment,
              host.decodeSegments,
              host.titleCase
            )
            : undefined)
        )
        : Array.isArray(host.items)
          ? host.items
          : [];
    }
    host.model = computeFinalTrail(host, host.model);
  }
}

/** Executes updated for WarBreadcrumb. */
export function updated(host: BreadcrumbHost): void {
  handleAfterRender(host);
  if (host.announce) {
    const items = host.trail;
    const index = getActiveIndex(host, items);
    const label = items[index]?.label ?? '';
    if (host.lastAnnounced && label && label !== host.lastAnnounced)
      emitChangeAnnouncement(host, host.announceLevel === 'detailed'
          ? host.getMessage('breadcrumbNavigatedDetail', {
              label,
              n: index + 1,
              total: items.length,
            })
          : host.getMessage('breadcrumbNavigated', { label }));
    host.lastAnnounced = label;
  }
  syncSections(host);
  host.syncDocument();
  if (host.overflowMode === 'scroll' && host.scrollToCurrent) {
    const current = host.renderRoot.querySelector('[aria-current]');
    (current as HTMLElement | null)?.scrollIntoView?.({
      inline: 'end',
      block: 'nearest',
    });
  }
  const hidden = getHiddenCount(host);
  if (hidden !== host.lastHidden) {
    const first = host.lastHidden === -1;
    host.lastHidden = hidden;
    if (!first) host.emit('breadcrumb-collapse-change', { hidden });
  }
  if (host.sticky && host.stickyOffset)
    host.style.setProperty(
      '--war-breadcrumb-sticky-offset',
      host.stickyOffset,
    );
  else host.style.removeProperty('--war-breadcrumb-sticky-offset');
  const resolver = host.labelResolver;
  if (!resolver) return;
  const version = host.resolverVersion;
  resolveLabelUpdates(host, resolver, version);
}

/** Resolves the labels of the model items through the label resolver. */
function resolveLabelUpdates(host: BreadcrumbHost, resolver: (id: string) => Promise<string>, version: number) {
  for (const { id } of host.model) {
    if (!id || host.labelCache.has(id) || host.pending.has(id)) continue;
    host.pending.add(id);
    void Promise.resolve()
      .then(() => resolver(id))
      .then(
        (label) => updateLabel(host, id, label || id, version),
        () => updateLabel(host, id, id, version)
      );
  }
}

/** Executes dispose for WarBreadcrumb. */
export function closeDisposables(host: BreadcrumbHost): void {
  globalThis.clearTimeout(host.resizeTimer);
  globalThis.clearTimeout(host.themeSwitchTimer);
  host.cancelPending();
  host.labelCache.clear();
  host.cacheStamps.clear();
  host.measureCache.clear();
  host.prefetched.clear();
  host.loaded.clear();
  const cleanups = [...host.disposables];
  host.disposables.clear();
  for (const cleanup of cleanups) cleanup();
  host.observer = undefined;
  host.isDisposed = true;
}

/** Executes loadModule for WarBreadcrumb. */
export function loadModule(host: BreadcrumbHost, name: string): Promise<unknown> {
  const known = host.loaded.get(name);
  if (known) return known;
  const loader = host.modules?.[name];
  const promise = (loader ? loader() : Promise.reject(new Error(name))).then(
    (module) => {
      host.emit('breadcrumb-module-loaded', { name });
      host.dispatchEvent(
        new CustomEvent('moduleloaded', {
          detail: { name },
          bubbles: true,
          composed: true,
        }),
      );
      return module;
    },
    (reason: unknown) => {
      host.loaded.delete(name);
      throw reason;
    },
  );
  void promise.catch(() => undefined);
  host.loaded.set(name, promise);
  return promise;
}

/** Executes afterRender for WarBreadcrumb. */
export function handleAfterRender(host: BreadcrumbHost): void {
  host.renderCount++;
  const signature = host.trail.map(
    (item) => `${item.id ?? ''}|${item.label}|${item.href ?? ''}`,
  );
  host.itemsUpdated += signature.filter(
    (entry, index) => entry !== host.lastSignature[index],
  ).length;
  host.lastSignature = signature;
  applyTokens(host);
  if (host.reserveHeight)
    host.style.setProperty('min-block-size', host.reserveHeight);
  else host.style.removeProperty('min-block-size');
  if (host.themeTransition) host.setAttribute('data-theme-transition', '');
  else host.removeAttribute('data-theme-transition');
  const height = host.getBoundingClientRect?.().height ?? 0;
  host.shift = host.lastHeight < 0 ? 0 : Math.abs(height - host.lastHeight);
  host.lastHeight = height;
  applyLabelExpiry(host);
  applyTestIds(host);
  applyLabelDirection(host);
  for (const row of host.renderRoot.querySelectorAll('[part="error"]'))
    void row;
  emitRenderMetrics(host);
}

/** Marks each row and the nav with test ids and flags the current row. */
function applyTestIds(host: BreadcrumbHost): void {
  const root = host.renderRoot;
  const rows = Array.from(root.querySelectorAll<HTMLElement>('ol > li'));
  const current = getDomActiveIndex(host);
  rows.forEach((row, index) => {
    row.setAttribute('data-testid', `breadcrumb-item-${index}`);
    row.toggleAttribute('data-current', index === current);
  });
  root.querySelector('nav')?.setAttribute('data-testid', 'breadcrumb');
}

/** Sets the text direction of every label and link. */
function applyLabelDirection(host: BreadcrumbHost): void {
  const root = host.renderRoot;
  for (const element of root.querySelectorAll<HTMLElement>(
    'ol [part="label"], ol a[part="link"]',
  )) {
    if (host.labelDir !== 'auto') element.setAttribute('dir', host.labelDir);
    else if (host.autoDetectDir) {
      const found = detectDir(element.textContent ?? '');
      if (found) element.setAttribute('dir', found);
    } else element.removeAttribute('dir');
  }
}

/** Records the render time and emits the metrics event. */
function emitRenderMetrics(host: BreadcrumbHost): void {
  if (host.metrics) {
    const took = globalThis.performance.now() - host.renderStarted;
    host.samples.push(took);
    if (host.samples.length > 100) host.samples.shift();
    if (host.metricsMarks) {
      globalThis.performance.mark?.('war-breadcrumb-render-end');
      try {
        globalThis.performance.measure?.(
          'war-breadcrumb-render',
          'war-breadcrumb-render-start',
          'war-breadcrumb-render-end',
        );
      } catch {
        /* marks may be missing */
      }
    }
    host.emit('breadcrumb-metrics', host.getMetrics());
  }
}
