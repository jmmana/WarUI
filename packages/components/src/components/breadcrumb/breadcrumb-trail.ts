import { safeHref } from '../icon-button/icon-sanitizer.js';
import { applyPermissions, filesystemTrail, pickPath, stepsTrail } from './breadcrumb-data.js';
import { adoptTrail, lookupLocale } from './breadcrumb-extras.js';
import type { BreadcrumbHost } from './breadcrumb-host.js';
import type { WarBreadcrumbItem } from './breadcrumb-types.js';

/** Executes localized for WarBreadcrumb. */
export function getLocalizedItems(host: BreadcrumbHost, items: readonly WarBreadcrumbItem[],): readonly WarBreadcrumbItem[] {
  if (!host.labels) return items;
  const table = host.labels;
  return items.map((item) => {
    const entry = item.id ? table[item.id] : undefined;
    const text = entry
      ? lookupLocale(entry, host.effectiveLocale, host.fallbackLocales)
      : undefined;
    return text ? { ...item, label: text } : item;
  });
}

/** Executes hydrate for WarBreadcrumb. */
export function applyHydration(host: BreadcrumbHost): void {
  if (host.items.length) return;
  const found = adoptTrail(host);
  if (found.length) host.items = found;
}

/** Executes getItems for WarBreadcrumb. */
export function getItems(host: BreadcrumbHost): WarBreadcrumbItem[] {
  return host.trail.map((item) => ({ ...item }));
}

/** Computes trail for WarBreadcrumb. */
export function computeTrail(host: BreadcrumbHost): readonly WarBreadcrumbItem[] {
  const items = getLocalizedItems(host, host.model.length ? host.model : getFallbackItems(host));
  if (
    host.root === 'none' ||
    (host.hideRootAtFirstLevel && items.length <= 1)
  )
    return items;
  const label = host.rootLabel || host.getMessage('breadcrumbHome');
  const href = safeHref(host.rootHref);
  if (
    items[0] &&
    (href ? safeHref(items[0].href) === href : items[0].label === label)
  )
    return items;
  return [
    {
      label,
      ...(href ? { href } : {}),
      ...(host.root !== 'text'
        ? { icon: '⌂', iconOnly: host.root === 'icon' }
        : {}),
    },
    ...items,
  ];
}

/** Executes finalize for WarBreadcrumb. */
export function computeFinalTrail(host: BreadcrumbHost, base: readonly WarBreadcrumbItem[],): readonly WarBreadcrumbItem[] {
  let items = [...base];
  if (host.paths && Object.keys(host.paths).length) {
    const picked = pickPath(
      host.paths,
      host.pathStrategy,
      host.entryPath,
      host.canonical,
    );
    if (picked) items = picked;
  }
  items = applyPermissions(items, host.canAccess, host.deniedPolicy);
  if (host.mode === 'steps') {
    const marked = items.findIndex((item) => item.current);
    const current = host.currentIndex ?? (marked >= 0 ? marked : 0);
    items = stepsTrail(
      items,
      current,
      host.allowJump,
      host.getMessage('breadcrumbStepLocked'),
    );
  } else if (host.mode === 'filesystem')
    items = filesystemTrail(items, host.rootLabel, host.rootStyle);
  if (host.trailType === 'history' && host.visited.length)
    items = [...host.visited];
  else if (host.trailType === 'attribute')
    items = items.map((item) => {
      const key = (item as { key?: string }).key;
      return key ? { ...item, label: `${key}: ${item.label}` } : item;
    });
  return items;
}

/** Executes push for WarBreadcrumb. */
export function applyPush(host: BreadcrumbHost, item: WarBreadcrumbItem): void {
  host.items = [...host.items, item];
  host.currentIndex = undefined;
  host.emit('breadcrumb-trail-change', {
    action: 'push',
    length: host.items.length,
  });
}

/** Executes replaceLast for WarBreadcrumb. */
export function applyReplaceLast(host: BreadcrumbHost, item: WarBreadcrumbItem): void {
  host.items = [...host.items.slice(0, -1), item];
  host.currentIndex = undefined;
  host.emit('breadcrumb-trail-change', {
    action: 'replaceLast',
    length: host.items.length,
  });
}

/** Executes getTrail for WarBreadcrumb. */
export function getTrail(host: BreadcrumbHost): WarBreadcrumbItem[] {
  return host.trail.map((item) => ({ ...item }));
}

/** Computes errorText for WarBreadcrumb. */
export function getErrorText(host: BreadcrumbHost): string {
  if (host.error instanceof Error) return host.error.message;
  return typeof host.error === 'string'
    ? host.error
    : host.getMessage('breadcrumbLoadError');
}

/** Executes empty for WarBreadcrumb. */
export function getFallbackItems(host: BreadcrumbHost): readonly WarBreadcrumbItem[] {
  return host.error || !host.items.length ? host.fallbackItems : [];
}
