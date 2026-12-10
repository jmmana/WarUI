import { css } from 'lit';

export const comboBoxStyles = css`
  [part='base'] {
    flex-wrap: wrap;
  }
  [part='input'] {
    flex: 1 1 6rem;
  }
  [part='toggle'] {
    min-block-size: var(--war-control-block-size);
    min-inline-size: var(--war-control-block-size);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  [part='toggle']:disabled {
    background: var(--war-color-disabled);
    color: var(--war-color-on-disabled);
    cursor: default;
  }
  [part='listbox'] {
    inset-block-start: 100%;
    inset-inline: 0;
  }
  [part='label'] {
    flex: 0 0 100%;
    font-weight: var(--war-font-weight-semibold);
  }
  [part='required'] {
    color: var(--war-color-danger);
  }
  [part='chips'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs);
    max-inline-size: 100%;
    margin: 0;
    padding: 0;
  }
  :host([chip-layout='single-line']) [part='chips'] {
    flex-wrap: nowrap;
    overflow: hidden;
  }
  [part~='chip'] {
    display: inline-flex;
    align-items: center;
    gap: var(--war-space-xs);
    min-inline-size: 0;
    padding-inline: var(--war-space-xs);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
  }
  [part~='chip'][data-color='primary'] {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  [part~='chip'][data-color='success'] {
    border-color: var(--war-color-success);
    border-inline-start-width: 0.35rem;
  }
  [part~='chip'][data-color='warning'] {
    border-color: var(--war-color-warning);
    border-inline-start-width: 0.35rem;
  }
  [part~='chip'][data-color='danger'] {
    border-color: var(--war-color-danger);
    border-inline-start-width: 0.35rem;
  }
  [part~='chip'][data-unresolved] {
    border-style: dashed;
    font-style: italic;
  }
  [part='chip-label'] {
    overflow: hidden;
    max-inline-size: var(--war-combo-box-chip-max-width, 10rem);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  [part='chip-remove'],
  [part='more'] {
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  [part='more'] {
    flex: none;
    text-decoration: underline;
  }
  [part='overflow'] {
    display: flex;
    flex: 0 0 100%;
    flex-wrap: wrap;
    gap: var(--war-space-xs);
    padding: var(--war-space-xs);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
  }
  [part='checkbox'] {
    display: inline-block;
    inline-size: 1.25em;
    margin-inline-end: var(--war-space-xs);
  }
  [part~='option-action'] {
    font-style: italic;
  }
  [part='helper'],
  [part='error'] {
    display: block;
    font-size: var(--war-font-size-sm);
  }
  [part='error'] {
    color: var(--war-color-danger);
  }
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
  :host([size='sm']) {
    font-size: var(--war-font-size-sm);
    --war-control-block-size: 1.75rem;
  }
  :host([size='lg']) {
    font-size: 1.15em;
    --war-control-block-size: 3rem;
  }
  :host([variant='filled']) [part='input'] {
    border-color: transparent;
    background: var(--war-color-disabled);
    color: var(--war-color-on-surface);
  }
  :host([variant='underlined']) [part='input'] {
    border-width: 0 0 var(--war-border-width);
    border-radius: 0;
    background: transparent;
  }
  :host([variant='borderless']) [part='input'] {
    border-color: transparent;
    background: transparent;
  }
  :host([density='compact']) [part~='option'] {
    padding-block: 0;
  }
  :host([density='compact']) [part='chips'] {
    gap: 2px;
  }
  :host([density='comfortable']) [part~='option'] {
    padding-block: var(--war-space-sm);
  }
  :host([density='comfortable']) [part~='chip'] {
    padding-block: var(--war-space-xs);
  }
  :host([status='success']) [part='input'] {
    border-color: var(--war-color-success);
  }
  :host([status='warning']) [part='input'] {
    border-color: var(--war-color-warning);
  }
  :host([status='danger']) [part='input'] {
    border-color: var(--war-color-danger);
  }
  [part='status-message'] {
    display: block;
    font-size: var(--war-font-size-sm);
  }
  :host([floating-label]) [part='label'] {
    transform: translateY(2em);
    padding-inline: var(--war-control-padding-inline);
    font-weight: inherit;
    transition: transform var(--war-motion-duration, 160ms) ease;
    z-index: 1;
  }
  :host([floating-label]:focus-within) [part='label'],
  :host([floating-label][data-has-value]) [part='label'],
  :host([floating-label][data-has-text]) [part='label'] {
    transform: none;
    padding-inline: 0;
    font-size: var(--war-font-size-sm);
  }
  :host([unstyled]) [part] {
    border: revert;
    border-radius: 0;
    background: revert;
    box-shadow: none;
    font: inherit;
  }
  :host([unstyled]) [part='listbox'] {
    background: var(--war-color-surface);
  }
  :host([test-mode]) *,
  :host([test-mode]) *::before,
  :host([test-mode]) *::after {
    animation: none !important;
    transition: none !important;
    caret-color: transparent !important;
  }
  [part='sheet-handle'] {
    inline-size: 2.5rem;
    block-size: 0.25rem;
    margin: 0.5rem auto;
    border-radius: 999px;
    background: var(--war-color-border);
    cursor: grab;
    touch-action: none;
  }
  [part='sheet-backdrop'] {
    position: fixed;
    inset: 0;
    background: color-mix(in srgb, var(--war-color-text) 40%, transparent);
  }
  [part='tree-toggle'] {
    display: inline-block;
    inline-size: 1.25em;
    cursor: pointer;
  }
  [role='row'][part~='option'] {
    display: flex;
    gap: 0.75rem;
  }
  [part~='cell'] {
    flex: 1;
    padding-inline: 0.25rem;
  }
  [part~='cell-active'] {
    outline: 2px solid var(--war-color-focus-ring);
    outline-offset: -2px;
  }
  [part='sticky-header'] {
    background: var(--war-color-surface);
    font-weight: 600;
    padding-inline: 0.5rem;
  }
  @media (prefers-reduced-motion: reduce) {
    :host([floating-label]) [part='label'] {
      transition: none;
    }
  }
  @media (pointer: coarse) {
    [part~='option'],
    [part='chip-remove'],
    [part='clear'] {
      min-block-size: 44px;
      min-inline-size: 44px;
    }
  }
  @media (forced-colors: active) {
    [part~='option-active'] {
      background: Highlight;
      color: HighlightText;
    }
    [part~='chip'] {
      border-color: CanvasText;
    }
  }
`;
