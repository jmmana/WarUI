import { css, type CSSResult } from 'lit';

/** Styles of the declarative actions. */
export const actionStyles: CSSResult = css`
  .action-group {
    display: flex;
    flex: 1 1 auto;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-card-gap, var(--_d-gap, var(--war-space-sm)));
    justify-content: var(--_ja-actions, flex-end);
    min-width: 0;
  }
  .slotted {
    display: contents;
  }
  [part~='action'] {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--war-space-xs);
    box-sizing: border-box;
    min-height: var(--war-card-action-min-size, 2.25rem);
    padding: var(--war-space-xs) var(--war-space-md);
    font: inherit;
    line-height: 1.2;
    color: var(--war-color-on-surface);
    background: transparent;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    cursor: pointer;
    text-decoration: none;
  }
  [part~='action-icon-only'] {
    min-width: var(--war-card-action-min-size, 2.75rem);
    min-height: var(--war-card-action-min-size, 2.75rem);
    padding: var(--war-space-xs);
  }
  [part~='action-primary'] {
    color: var(--war-color-on-primary);
    background: var(--war-color-primary);
    border-color: var(--war-color-primary);
    font-weight: var(--war-font-weight-semibold, 600);
  }
  [part~='action-secondary'] {
    background: transparent;
  }
  [part~='action-link'] {
    color: var(--war-color-primary);
    background: transparent;
    border-color: transparent;
    text-decoration: underline;
    font-weight: normal;
  }
  [part~='action-toggle'][aria-pressed='true'],
  [part~='action'][role='switch'][aria-checked='true'] {
    background: color-mix(in oklab, var(--war-color-primary) 18%, transparent);
    border-color: var(--war-color-primary);
  }
  [part~='action'][data-destructive] {
    border-color: var(--war-color-danger);
    color: var(--war-color-danger);
  }
  [part~='action-primary'][data-destructive] {
    background: var(--war-color-danger);
    color: var(--war-color-on-danger);
  }
  [part~='action']:focus-visible,
  [part~='action-menu-item']:focus-visible {
    outline: var(--war-card-focus-ring-width, 2px) solid
      var(--war-card-focus-ring-color, var(--war-color-primary));
    outline-offset: 2px;
  }
  [part~='action']:disabled,
  [part~='action'][aria-disabled='true'] {
    opacity: 0.5;
    cursor: not-allowed;
    text-decoration-style: dotted;
  }
  [part~='action'][data-loading] {
    cursor: progress;
  }
  .action-group[data-busy] {
    cursor: progress;
  }
  .action-group[data-busy] [part~='action'] {
    opacity: 0.6;
  }
  .action-group[data-full] [part~='action'] {
    flex: 1 1 100%;
  }
  .action-group[data-full] > .tip,
  .action-group[data-full] > .split {
    flex: 1 1 100%;
  }
  .split {
    display: inline-flex;
  }
  .split > [part~='action']:first-child {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }
  .split > [part~='action-split-toggle'] {
    min-width: 2.25rem;
    padding-inline: var(--war-space-xs);
    border-start-start-radius: 0;
    border-end-start-radius: 0;
    border-inline-start-width: 0;
  }
  .tip {
    position: relative;
    display: inline-flex;
  }
  [part~='tooltip'] {
    position: absolute;
    inset-block-end: 100%;
    inset-inline-start: 50%;
    z-index: 4;
    display: none;
    margin-block-end: var(--war-space-xs);
    padding: var(--war-space-xs) var(--war-space-sm);
    font-size: var(--war-font-size-sm);
    white-space: nowrap;
    color: var(--war-color-surface);
    background: var(--war-color-on-surface);
    border-radius: var(--war-radius-sm);
    transform: translateX(-50%);
    pointer-events: none;
  }
  :host(:dir(rtl)) [part~='tooltip'] {
    transform: translateX(50%);
  }
  .tip:hover [part~='tooltip'],
  .tip:focus-within [part~='tooltip'] {
    display: block;
  }
  [part~='action-spinner'] {
    width: 1em;
    height: 1em;
    border: 2px solid currentcolor;
    border-inline-end-color: transparent;
    border-radius: 50%;
    animation: war-card-spin 0.8s linear infinite;
  }
  @media (prefers-reduced-motion: reduce) {
    :host(:not([respect-reduced-motion='false'])) [part~='action-spinner'] {
      animation: none;
      border-style: dotted;
    }
  }
  .track {
    position: relative;
    inline-size: 2rem;
    block-size: 1.1rem;
    background: var(--war-color-border);
    border-radius: 999px;
  }
  .track::after {
    content: '';
    position: absolute;
    inset-block: 0.1rem;
    inset-inline-start: 0.1rem;
    inline-size: 0.9rem;
    background: var(--war-color-surface);
    border-radius: 50%;
    transition: inset-inline-start var(--war-card-duration, 0.15s)
      var(--war-card-easing, ease);
  }
  [role='switch'][aria-checked='true'] .track {
    background: var(--war-color-primary);
  }
  [role='switch'][aria-checked='true'] .track::after {
    inset-inline-start: 1rem;
  }
  [part~='action-shortcut'] {
    font: inherit;
    font-size: var(--war-font-size-sm);
    opacity: 0.75;
  }
  .confirm,
  .result {
    flex: 1 1 100%;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-sm);
    justify-content: var(--_ja-actions, flex-end);
  }
  .result[data-status='success'] {
    color: var(--war-color-success);
  }
  .result[data-status='error'] {
    color: var(--war-color-danger);
  }
  [part~='action-menu'] {
    position: absolute;
    z-index: 10;
    display: flex;
    flex-direction: column;
    min-width: 10rem;
    padding: var(--war-space-xs);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    box-shadow: 0 4px 12px
      color-mix(in oklab, var(--war-color-on-surface) 22%, transparent);
  }
  [part~='action-menu-item'] {
    font: inherit;
    color: inherit;
    text-align: start;
    background: transparent;
    border: 0;
    padding: var(--war-space-xs) var(--war-space-sm);
    border-radius: var(--war-radius-sm);
    cursor: pointer;
  }
  [part~='action-menu-item']:hover,
  [part~='action-menu-item']:focus-visible {
    background: color-mix(
      in oklab,
      var(--war-color-on-surface) 10%,
      transparent
    );
  }
  [part~='action-menu-item'][role='menuitemcheckbox'][aria-checked='true']::before {
    content: '\\2713 ';
  }
  [part~='action-menu-item']:disabled,
  [part~='action-menu-item'][aria-disabled='true'] {
    opacity: 0.5;
    cursor: default;
  }
`;
