import { registerDataViewFeatures } from './features.js';

type Key = string | number;
type Item = Record<string, unknown>;

export interface WarDataViewA11y {
  /** Accessible name of the view. */
  label?: string;
  /** id(s) of element(s) naming the view; wins over label. */
  labelledBy?: string;
  describedBy?: string;
  /** Field that names each item. */
  itemLabelField?: string;
  /** Computes an item name; wins over itemLabelField. */
  itemLabel?: (item: Item, position: number) => string | undefined;
  /** Replaces default control names: { 'Sort by': 'Sortieren nach' }. */
  messages?: Record<string, string>;
  /** Warn in development about missing names. Default true. */
  warnings?: boolean;
  /** 'roving' (default) or 'activedescendant'. */
  focusMode?: 'roving' | 'activedescendant';
  /** 'built-in' (default), 'off' or a callback replacing the live region. */
  announcer?:
    | 'built-in'
    | 'off'
    | ((message: string, politeness: 'polite' | 'assertive') => void);
  /** Selection announcements: 'bulk-only' (default), 'all' or 'off'. */
  selectionAnnounceVerbosity?: 'bulk-only' | 'all' | 'off';
  /** Announce sort changes. Default true. */
  announceSort?: boolean;
  /** Announce result counts after filter, search and paging. Default true. */
  announceResults?: boolean;
  /** Quiet period before a result count is announced. Default 300. */
  announceDebounce?: number;
  /** BCP 47 locale for plural rules. Default the page language. */
  locale?: string;
  /** Ms a load must last before 'Loading results' is announced. Default 500. */
  announceLoadingDelay?: number;
  /** Wrap from the last item to the first. Default false. */
  keyboardWrap?: boolean | 'row';
  /** 'viewport' jumps a screenful; 'page' switches pages. Default viewport. */
  pageKeyBehavior?: 'viewport' | 'page';
  /** Type-ahead search. Default true. */
  typeAhead?: boolean;
  /** Buffer reset in ms. Default 500. */
  typeAheadTimeout?: number;
  /** Field matched against the buffer. Default the item name or title. */
  typeAheadField?: string;
  /** 'startsWith' (default) or 'contains'. */
  typeAheadMode?: 'startsWith' | 'contains';
  /** Ignore case and diacritics. Default true. */
  typeAheadFold?: boolean;
  /** Custom matcher; wins over the field. */
  typeAheadMatcher?: (buffer: string, item: Record<string, unknown>) => boolean;
  /** Arrow/Home/End/Page/type-ahead navigation. Default true. */
  navigation?: boolean;
  /** Marks items that navigation skips. */
  isItemDisabled?: (item: Record<string, unknown>) => boolean;
  /** Where focus goes when the active item is removed. Default nearest. */
  focusRestoreStrategy?: 'next' | 'previous' | 'nearest' | 'first' | 'none';
  /** Keys that enter action mode in interactive cards. Default Enter and F2. */
  actionModeKeys?: 'enter+f2' | 'f2';
  /** What Enter does on an interactive card. Default enter-action-mode. */
  defaultItemAction?: 'enter-action-mode' | 'open-link' | 'none';
  /** Size reported to assistive tech: a number, or 'unknown' for -1. */
  totalCount?: number | 'unknown';
  /** Motion policy: follow the OS, always reduce or never reduce. Default system. */
  reducedMotion?: 'system' | 'always' | 'never';
  /** Minimum interactive target size in px (at least 24). */
  minTargetSize?: number;
  /** '?' opens the shortcut help. Default true; false satisfies WCAG 2.1.4. */
  shortcutHelp?: boolean;
  /** Remap (string) or disable (false) a binding; arrows and tab cannot be disabled. */
  keyBindings?: Record<string, string | false>;
  /** Loads a pack for an unregistered tag. */
  localeLoader?: (tag: string) => Promise<{ messages: Record<string, string> }>;
  /** Tag used when no pack matches. Default en-US. */
  fallbackLocale?: string;
  /** What a missing translation renders. Default fallback. */
  missingMessageStrategy?: 'fallback' | 'key' | 'empty-with-warning';
  /** Plural category set used by plural blocks. Default cardinal. */
  pluralRulesType?: 'cardinal' | 'ordinal';
  /** Wrap message placeholder values in bidi isolates. Default true. */
  bidiIsolation?: boolean;
  /** Strip bidi control characters from item text. Default false. */
  stripBidiControls?: boolean;
  /** Pseudo-localization for finding hard-coded text. Default off. */
  pseudoLocale?: 'off' | 'accented' | 'expanded' | 'rtl';
  /** Extra length in percent for expanded and rtl pseudo modes. Default 30. */
  pseudoExpansion?: number;
  /** Render message keys instead of text, for translation debugging. */
  showMessageKeys?: boolean;
  /** px hidden by a sticky bar above the items; focus scrolls clear of it. */
  stickyOffsetTop?: number;
  /** Extra px of scroll margin around a focused item. */
  scrollPadding?: number;
  /** Key of the item that starts as the tab stop. */
  activeItemId?: Key;
}

