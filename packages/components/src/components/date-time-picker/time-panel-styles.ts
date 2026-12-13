import { css } from 'lit';

export const timePanelStyles = css`
  .clock {
    display: grid;
    gap: var(--war-space-xs);
    justify-items: center;
  }
  .clock-header {
    display: flex;
    gap: var(--war-space-xs);
    align-items: center;
  }
  .clock-header button,
  .stepper button {
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    padding: var(--war-space-xs);
    cursor: pointer;
  }
  .clock-header button[aria-pressed='true'],
  .stepper-period[aria-pressed='true'] {
    font-weight: 600;
  }
  .dial {
    inline-size: 12rem;
    block-size: 12rem;
    touch-action: none;
    user-select: none;
  }
  .dial .face {
    fill: color-mix(in srgb, currentcolor 8%, transparent);
  }
  .dial .hand {
    stroke: currentcolor;
    stroke-width: 1;
  }
  .dial .mark {
    cursor: pointer;
    font-size: 5px;
  }
  .dial .mark circle {
    fill: transparent;
  }
  .dial .mark[data-selected] circle {
    fill: color-mix(in srgb, currentcolor 25%, transparent);
  }
  .dial .mark[aria-disabled='true'] {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .dial text {
    fill: currentcolor;
  }
  .stepper {
    align-items: center;
  }
  .stepper-unit {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
  .stepper-unit input {
    inline-size: 3ch;
    text-align: center;
    font: inherit;
  }
  .stepper button[aria-disabled='true'] {
    opacity: 0.4;
    cursor: not-allowed;
  }
  [data-range='in'] {
    background: color-mix(in srgb, currentcolor 14%, transparent);
  }
  [data-range='start'],
  [data-range='end'] {
    font-weight: 700;
    outline: 2px solid currentcolor;
    outline-offset: -2px;
  }
  [data-range='start']::before {
    content: '▶ ';
  }
  [data-range='end']::after {
    content: ' ◀';
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  :host {
    --war-dtp-target: 1.5rem;
  }
  :host([density='touch']) {
    --war-dtp-target: 2.75rem;
  }
  @media (pointer: coarse) {
    :host([density='auto']) {
      --war-dtp-target: 2.75rem;
    }
  }
  [part='time'] button,
  [part='time'] [role='option'],
  [part='stepper-input'],
  [part='segment'] {
    min-block-size: var(--war-dtp-target);
    min-inline-size: var(--war-dtp-target);
    box-sizing: border-box;
  }
  [part='time'],
  .clock,
  .stepper {
    flex-wrap: wrap;
    overflow-wrap: anywhere;
    max-inline-size: 100%;
  }
  [part='segment']:focus-visible,
  [part='time'] button:focus-visible,
  [part='time'] [role='option']:focus-visible,
  [part='dial-proxy']:focus-visible,
  [part='stepper-input']:focus-visible {
    outline: var(--war-dtp-focus-width, 2px) solid
      var(--war-dtp-focus-color, Highlight);
    outline-offset: var(--war-dtp-focus-offset, 2px);
  }
  [part='segment']:focus:not(:focus-visible) {
    outline: none;
  }
  [part='time-list'],
  .column {
    scroll-padding-block: var(--war-dtp-scroll-padding, 0);
  }
  :host([state-indicators]) [role='option'][aria-selected='true']::before {
    content: '\\2713\\00a0';
  }
  [role='option'][data-current]::after {
    content: '\\00a0\\25c6';
  }
  .mark .hit {
    fill: transparent;
    pointer-events: all;
  }
  [part='dial-proxy'] {
    position: absolute;
    inset: 0;
    opacity: 0;
  }
  .dial-wrap {
    position: relative;
  }
  :host([data-layout='sheet']) [part='popup'],
  :host([data-layout='sheet']) [part='sheet'] {
    position: fixed;
    inset-inline: 0;
    inset-block-end: 0;
    inline-size: 100%;
    max-inline-size: 100vw;
    max-block-size: 90vh;
    overflow: auto;
    box-sizing: border-box;
  }
  :host([high-contrast-theme]) {
    background: Canvas;
    color: CanvasText;
  }
  :host([high-contrast-theme]) [role='option'],
  :host([high-contrast-theme]) [part='segment'],
  :host([high-contrast-theme]) button {
    border: 2px solid CanvasText;
    color: CanvasText;
    background: Canvas;
  }
  :host([high-contrast-theme]) [aria-selected='true'],
  :host([high-contrast-theme]) [aria-pressed='true'] {
    background: CanvasText;
    color: Canvas;
  }
  :host([column-order='mirror']) .stepper {
    flex-direction: row-reverse;
  }
  @media (forced-colors: active) {
    [aria-selected='true'],
    [aria-pressed='true'],
    .mark[data-selected] circle {
      background: Highlight;
      color: HighlightText;
      fill: Highlight;
    }
    .mark[data-selected] text {
      fill: HighlightText;
    }
    [aria-disabled='true'],
    [disabled] {
      color: GrayText;
    }
    :host([forced-colors-adjust='none']) {
      forced-color-adjust: none;
    }
    .hand,
    .face {
      stroke: currentcolor;
      fill: none;
    }
    .mark text {
      fill: currentcolor;
    }
  }
`;
