import { css } from 'lit';

export const checkboxGroupMessageStyles = css`
  [part='options'][dir='rtl']
    [part='option'][data-variant='switch']
    input[type='checkbox']:checked::before {
    transform: translateX(-1.1em);
  }
  [part='options'][data-orientation='horizontal'] {
    grid-auto-flow: column;
    grid-auto-columns: max-content;
    overflow-x: auto;
  }
  [part='options'][data-orientation='wrap'] {
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
  }
  :host([size='small']) {
    --war-checkbox-group-gap: 0.25rem;
    font-size: 0.875em;
  }
  :host([size='large']) {
    --war-checkbox-group-gap: 0.75rem;
    font-size: 1.125em;
  }
  [part='validation-error'],
  [part='error'] {
    font-size: var(--war-font-size-sm);
  }
  [part='validation-error'] {
    color: var(--war-color-danger, currentColor);
  }
  [part='validation-warning'] {
    color: var(--war-color-warning, currentColor);
  }
  [part='validation-success'] {
    color: var(--war-color-success, currentColor);
  }
  [part='more'] {
    justify-self: start;
  }
  [part='option']:focus-within {
    outline: var(--war-focus-ring-width, 2px) solid
      var(--war-focus-ring-color, currentColor);
    outline-offset: var(--war-focus-ring-offset, 2px);
  }
  [part='tooltip'] {
    display: none;
    position: absolute;
    z-index: 2;
    padding: 0.375rem 0.5rem;
    background: var(--war-color-surface, Canvas);
    border: 1px solid currentColor;
  }
  [part='option']:hover [part='tooltip'],
  :host([show-on-focus]) [part='option']:focus-within [part='tooltip'] {
    display: block;
  }
  [part='visually-hidden'] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
  :host([touch-targets]) [part='option'] {
    min-block-size: max(2.75rem, 44px);
    padding-block: 0.375rem;
  }
  :host([motion='reduce']) *,
  :host([motion='reduce']) *::before,
  :host([motion='reduce']) *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
  @media (forced-colors: active) {
    input[type='checkbox'] {
      forced-color-adjust: none;
      border-color: CanvasText;
      color: CanvasText;
    }
    input[type='checkbox']:checked {
      background: Highlight;
      border-color: Highlight;
    }
    input[type='checkbox']:checked::after {
      border-color: HighlightText;
    }
    [part='option']:focus-within {
      outline-color: Highlight;
    }
    [part='validation-error'] {
      color: Mark;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    input[type='checkbox']::after,
    [part='option'][data-variant='switch'] input[type='checkbox']::before {
      transition: none;
    }
  }
  [part='tags'] {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
  }
  [part='tag'] {
    border: 1px solid currentColor;
    border-radius: 999px;
    padding-inline: 0.4em;
    font-size: 0.75em;
  }
  [part='empty'],
  [part='loading'] {
    color: var(--war-color-muted, currentColor);
  }
  [part='select-all'],
  [part='summary'],
  [part='selected-chips'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
  }
  [part='error'] {
    color: var(--war-color-danger, currentColor);
  }
  :host([disabled]) {
    opacity: 0.7;
  }
  [part='fieldset'] {
    padding: var(--war-cbg-padding, 0);
    border-radius: var(--war-cbg-radius, var(--war-radius-medium, 0.5rem));
    box-shadow: var(--war-cbg-shadow, none);
    background: var(--war-cbg-surface, transparent);
    color: var(--war-cbg-color, inherit);
    font-family: var(--war-cbg-font-family, inherit);
    font-size: var(--war-cbg-font-size, inherit);
  }
  [part='legend'],
  [part='heading'] {
    font-weight: var(--war-cbg-legend-weight, 600);
  }
  [part='label'] {
    font-weight: var(--war-cbg-label-weight, 400);
    line-height: var(--war-cbg-line-height, 1.4);
    overflow-wrap: anywhere;
  }
  [part='count'] {
    font-variant-numeric: var(--war-cbg-numeric, tabular-nums);
  }
  [part='option'] input[type='checkbox'] {
    border-width: var(--war-cbg-border-width, 1px);
  }
  [part='option'] input[type='checkbox']:checked {
    border-color: var(
      --war-cbg-accent,
      var(--war-color-primary, currentColor)
    );
    background: var(--war-cbg-accent, var(--war-color-primary, currentColor));
  }
`;
