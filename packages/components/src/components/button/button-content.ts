import { getButtonNumberFormat } from './button-intl.js';
import { css, html, nothing, type TemplateResult } from 'lit';

export interface WarButtonShortcut {
  keys: string[];
  aria: string;
}

const MAC_KEYS: Readonly<Record<string, string>> = {
  mod: '⌘',
  meta: '⌘',
  ctrl: '⌃',
  control: '⌃',
  alt: '⌥',
  shift: '⇧',
};

/** Parses `Mod+S` into visible keys and an `aria-keyshortcuts` value. */
export function parseButtonShortcut(
  shortcut: string,
  mac: boolean,
): WarButtonShortcut {
  const parts = shortcut
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean);
  const keys: string[] = [];
  const aria: string[] = [];
  for (const part of parts) {
    const lower = part.toLowerCase();
    if (lower === 'mod') {
      keys.push(mac ? '⌘' : 'Ctrl');
      aria.push(mac ? 'Meta' : 'Control');
      continue;
    }
    keys.push((mac && MAC_KEYS[lower]) || part);
    aria.push(lower === 'ctrl' ? 'Control' : part);
  }
  return { keys, aria: aria.join('+') };
}

export function buttonInitials(name: string): string {
  const words = name.trim().split(/\s+/u).filter(Boolean);
  const picked =
    words.length > 1 ? [words[0]!, words[words.length - 1]!] : words;
  return picked
    .map((word) => Array.from(word)[0] ?? '')
    .join('')
    .toUpperCase();
}

export interface WarButtonBadgeText {
  visible: string;
  exact: string;
}

export function formatButtonBadge(
  count: number,
  max: number | undefined,
  compact: boolean,
  locale: string | undefined,
  numberingSystem?: string,
): WarButtonBadgeText {
  const format = (value: number, options?: Intl.NumberFormatOptions) =>
    getButtonNumberFormat(locale, {
      ...options,
      ...(numberingSystem ? { numberingSystem } : {}),
    }).format(value);
  const exact = format(count);
  if (max !== undefined && Number.isFinite(max) && count > max)
    return { visible: `${format(max)}+`, exact };
  return {
    visible: compact ? format(count, { notation: 'compact' }) : exact,
    exact,
  };
}

const regions = new WeakMap<Document, Map<string, HTMLElement>>();

/** One shared live region per document and politeness. */
export function buttonLiveRegion(
  doc: Document,
  politeness: 'polite' | 'assertive',
): HTMLElement {
  let byDoc = regions.get(doc);
  if (!byDoc) regions.set(doc, (byDoc = new Map<string, HTMLElement>()));
  let region = byDoc.get(politeness);
  if (!region?.isConnected) {
    region = doc.createElement('div');
    region.dataset.warButtonLive = politeness;
    region.setAttribute('aria-live', politeness);
    region.setAttribute('role', politeness === 'polite' ? 'status' : 'alert');
    region.style.cssText =
      'position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
    doc.body.append(region);
    byDoc.set(politeness, region);
  }
  return region;
}

export function renderButtonSvgSprite(href: string): TemplateResult {
  return html`<svg part="icon" aria-hidden="true" focusable="false">
    <use href=${href}></use>
  </svg>`;
}

export function renderButtonAvatar(
  src: string | undefined,
  name: string,
  failed: boolean,
  onError: () => void,
): TemplateResult {
  const initials = buttonInitials(name);
  return html`<span part="avatar" aria-hidden="true"
    >${
      src && !failed
        ? html`<img src=${src} alt="" draggable="false" @error=${onError} />`
        : initials ||
          html`<svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
            <path
              d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 8a8 8 0 0 1 16 0Z"
            />
          </svg>`
    }</span
  >`;
}

export function renderButtonKbd(
  shortcut: WarButtonShortcut | undefined,
): TemplateResult | typeof nothing {
  return shortcut
    ? html`<span part="shortcut" aria-hidden="true"
        >${shortcut.keys.map((key) => html`<kbd>${key}</kbd>`)}</span
      >`
    : nothing;
}

export const buttonContentStyles = css`
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  [part='icon'],
  [part='avatar'],
  [part='image'],
  [part='badge'],
  [part='dot'],
  [part='caret'],
  [part='shortcut'] {
    flex: none;
    pointer-events: none;
  }
  [part='icon'],
  [part='avatar'],
  [part='image'] {
    inline-size: var(--war-button-icon-size, 1em);
    block-size: var(--war-button-icon-size, 1em);
  }
  [part='avatar'] {
    display: inline-grid;
    place-items: center;
    overflow: hidden;
    border-radius: 50%;
    border: 1px solid currentcolor;
    font-size: 0.625em;
  }
  [part='avatar'] img,
  [part='avatar'] svg,
  [part='image'] {
    max-inline-size: 100%;
    max-block-size: 100%;
    object-fit: contain;
  }
  [part='text'] {
    display: inline-flex;
    flex-direction: column;
    align-items: flex-start;
    min-inline-size: 0;
  }
  [part='description'] {
    font-size: var(--war-font-size-xs);
    opacity: 0.85;
  }
  :host([description-placement='below']) [part='base'] {
    block-size: auto;
  }
  kbd {
    font: inherit;
    font-size: var(--war-font-size-xs);
    padding-inline: 0.25em;
    margin-inline-start: 0.125em;
    border: 1px solid currentcolor;
    border-radius: var(--war-radius-sm);
  }
  [part='badge'] {
    min-inline-size: 1.5em;
    padding-inline: 0.375em;
    font-size: var(--war-font-size-xs);
    line-height: 1.5;
    border: 1px solid currentcolor;
    border-radius: 999px;
    font-variant-numeric: tabular-nums;
  }
  [part='badge'][data-placement='corner'],
  [part='dot'][data-placement='corner'] {
    position: absolute;
    inset-block-start: -0.5em;
    inset-inline-end: -0.5em;
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    z-index: 1;
  }
  [part='dot'] {
    inline-size: var(--war-button-dot-size, 0.5rem);
    block-size: var(--war-button-dot-size, 0.5rem);
    border-radius: 50%;
    background: var(--war-color-primary);
  }
  [part='dot'][data-status='success'] {
    background: var(--war-color-success);
  }
  [part='dot'][data-status='warning'] {
    background: var(--war-color-warning);
  }
  [part='dot'][data-status='danger'] {
    background: var(--war-color-danger);
  }
  [part='caret'] {
    inline-size: 0.75em;
    block-size: 0.75em;
    transition: transform 150ms;
  }
  [part='base'][aria-expanded='true'] [part='caret'] {
    transform: rotate(180deg);
  }
  [part='base'][data-dir='rtl'] [data-icon-mirror] {
    transform: scaleX(-1);
  }
  @media (prefers-reduced-motion: reduce) {
    [part='caret'] {
      transition: none;
    }
  }
  @media (forced-colors: active) {
    [part='badge'],
    [part='avatar'],
    kbd {
      border-color: CanvasText;
    }
    [part='dot'] {
      outline: 2px solid CanvasText;
    }
  }
  :host([theme='high-contrast']) [part='badge'] {
    background: Canvas;
    color: CanvasText;
    border-color: CanvasText;
  }
`;
