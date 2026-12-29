/** The look of the frame: fullscreen, sticky bar, grip, status and touch bars. */
import { css } from 'lit';

export const frameStyles = css`
  .viewbar {
    flex-wrap: wrap;
  }
  .viewbar [aria-pressed='true'] {
    background: var(--_accent);
    color: var(--_on-accent);
  }
  .base[data-fullscreen] {
    position: fixed;
    inset: 0;
    z-index: 2147483000;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 0;
    inline-size: 100vw;
    block-size: 100dvh;
    max-inline-size: none;
    max-block-size: none;
  }
  .base[data-sticky] {
    overflow: clip;
  }
  .base[data-sticky] .toolbar-anchor {
    position: sticky;
    inset-block-start: calc(
      var(--_sticky-offset) + env(safe-area-inset-top, 0px)
    );
    z-index: 2;
    background: var(--_surface);
  }
  .base[data-fullscreen] .toolbar-anchor {
    inset-block-start: 0;
  }
  .toolbar-anchor[data-stuck] {
    box-shadow: 0 0.25rem 0.5rem -0.25rem var(--_border);
  }
  .grip {
    block-size: 0.75rem;
    flex: none;
    cursor: ns-resize;
    touch-action: none;
    border-block-start: 1px solid var(--_border);
    background: linear-gradient(var(--_muted), var(--_muted)) center / 2rem 2px
      no-repeat;
  }
  .divider {
    touch-action: none;
  }
  .grip:focus-visible,
  .mobilebar button:focus-visible {
    outline: 2px solid var(--_accent);
    outline-offset: -2px;
  }
  .base[data-measure] .source,
  .base[data-measure] .hl {
    padding-inline: max(var(--_pad), calc((100% - var(--_measure)) / 2));
  }
  .base[data-measure] :is(.preview, .rich) {
    max-inline-size: var(--_measure);
    margin-inline: auto;
  }
  .base[data-measure] :is(.preview, .rich) table {
    display: block;
    max-inline-size: 100%;
    overflow-x: auto;
  }
  .base[data-outline] {
    position: relative;
  }
  .base[data-outline] .outline {
    position: absolute;
    inline-size: 14rem;
    max-inline-size: 85%;
    max-block-size: none;
    box-sizing: border-box;
    z-index: 1;
    background: var(--_surface);
    border-block-end: 0;
  }
  .base[data-outline='start'] .outline {
    inset-inline-start: 0;
    border-inline-end: 1px solid var(--_border);
  }
  .base[data-outline='end'] .outline {
    inset-inline-end: 0;
    border-inline-start: 1px solid var(--_border);
  }
  .statusbar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: center;
    padding: 0.25rem var(--_pad);
    border-block-start: 1px solid var(--_border);
    color: var(--_muted);
    font-size: 0.8125rem;
  }
  .statusbar-dialect {
    margin-inline-start: auto;
  }
  .mobilebar {
    display: flex;
    flex: none;
    overflow-x: auto;
    border-block-start: 1px solid var(--_border);
    background: var(--_surface);
    padding-block-end: env(safe-area-inset-bottom, 0px);
  }
  .mobilebar button {
    flex: 1 0 auto;
    min-inline-size: 44px;
    min-block-size: 44px;
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
  }
  .mobilebar[data-docked] {
    position: fixed;
    inset-inline: 0;
    z-index: 2147483000;
    padding-block-end: 0;
  }
`;
