import { css } from 'lit';

export const anchorStyles = css`
  :host {
    --_accent: var(--war-anchor-accent, var(--war-color-primary));
    --_item: var(--war-anchor-item-height, 2rem);
    display: block;
    font-size: calc(
      var(--war-anchor-font-size, var(--war-font-size-sm)) *
        var(--war-anchor-font-scale, 1)
    );
    font-family: var(--war-anchor-font-family, var(--war-font-family));
    line-height: var(--war-anchor-line-height, 1.4);
    color: var(--war-anchor-color, var(--war-color-on-surface));
  }
  :host([size='sm']) {
    --_item: var(--war-anchor-item-height, 1.5rem);
    font-size: var(--war-font-size-xs);
  }
  :host([size='lg']) {
    --_item: var(--war-anchor-item-height, 2.5rem);
    font-size: var(--war-font-size-md);
  }
  :host([density='compact']) {
    --_item: var(--war-anchor-item-height, 1.5rem);
  }
  :host([density='spacious']) {
    --_item: var(--war-anchor-item-height, 2.75rem);
  }
  :host([touch-targets]) {
    --_item: var(--war-anchor-item-height, 2.75rem);
  }
  :host([affix]) {
    position: sticky;
    inset-block-start: var(--war-anchor-offset-top, 0);
    align-self: start;
  }
  [part='nav'] {
    position: relative;
  }
  [part='heading'] {
    margin: 0 0 var(--war-space-2xs);
    font-weight: var(--war-font-weight-semibold, 600);
  }
  [part='list'] {
    list-style: none;
    margin: 0;
    padding: 0;
    max-block-size: var(--war-anchor-max-height, none);
    overflow: auto;
    border-inline-start: 2px solid
      var(--war-anchor-rail-color, var(--war-color-border));
  }
  :host([indicator='none']) [part='list'],
  :host([variant='plain']) [part='list'],
  :host([variant='pills']) [part='list'] {
    border-inline-start-color: transparent;
  }
  li {
    display: flex;
    align-items: center;
    gap: var(--war-space-2xs);
    min-block-size: var(--_item);
    padding-inline-start: calc(
      var(--war-anchor-indent, 0.75rem) * var(--_level, 1)
    );
    position: relative;
  }
  [part~='link'] {
    display: inline-flex;
    align-items: center;
    gap: var(--war-space-xs);
    flex: 1;
    min-block-size: var(--_item);
    color: inherit;
    text-decoration: none;
    border-radius: var(--war-anchor-radius, var(--war-radius-sm));
    padding-inline: var(--war-space-xs);
  }
  [part~='link']:hover {
    background: var(--war-color-surface-subtle);
  }
  [part~='link']:focus-visible {
    outline: var(--war-focus-width, 2px) solid var(--war-color-focus-ring);
  }
  [part~='link'][aria-current] {
    color: var(--_accent);
    font-weight: var(--war-font-weight-semibold, 600);
  }
  [part~='link'][aria-disabled='true'] {
    color: var(--war-color-on-disabled);
    cursor: not-allowed;
  }
  :host(:not([indicator='none']):not([orientation='horizontal']))
    [part~='link'][aria-current]::before {
    content: '';
    position: absolute;
    inset-block: 4px;
    inset-inline-start: -2px;
    inline-size: 2px;
    background: var(--_accent);
  }
  :host([indicator='dot']) [part~='link'][aria-current]::before {
    inset-block: calc(50% - 4px) auto;
    inset-inline-start: -5px;
    inline-size: 8px;
    block-size: 8px;
    border-radius: 50%;
  }
  [part~='link'][data-read]::after {
    content: '✓';
    color: var(--war-color-success);
  }
  [part='badge'] {
    padding-inline: 0.4em;
    border-radius: var(--war-radius-full);
    background: var(--war-color-primary-container);
    color: var(--war-color-on-primary-container);
    font-size: 0.8em;
  }
  [part='description'],
  [part='meta'] {
    font-size: 0.85em;
    color: var(--war-color-on-surface-muted, inherit);
  }
  [part='tooltip'] {
    display: none;
    position: absolute;
    z-index: 1;
    inset-block-start: 100%;
    inset-inline-start: var(--war-space-md);
    padding: var(--war-space-2xs) var(--war-space-xs);
    border-radius: var(--war-radius-sm);
    background: var(--war-color-on-surface);
    color: var(--war-color-surface);
  }
  li:hover > [part='tooltip'],
  li:focus-within > [part='tooltip'] {
    display: block;
  }
  button {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    cursor: pointer;
    min-inline-size: 1.5rem;
    min-block-size: 1.5rem;
  }
  [part='progress'] {
    block-size: var(--war-anchor-progress-height, 3px);
    margin-block-end: var(--war-space-2xs);
    background: var(--war-color-surface-subtle);
  }
  [part='progress'] span,
  [part='section-progress'] {
    display: block;
    block-size: 100%;
    background: var(--_accent);
  }
  [part='section-progress'] {
    position: absolute;
    inset-block-end: 0;
    inset-inline-start: var(--war-space-md);
    block-size: 2px;
  }
  :host([variant='pills']) [part~='link'][aria-current] {
    background: var(--war-color-primary-container);
    color: var(--war-color-on-primary-container);
  }
  :host([variant='underline']) [part~='link'][aria-current] {
    text-decoration: underline;
    text-underline-offset: 0.3em;
  }
  :host([orientation='horizontal']) [part='list'] {
    display: flex;
    border: 0;
    border-block-end: 2px solid
      var(--war-anchor-rail-color, var(--war-color-border));
  }
  :host([orientation='horizontal']) li {
    padding: 0;
    white-space: nowrap;
  }
  :host([orientation='horizontal']) [part~='link'][aria-current] {
    box-shadow: 0 2px 0 var(--_accent);
  }
  [part='live'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  [part='text-alternative'] {
    font-size: 0.85em;
  }
  :host([writing-mode='vertical-rl']) [part='nav'] {
    writing-mode: vertical-rl;
  }
  :host([theme='high-contrast']) {
    color: CanvasText;
    background: Canvas;
  }
  :host([theme='high-contrast']) [part~='link'][aria-current] {
    color: HighlightText;
    background: Highlight;
  }
  @media (forced-colors: active) {
    [part~='link'][aria-current] {
      color: HighlightText;
      background: Highlight;
    }
    [part='progress'] span,
    [part='section-progress'] {
      background: Highlight;
    }
  }
  @media print {
    :host([print-mode='hide']) {
      display: none;
    }
    :host([affix]) {
      position: static;
    }
    [part='list'] {
      max-block-size: none;
    }
    button,
    [part='progress'] {
      display: none;
    }
  }
`;
