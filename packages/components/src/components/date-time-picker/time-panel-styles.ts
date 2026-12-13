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
`;
