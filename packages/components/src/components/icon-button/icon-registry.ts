import { BUILTIN_ICONS } from './icon-builtins.js';

/** SVG markup source. Results are sanitised by the button; they may be async (lazy loading). */
export interface WarSvgIconSet {
  type?: 'svg';
  resolve(name: string): string | undefined | Promise<string | undefined>;
}

/** Icon font adapter: returns the CSS class(es) that draw the glyph, or `undefined` when it does not exist. */
export interface WarFontIconSet {
  type: 'font';
  className(name: string): string | undefined;
  /**
   * Developer-supplied CSS that draws the glyphs (for example an `@font-face`-based
   * class rule). Document styles do not reach into the shadow root, so the button
   * adopts this sheet. Never build it from user input.
   */
  css?: string;
}

/** SVG sprite adapter: `href` is the URL of the sprite file (an inline sprite in the page is not reachable from a shadow root). */
export interface WarSpriteIconSet {
  type: 'sprite';
  href: string;
  /** Returns `false` for symbols that are not in the sprite. Defaults to "exists". */
  has?(name: string): boolean;
}

export type WarIconSet = WarSvgIconSet | WarFontIconSet | WarSpriteIconSet;

/** What a set produced for one name. */
export type WarResolvedIcon =
  | { kind: 'svg'; markup: string }
  | { kind: 'font'; className: string; css?: string; owner: object }
  | { kind: 'sprite'; href: string; id: string };

export interface WarIconLookup {
  icon: WarResolvedIcon | undefined;
  /** True when an async set rejected or timed out (as opposed to not having the icon). */
  failed?: boolean;
  /** True when `filled` was requested but only the outlined icon exists. */
  pairMissing: boolean;
}

/** Name of the default set; it holds the built-in icons and anything added with `registerWarIcons`. */
export const DEFAULT_ICON_SET = 'default';

const NAME = /^[\w-]{1,64}$/;
const MAX_CACHE = 200;
const defaults = new Map<string, string>(Object.entries(BUILTIN_ICONS));
const sets = new Map<string, WarIconSet>();
interface CacheEntry {
  icon: WarResolvedIcon | undefined;
  failed: boolean;
  expires: number;
}
const cache = new Map<string, CacheEntry>();
/** Marks an async lookup that rejected or timed out. */
const FAILED = Symbol('failed');
type Looked = WarResolvedIcon | undefined | typeof FAILED;
/** How long async lookups may take before they settle as failed. */
export const ICON_RESOLVE_TIMEOUT_MS = 10_000;
/** How long a missing or failed async icon is remembered. */
export const ICON_NEGATIVE_TTL_MS = 30_000;
let globalGeneration = 0;
const generations = new Map<string, number>();
const stampOf = (setName: string): string =>
  `${globalGeneration}.${generations.get(setName) ?? 0}`;
const bump = (setName: string): void => {
  generations.set(setName, (generations.get(setName) ?? 0) + 1);
};
const pending = new Map<string, Promise<Looked>>();

/** Valid set and icon names are 1-64 word characters or hyphens. */
export function isIconName(value: unknown): value is string {
  return typeof value === 'string' && NAME.test(value);
}

/** Registers (or replaces) a named icon set and clears its cached icons. */
export function registerWarIconSet(name: string, set: WarIconSet): void {
  if (!isIconName(name) || name === DEFAULT_ICON_SET) {
    throw new TypeError(`Invalid icon set name: ${String(name)}`);
  }
  sets.set(name, set);
  clearWarIconCache(name);
}

/** Removes a registered set. */
export function unregisterWarIconSet(name: string): void {
  sets.delete(name);
  clearWarIconCache(name);
}

/** Adds named SVG icons to the default set. Invalid names are ignored. */
export function registerWarIcons(
  icons: Readonly<Record<string, string>>,
): void {
  for (const [name, markup] of Object.entries(icons)) {
    if (isIconName(name) && typeof markup === 'string')
      defaults.set(name, markup);
  }
  clearWarIconCache(DEFAULT_ICON_SET);
}

/** Drops cached async icons: all of them, or those of one set. */
export function clearWarIconCache(setName?: string): void {
  if (setName) bump(setName);
  else globalGeneration++;
  for (const map of [cache, pending] as const) {
    for (const key of [...map.keys()]) {
      if (!setName || key.startsWith(`${setName}\0`)) map.delete(key);
    }
  }
}

