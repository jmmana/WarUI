import { css } from 'lit';

export const rangeSliderToolsStyles = css`
  .bubble {
    position: absolute;
    inset-block-end: calc(100% + 0.35rem);
    inset-inline-start: 50%;
    transform: translateX(-50%);
    white-space: nowrap;
    padding: 0.1rem 0.4rem;
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    background: var(--_surface);
    color: var(--_text);
    pointer-events: none;
    visibility: hidden;
  }
  :host(:dir(rtl)) .bubble {
    transform: translateX(50%);
  }
  .thumb:hover .bubble,
  .thumb:focus .bubble,
  .thumb[data-dragging] .bubble,
  .base[data-tooltip='always'] .bubble {
    visibility: visible;
  }
  .base[data-tooltip='never'] .bubble,
  .thumb[data-dismissed] .bubble {
    visibility: hidden;
  }
  .base[data-focus-only] .thumb:hover:not(:focus) .bubble {
    visibility: hidden;
  }
  .ticks {
    position: relative;
    block-size: 1.6em;
    margin-inline: calc(var(--_thumb) / 2);
    font-size: 0.75em;
  }
  .tick {
    inline-size: 1px;
    block-size: 0.35rem;
    inset-block-end: auto;
    background: var(--_border);
  }
  .tick span {
    position: absolute;
    inset-block-start: 0.4rem;
    transform: translateX(-50%);
    white-space: nowrap;
    writing-mode: var(--war-range-slider-writing-mode, horizontal-tb);
  }
  :host(:dir(rtl)) .tick span {
    transform: translateX(50%);
  }
  .base[data-tier='compact'] .tick span,
  .base[data-tier='compact'] .ends {
    display: none;
  }
  .histogram {
    display: flex;
    align-items: flex-end;
    gap: 1px;
    block-size: 3rem;
    margin-inline: calc(var(--_thumb) / 2);
  }
  .histogram span {
    flex: 1;
    block-size: var(--h);
    background: var(--_border);
  }
  .histogram span[data-in] {
    background: var(--_primary);
  }
  .ends {
    display: flex;
    justify-content: space-between;
    font-size: 0.8em;
  }
  .tools {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    align-items: center;
  }
  button,
  input {
    font: inherit;
    color: var(--_text);
    background: var(--_surface);
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    padding: 0.15rem 0.5rem;
    min-block-size: 1.75rem;
  }
  button[aria-pressed='true'] {
    border-color: var(--_primary);
    border-width: 2px;
  }
  input {
    inline-size: 9ch;
    flex: 1;
    min-inline-size: 7ch;
  }
  .chip {
    border-radius: 999px;
  }
  .error {
    color: var(--war-color-danger, var(--_theme-danger));
  }
  .warning {
    color: var(--war-color-warning, var(--_theme-warning));
  }
  .sr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  .panel {
    border: 1px solid var(--_border);
    border-radius: var(--_radius);
    padding: 0.75rem;
    display: grid;
    gap: 0.5rem;
  }
  .static {
    display: none;
  }
  .base[data-print] .interactive {
    display: none;
  }
  .base[data-print] .static {
    display: block;
  }
`;
