/**
 * WarCalendar instance isolation helpers (CALE-A01-F25, issue #241).
 *
 * Framework-free and independent of the WarCalendar class (it only needs the
 * structural `CalendarLike` surface), so it is tree-shakeable.
 *
 * Id scheme: `<idPrefix>-<n>` where `n` comes from a module-wide counter that
 * is never reused. The prefix is sanitized to `[A-Za-z0-9_-]`, defaulting to
 * `war-calendar`. Two instances sharing a prefix still get different ids
 * because the counter always differs. The instance root gets the instance id
 * and each region gets `<instanceId>-<region>`. Instance ids always end in
 * digits, so they can never equal a region id.
 */

export type ScopedRegionName = 'header' | 'toolbar' | 'body' | 'footer';

/** The part of WarCalendar that the layout helpers rely on. */
export interface CalendarLike {
  readonly el: HTMLElement;
  readonly mounted: boolean;
  getRegionElement(name: string): HTMLElement | null;
  on(
    type: 'regionvisibilitychange',
    listener: (detail: { region: string; visible: boolean }) => void,
  ): () => void;
}

export interface InstanceScopeOptions {
  idPrefix?: string;
}

export interface InstanceScope {
  readonly instanceId: string;
  readonly idPrefix: string;
  /** Builds an id that is unique to this instance. */
  id(name: string): string;
  /** (Re)applies ids to the root and the regions that currently exist. */
  apply(): void;
  /** Removes the applied ids and unregisters the instance. */
  dispose(): void;
}

const REGION_NAMES: readonly ScopedRegionName[] = [
  'header',
  'toolbar',
  'body',
  'footer',
];

let counter = 0;
const registry = new Set<string>();

function normalizePrefix(prefix: string | undefined): string {
  const cleaned = String(prefix ?? '')
    .trim()
    .replace(/[^A-Za-z0-9_-]+/g, '-');
  return cleaned || 'war-calendar';
}

/** Ids of the scopes that are currently registered (diagnostics only). */
export function listCalendarInstances(): readonly string[] {
  return [...registry];
}

/**
 * Gives a mounted calendar page-unique ids. Ids are re-applied whenever a
 * region is shown again, because hidden regions are removed from the DOM.
 */
export function scopeCalendarIds(
  calendar: CalendarLike,
  options: InstanceScopeOptions = {},
): InstanceScope {
  const idPrefix = normalizePrefix(options.idPrefix);
  counter += 1;
  const instanceId = `${idPrefix}-${counter}`;
  const bodyId = `${instanceId}-body`;
  const claimed = new Set<HTMLElement>();
  registry.add(instanceId);

  const claim = (element: HTMLElement, id: string): void => {
    element.id = id;
    claimed.add(element);
  };

  const apply = (): void => {
    const body = calendar.getRegionElement('body');
    const root = body?.parentElement;
    if (!body || !root) return;
    claim(root, instanceId);
    for (const region of REGION_NAMES) {
      const element = calendar.getRegionElement(region);
      if (element) claim(element, `${instanceId}-${region}`);
    }
    calendar.getRegionElement('toolbar')?.setAttribute('aria-controls', bodyId);
  };

  const unsubscribe = calendar.on('regionvisibilitychange', apply);
  apply();

  return {
    instanceId,
    idPrefix,
    id: (name) => `${instanceId}-${name}`,
    apply,
    dispose() {
      unsubscribe();
      for (const element of claimed) {
        if (element.id.startsWith(instanceId)) element.removeAttribute('id');
        if (element.getAttribute('aria-controls') === bodyId) {
          element.removeAttribute('aria-controls');
        }
      }
      claimed.clear();
      registry.delete(instanceId);
    },
  };
}

/** Returns every id that is used more than once below `root`. */
export function findDuplicateIds(
  root: ParentNode = globalThis.document,
): string[] {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const element of root.querySelectorAll('[id]')) {
    const id = element.id;
    if (seen.has(id)) duplicates.add(id);
    seen.add(id);
  }
  return [...duplicates];
}

/**
 * Returns aria-labelledby / aria-controls tokens inside `root` (including
 * `root` itself) that do not resolve to an id inside `root`.
 */
export function findUnresolvedReferences(root: Element): string[] {
  const ids = new Set<string>();
  if (root.id) ids.add(root.id);
  for (const element of root.querySelectorAll('[id]')) ids.add(element.id);
  const missing: string[] = [];
  const referrers = [
    root,
    ...root.querySelectorAll('[aria-labelledby],[aria-controls]'),
  ];
  for (const element of referrers) {
    for (const name of ['aria-labelledby', 'aria-controls']) {
      const value = element.getAttribute(name);
      if (!value) continue;
      for (const token of value.split(/\s+/)) {
        if (token && !ids.has(token)) missing.push(token);
      }
    }
  }
  return missing;
}