/** Resolves an icon from the default, font, sprite or async set. */
function getIconLookup(setName: string, name: string): Looked | Promise<Looked> {
  if (setName === DEFAULT_ICON_SET) {
    const markup = defaults.get(name);
    return markup === undefined ? undefined : { kind: 'svg', markup };
  }
  const set = sets.get(setName);
  if (!set) return undefined;
  if (set.type === 'font') {
    const className = set.className(name);
    return className && /^[\w\s-]+$/.test(className)
      ? {
          kind: 'font',
          className,
          owner: set,
          ...(set.css ? { css: set.css } : {}),
        }
      : undefined;
  }
  if (set.type === 'sprite') {
    return set.has && !set.has(name)
      ? undefined
      : { kind: 'sprite', href: set.href, id: name };
  }
  return getAsyncIconLookup(setName, name, set);
}

/** Resolves an icon from an async SVG set, using the cache, the pending map and a timeout. */
function getAsyncIconLookup(
  setName: string,
  name: string,
  set: WarSvgIconSet,
): Looked | Promise<Looked> {
  const key = `${setName}\0${name}`;
  const hit = cache.get(key);
  if (hit && Date.now() < hit.expires) {
    return hit.failed ? FAILED : hit.icon;
  }
  if (hit) cache.delete(key);
  let promise = pending.get(key);
  if (!promise) {
    const stamp = stampOf(setName);
    const created: Promise<Looked> = new Promise<Looked>((resolve) => {
      let done = false;
      const settle = (value: Looked): void => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        if (pending.get(key) === created) pending.delete(key);
        // A set replaced or cleared meanwhile must not leak old markup into the cache.
        if (stamp === stampOf(setName)) remember(key, value);
        resolve(value);
      };
      const timer = setTimeout(() => settle(FAILED), ICON_RESOLVE_TIMEOUT_MS);
      void Promise.resolve()
        .then(() => set.resolve(name))
        .then(
          (markup) =>
            settle(
              typeof markup === 'string' ? { kind: 'svg', markup } : undefined,
            ),
          () => settle(FAILED),
        );
    });
    promise = created;
    pending.set(key, created);
  }
  return promise;
}

function remember(key: string, value: Looked): void {
  if (cache.size >= MAX_CACHE)
    cache.delete(cache.keys().next().value as string);
  const icon = value === FAILED ? undefined : value;
  cache.set(key, {
    icon,
    failed: value === FAILED,
    expires: icon ? Infinity : Date.now() + ICON_NEGATIVE_TTL_MS,
  });
}

/**
 * Resolves `name` in `setName`. With `filled`, `<name>-filled` is tried first
 * and the outlined icon is used (with `pairMissing`) when no pair exists.
 * Returns synchronously for the default, font and sprite sets and a promise for
 * async SVG sets. Never throws; failures resolve to `icon: undefined`.
 */
export function resolveWarIcon(
  setName: string,
  name: string,
  filled: boolean,
): WarIconLookup | Promise<WarIconLookup> {
  if (!isIconName(setName) || !isIconName(name))
    return { icon: undefined, pairMissing: false };
  const safe = (
    fn: () => Looked | Promise<Looked>,
  ): Looked | Promise<Looked> => {
    try {
      const result = fn();
      return result instanceof Promise
        ? result.catch((): Looked => FAILED)
        : result;
    } catch {
      return FAILED;
    }
  };
  const plain = (pairMissing: boolean) =>
    then(
      safe(() => getIconLookup(setName, name)),
      (found): WarIconLookup =>
        found === FAILED
          ? { icon: undefined, pairMissing, failed: true }
          : { icon: found, pairMissing },
    );
  if (!filled) return plain(false);
  return then(
    safe(() => getIconLookup(setName, `${name}-filled`)),
    (pair) =>
      pair && pair !== FAILED
        ? { icon: pair, pairMissing: false }
        : plain(true),
  );
}

function then<T, R>(
  value: T | Promise<T>,
  next: (value: T) => R | Promise<R>,
): R | Promise<R> {
  return value instanceof Promise ? value.then(next) : next(value);
}