interface NameHost extends HTMLElement {
  a11y?: WarDataViewA11y;
  getItemByKey?(key: Key): unknown;
  visibleKeys(): Key[];
  readonly shadowRoot: ShadowRoot | null;
}

const warned = new WeakSet<object>();
const originals = new WeakMap<Element, string>();

const text = (value: unknown): string =>
  typeof value === 'string' || typeof value === 'number' ? String(value) : '';

export const DEFAULT_VIEW_NAME = 'Data view';

/** Applies the name precedence and the localized messages. */
export function syncNames(host: NameHost): void {
  const options = host.a11y;
  const root = host.shadowRoot;
  if (!options || !root) return;
  const keys = computeContainer(root, options, host);
  for (const row of root.querySelectorAll<HTMLElement>('[data-war-row]')) {
    const raw = row.getAttribute('data-key');
    const at = keys.findIndex((key) => String(key) === raw);
    if (at < 0) continue;
    const item = host.getItemByKey?.(keys[at]!) as Item | undefined;
    if (!item) continue;
    const name =
      options.itemLabel?.(item, at + 1) ??
      (options.itemLabelField ? text(item[options.itemLabelField]) : '');
    if (options.itemLabel || options.itemLabelField)
      row.setAttribute('aria-label', name || `Item ${at + 1}`);
  }
}

const nameOf = (el: HTMLElement): string =>
  (
    el.getAttribute('aria-label') ??
    el.getAttribute('title') ??
    el.textContent ??
    ''
  ).trim();

/** Computes container for syncNames. */
function computeContainer(root: ShadowRoot, options: WarDataViewA11y, host: NameHost) {
  const container = root.querySelector<HTMLElement>('[data-war-container]');
  if (container) {
    const messages = options.messages ?? {};
    if (options.labelledBy) {
      container.setAttribute('aria-labelledby', options.labelledBy);
      container.removeAttribute('aria-label');
    } else {
      container.removeAttribute('aria-labelledby');
      container.setAttribute(
        'aria-label',
        options.label ?? messages[DEFAULT_VIEW_NAME] ?? DEFAULT_VIEW_NAME
      );
    }
    if (options.describedBy)
      container.setAttribute('aria-describedby', options.describedBy);
    if (!options.label && !options.labelledBy && options.warnings !== false) {
      if (!warned.has(host)) {
        warned.add(host);
        console.warn(
          'WarDataView: the view has no explicit accessible name. Set a11y.label or a11y.labelledBy.'
        );
      }
    }
  }
  const messages = options.messages;
  if (messages)
    for (const el of root.querySelectorAll<HTMLElement>('[aria-label]')) {
      if (el === container) continue;
      const original = originals.get(el) ?? el.getAttribute('aria-label')!;
      originals.set(el, original);
      const next = messages[original];
      if (next !== undefined) el.setAttribute('aria-label', next);
      else el.setAttribute('aria-label', original);
    }
  const keys = host.visibleKeys();
  return keys;
}

/** Lists accessibility naming problems of the rendered controls. */
export function auditNames(host: NameHost): string[] {
  const root = host.shadowRoot;
  const issues: string[] = [];
  if (!root) return issues;
  const container = root.querySelector<HTMLElement>('[data-war-container]');
  if (
    container &&
    !container.getAttribute('aria-label') &&
    !container.getAttribute('aria-labelledby')
  )
    issues.push('container has no accessible name');
  for (const el of root.querySelectorAll<HTMLElement>(
    'button, [role="button"], input, select, textarea, [role="menuitem"]',
  )) {
    if (el.getAttribute('aria-labelledby')) continue;
    const name = nameOf(el);
    const label = el.id && root.querySelector(`label[for="${el.id}"]`);
    if (!name && !label)
      issues.push(`${el.tagName.toLowerCase()} has no accessible name`);
    const visible = (el.textContent ?? '').trim();
    const aria = el.getAttribute('aria-label');
    if (aria && visible && !aria.toLowerCase().includes(visible.toLowerCase()))
      issues.push(`label in name: "${aria}" does not contain "${visible}"`);
  }
  return issues;
}

registerDataViewFeatures({ syncNames: syncNames, auditNames: auditNames });
