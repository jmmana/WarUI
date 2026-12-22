import { css } from 'lit';

/** Combo box focus, listbox and option layout styles. */
export const comboListboxStyles = css`
  :host([data-invalid]) [part='input'] {
    border-color: var(--war-color-danger);
  }
  [part='input']:focus-visible,
  [part~='chip']:focus-visible {
    outline: var(--war-focus-width) solid var(--war-color-focus-ring);
    outline-offset: 2px;
  }
  [part~='option-active'] {
    box-shadow: inset 0.25rem 0 0 var(--war-color-focus-ring);
  }
  [part='listbox'] {
    overscroll-behavior: contain;
    color: var(--war-color-on-surface);
  }
  :host([animated]) [part='listbox'] {
    transition:
      opacity var(--war-motion-duration, 160ms) ease,
      transform var(--war-motion-duration, 160ms) ease,
      display var(--war-motion-duration, 160ms) allow-discrete;
  }
  :host([animated]) [part='listbox'][hidden] {
    opacity: 0;
    transform: translateY(-0.35rem);
  }
  @starting-style {
    :host([animated]) [part='listbox'] {
      opacity: 0;
      transform: translateY(-0.35rem);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    :host([animated]) [part='listbox'] {
      transition: none;
    }
  }
  [part='list-header'],
  [part='list-footer'],
  [part='columns'] {
    padding: var(--war-space-xs) var(--war-control-padding-inline);
    background: var(--war-color-surface);
  }
  [part='columns'],
  [part='row'] {
    display: flex;
    gap: var(--war-space-sm);
  }
  [part='columns'] {
    font-weight: var(--war-font-weight-semibold);
    border-block-end: var(--war-border-width) solid var(--war-color-border);
  }
  [part='icon'],
  [part='avatar'] {
    display: inline-block;
    margin-inline-end: var(--war-space-xs);
  }
  [part='avatar'] {
    min-inline-size: 2em;
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: 50%;
    line-height: 2em;
    text-align: center;
  }
  [part='badge'] {
    float: inline-end;
    padding-inline: var(--war-space-xs);
    border: var(--war-border-width) solid currentColor;
    border-radius: var(--war-radius-md);
    font-size: var(--war-font-size-sm);
  }
  [part~='option-separated'] {
    border-block-start: var(--war-border-width) solid var(--war-color-border);
  }
  [part~='option-readonly'] {
    cursor: default;
    opacity: 0.75;
  }
  :host([sticky-groups]) [part='group-label'] {
    position: sticky;
    inset-block-start: 0;
    background: var(--war-color-surface);
    z-index: 1;
  }
  [part='group-toggle'],
  [part='group-select'] {
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  [part='option'][hidden] {
    display: none;
  }
`;
