import { registerDataViewFeatures } from './features.js';
import type { WarDataViewTheme } from './themetokens.js';

type Props = Record<string, unknown>;

interface HeadlessHost extends HTMLElement {
  theme?: WarDataViewTheme;
  keyField: string;
  selectedKeys?: (string | number)[];
  shownColumns(): { field: string; header?: string }[];
  readonly shadowRoot: ShadowRoot | null;
}

/** The minimum layout properties kept in unstyled mode. */
export const STRUCTURAL_PROPERTIES = new Set([
  'display',
  'position',
  'inset',
  'inset-block',
  'inset-inline',
  'top',
  'bottom',
  'left',
  'right',
  'z-index',
  'overflow',
  'overflow-x',
  'overflow-y',
  'grid-template-columns',
  'grid-template-rows',
  'grid-column',
  'grid-row',
  'flex',
  'flex-direction',
  'flex-wrap',
  'align-items',
  'justify-content',
  'block-size',
  'inline-size',
  'max-block-size',
  'min-block-size',
  'width',
  'height',
  'contain',
  'scroll-snap-type',
  'scroll-snap-align',
  'scroll-padding-block',
  'columns',
  'column-gap',
  'row-gap',
  'gap',
  'clip-path',
  'white-space',
  'visibility',
]);

const originals = new WeakMap<HTMLElement, CSSStyleSheet[]>();
const warned = new WeakSet<HTMLElement>();
const VISUAL_SHEETS =
  'style[data-war-theme-sheet],style[data-war-hc],style[data-war-states],style[data-war-skeleton]';

/** Keeps only structural declarations of a sheet. */
export function structuralText(sheet: CSSStyleSheet): string {
  const out: string[] = [];
  for (const rule of sheet.cssRules) {
    if (!(rule instanceof CSSStyleRule)) continue;
    const kept: string[] = [];
    for (let i = 0; i < rule.style.length; i++) {
      const property = rule.style.item(i);
      if (STRUCTURAL_PROPERTIES.has(property))
        kept.push(`${property}:${rule.style.getPropertyValue(property)}`);
    }
    if (kept.length) out.push(`${rule.selectorText}{${kept.join(';')}}`);
  }
  return out.join('');
}

export function syncUnstyled(host: HeadlessHost): void {
  const root = host.shadowRoot;
  if (!root) return;
  const on = !!host.theme?.unstyled;
  host.toggleAttribute('data-war-unstyled', on);
  const adopted = root as ShadowRoot & { adoptedStyleSheets?: CSSStyleSheet[] };
  if (on) {
    if (host.theme?.mode && !warned.has(host)) {
      warned.add(host);
      console.warn('WarDataView: theme.mode is ignored in unstyled mode.');
    }
    for (const sheet of root.querySelectorAll(VISUAL_SHEETS)) sheet.remove();
    if (!originals.has(host) && adopted.adoptedStyleSheets) {
      originals.set(host, [...adopted.adoptedStyleSheets]);
      adopted.adoptedStyleSheets = adopted.adoptedStyleSheets.map((sheet) => {
        const next = new CSSStyleSheet();
        next.replaceSync(structuralText(sheet));
        return next;
      });
    }
  } else if (originals.has(host) && adopted.adoptedStyleSheets) {
    adopted.adoptedStyleSheets = originals.get(host) ?? [];
    originals.delete(host);
  }
}

/** Merges two prop bags: handlers compose (internal first), classes concatenate. */
export function mergeProps(internal: Props, user: Props = {}): Props {
  const merged: Props = { ...internal };
  for (const [name, value] of Object.entries(user)) {
    const base = internal[name];
    if (typeof value === 'function' && typeof base === 'function')
      merged[name] = (...args: unknown[]) => {
        (base as (...a: unknown[]) => void)(...args);
        (value as (...a: unknown[]) => void)(...args);
      };
    else if (name === 'class' && typeof base === 'string')
      merged[name] = `${base} ${String(value)}`.trim();
    else merged[name] = value;
  }
  return merged;
}

export function getRowProps(
  host: HeadlessHost,
  key: string | number,
  user?: Props,
): Props {
  return mergeProps(
    {
      role: 'row',
      'data-war-row': '',
      'data-key': String(key),
      'aria-selected': String(host.selectedKeys?.includes(key) ?? false),
      tabindex: '0',
    },
    user,
  );
}

export function getCellProps(
  host: HeadlessHost,
  column: string,
  user?: Props,
): Props {
  const index = host
    .shownColumns()
    .findIndex((entry) => entry.field === column);
  return mergeProps(
    { role: 'gridcell', 'aria-colindex': String(index + 1) },
    user,
  );
}

export function getHeaderProps(
  host: HeadlessHost,
  column: string,
  user?: Props,
): Props {
  const index = host
    .shownColumns()
    .findIndex((entry) => entry.field === column);
  return mergeProps(
    { role: 'columnheader', 'aria-colindex': String(index + 1) },
    user,
  );
}

registerDataViewFeatures({
  syncUnstyled,
  getRowProps,
  getCellProps,
  getHeaderProps,
});
