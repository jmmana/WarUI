import { css } from 'lit';

export const inputGroupPartStyles = css`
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
