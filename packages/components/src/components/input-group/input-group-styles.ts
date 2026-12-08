import { css } from 'lit';

export const inputGroupStyles = css`
  :host {
    display: inline-block;
    container-type: normal;
    min-inline-size: var(--war-input-group-min-width, 12rem);
    max-inline-size: 100%;
    color: var(--war-input-group-color, var(--war-color-on-surface));
    font-size: calc(
      var(--war-input-group-font-size, 0.875rem) *
        var(--war-input-group-font-scale, 1)
    );
    font-family: var(--war-input-group-font-family, var(--war-font-family));
    --_h: var(--war-input-group-height, 2.25rem);
    --_pad: var(--war-input-group-padding, 0.6rem);
    --_border: var(--war-input-group-border, var(--war-color-border));
    --_surface: var(--war-input-group-surface, var(--war-color-surface));
    --_addon: var(
      --war-input-group-addon-surface,
      var(--war-color-surface-hover)
    );
    --_accent: var(--war-input-group-accent, var(--war-color-primary));
    --_radius: var(--war-input-group-radius, var(--war-radius-md, 0.4rem));
  }
  :host([block]) {
    display: block;
  }
  :host([size='sm']) {
    --_h: 1.75rem;
    --war-input-group-font-size: 0.75rem;
  }
  :host([size='lg']) {
    --_h: 2.75rem;
    --war-input-group-font-size: 1rem;
  }
  :host([density='compact']) {
    --_pad: 0.3rem;
  }
  :host([density='comfortable']) {
    --_pad: 0.9rem;
  }
  :host([shape='square']) {
    --_radius: 0;
  }
  :host([shape='pill']) {
    --_radius: 999px;
  }
  :host([theme='high-contrast']) {
    --_border: var(--war-color-on-surface);
    --war-input-group-border-width: 2px;
    --war-focus-ring-width: 4px;
  }
  :host([data-nested]) {
    flex: 1 1 auto;
    min-inline-size: 0;
  }
  :host([data-nested]) [part='group'] {
    border: 0;
    border-radius: 0;
    outline-offset: -2px;
  }
  ::slotted(war-input-group) {
    flex: 1 1 auto;
  }
  [part='label'] {
    display: block;
    margin-block-end: 0.25rem;
    font-weight: 600;
  }
  [part='field'] {
    position: relative;
  }
  :host([label-placement='inside']) [part='label'],
  :host([label-placement='floating']) [part='label'] {
    position: absolute;
    z-index: 1;
    inset-block-start: 0.1rem;
    inset-inline-start: var(--_pad);
    font-size: 0.7em;
    pointer-events: none;
  }
  :host([label-placement='floating']) [part='label'] {
    inset-block-start: 50%;
    transform: translateY(-50%);
    font-size: 1em;
    transition: all 0.15s;
  }
  :host([label-placement='floating'][data-filled]) [part='label'] {
    inset-block-start: 0;
    transform: none;
    font-size: 0.7em;
  }
  :host([label-placement='inside']) input,
  :host([label-placement='floating']) input {
    padding-block-start: 0.8em;
  }
  [part='group'] {
    display: flex;
    flex-wrap: nowrap;
    align-items: var(--war-input-group-align, stretch);
    gap: var(--war-input-group-gap, 0);
    min-block-size: var(--_h);
    border: var(--war-input-group-border-width, 1px) solid var(--_border);
    border-radius: var(--_radius);
    background: var(--_surface);
    overflow: visible;
  }
  [part='group']:focus-within {
    outline: var(--war-focus-ring-width, 2px) solid
      var(--war-input-group-focus, var(--war-color-focus-ring));
    outline-offset: 1px;
  }
  :host([focus-ring='control']) [part='group']:focus-within {
    outline: none;
  }
  :host([focus-ring='none']) [part='group']:focus-within {
    outline: none;
    border-color: var(--_accent);
  }
  :host([unjoined]) [part='group'] {
    border-color: transparent;
    background: none;
    gap: var(--war-input-group-gap, 0.5rem);
  }
  :host([unjoined]) [part='group'] > * {
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
  }
  [part='group'] > :not(slot) ~ :not(slot) {
    border-inline-start: var(
      --war-input-group-divider,
      1px solid var(--_border)
    );
  }
  :host([no-dividers]) [part='group'] > :not(slot) ~ :not(slot) {
    border-inline-start: 0;
  }
  [part='group'] > :first-child,
  [part='group'] > slot:first-child + * {
    border-start-start-radius: var(--_radius);
    border-end-start-radius: var(--_radius);
  }
  [part='group'] > :last-child,
  [part='group'] > :has(+ slot:last-child) {
    border-start-end-radius: var(--_radius);
    border-end-end-radius: var(--_radius);
  }
  input,
  select,
  button {
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;
    min-block-size: var(--_h);
    padding-inline: var(--_pad);
  }
  select option,
  [part='menu'],
  [part='suggestions'] {
    background: var(--_surface);
    color: var(--war-input-group-color, var(--war-color-on-surface));
  }
  [part~='input'] {
    flex: 1 1 0;
    min-inline-size: var(--war-input-group-min-input, 3rem);
    inline-size: 100%;
  }
  input[type='color'] {
    padding: 0.2rem;
  }
  input[type='range'] {
    accent-color: var(--_accent);
  }
  :disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
  [part~='addon'],
  [part~='button'] {
    display: inline-flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: var(--war-input-group-addon-align, center);
    gap: 0.25rem;
    inline-size: var(--war-input-group-addon-width, auto);
    max-inline-size: 16rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  [part~='addon'] {
    padding-inline: var(--_pad);
    background: var(--_addon);
  }
  :host([addon-variant='plain']) [part~='addon'] {
    background: transparent;
  }
  :host([addon-variant='accent']) [part~='addon'] {
    background: var(--_accent);
    color: var(--war-color-on-primary);
  }
  button {
    cursor: pointer;
  }
  button[aria-pressed='true'],
  button[aria-checked='true'] {
    background: var(--_accent);
    color: var(--war-color-on-primary);
  }
  [part~='primary'] {
    background: var(--_accent);
    color: var(--war-color-on-primary);
  }
  :host([touch-targets]) :is(button, input, select) {
    min-block-size: 2.75rem;
    min-inline-size: 2.75rem;
  }
  :host([orientation='vertical']) [part='group'],
  :host([data-narrow]) [part='group'] {
    flex-direction: column;
    --_radius: var(--war-input-group-radius, 0.4rem);
  }
  :host([orientation='vertical']) [part='group'] > :not(slot) ~ :not(slot),
  :host([data-narrow]) [part='group'] > :not(slot) ~ :not(slot) {
    border-inline-start: 0;
    border-block-start: var(
      --war-input-group-divider,
      1px solid var(--_border)
    );
  }
  :host([orientation='vertical']) [part~='input'],
  :host([data-narrow]) [part~='input'] {
    flex-basis: auto;
  }
  :host([overflow='wrap']) [part='group'] {
    flex-wrap: wrap;
  }
  :host([overflow='wrap']) [part~='input'] {
    flex-basis: var(--war-input-group-min-input, 8rem);
  }
  :host([overflow='hide']) [part='group'] {
    overflow: hidden;
  }
  :host([data-status='error']) {
    --_border: var(--war-color-danger);
  }
  :host([data-status='warning']) {
    --_border: var(--war-color-warning);
  }
  :host([data-status='success']) {
    --_border: var(--war-color-success);
  }
  [part='message'],
  [part='extra'] {
    margin-block-start: 0.25rem;
  }
  :host([data-status='error']) [part='message'] {
    color: var(--war-color-danger);
  }
  [part='popup'] {
    position: relative;
  }
  [part='menu'],
  [part='suggestions'] {
    position: absolute;
    z-index: 10;
    inset-inline-end: 0;
    min-inline-size: 10rem;
    margin: 0.2rem 0 0;
    padding: 0.25rem;
    list-style: none;
    border: 1px solid var(--_border);
    border-radius: 0.4rem;
  }
  [part='suggestions'] {
    inset-inline: 0;
  }
  li button,
  [role='option'] {
    display: block;
    inline-size: 100%;
    text-align: start;
    padding: 0.3rem 0.5rem;
    cursor: pointer;
  }
  [role='option'][aria-selected='true'] {
    background: var(--_addon);
  }
  [part='chips'] {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    margin-block-start: 0.25rem;
  }
  [part='chip'] {
    border: 1px solid var(--_border);
    border-radius: 999px;
    min-block-size: 1.5rem;
  }
  meter {
    inline-size: 100%;
  }
  [part='tooltip'] {
    display: none;
  }
  :host(:hover) [part='tooltip'],
  :host(:focus-within) [part='tooltip'] {
    display: block;
  }
  [part='sr'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  :host([motion='reduce']) * {
    transition: none !important;
    animation: none !important;
  }
  :host([writing-mode='vertical-rl']) [part='label'] {
    writing-mode: vertical-rl;
  }
  @media (prefers-reduced-motion: reduce) {
    :host(:not([motion='full'])) * {
      transition: none !important;
      animation: none !important;
    }
  }
  @media (forced-colors: active) {
    [part='group'] {
      border-color: ButtonText;
    }
    [part='group']:focus-within {
      outline-color: Highlight;
    }
    button[aria-pressed='true'],
    button[aria-checked='true'] {
      forced-color-adjust: none;
      background: Highlight;
      color: HighlightText;
    }
  }
`;
