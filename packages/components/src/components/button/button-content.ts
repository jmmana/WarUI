
import { css } from 'lit';

export { parseButtonShortcut } from '../../functions/misc/parse-button-shortcut.js';
export { getButtonInitials } from '../../functions/misc/get-button-initials.js';
export { formatButtonBadge } from '../../functions/misc/format-button-badge.js';
export { getButtonLiveRegion } from '../../functions/misc/get-button-live-region.js';
export { renderButtonSvgSprite } from '../../functions/misc/render-button-svg-sprite.js';
export { renderButtonAvatar } from '../../functions/misc/render-button-avatar.js';
export { renderButtonKbd } from '../../functions/misc/render-button-kbd.js';

export interface WarButtonShortcut {
  keys: string[];
  aria: string;
}

export const MAC_KEYS: Readonly<Record<string, string>> = {
  mod: '⌘',
  meta: '⌘',
  ctrl: '⌃',
  control: '⌃',
  alt: '⌥',
  shift: '⇧',
};

export interface WarButtonBadgeText {
  visible: string;
  exact: string;
}

export const regions = new WeakMap<Document, Map<string, HTMLElement>>();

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

// Names published in 2.0.0.
export { getButtonInitials as buttonInitials } from '../../functions/misc/get-button-initials.js';
export { getButtonLiveRegion as buttonLiveRegion } from '../../functions/misc/get-button-live-region.js';
