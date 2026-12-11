import { css } from 'lit';

export const extraPickerStyles = css`
  .scroll-list {
    height: var(--war-dp-scroll-height, 400px);
    overflow-y: auto;
    overscroll-behavior: contain;
  }
  .scroll-spacer[data-spacer='top'] {
    height: var(--war-dp-scroll-top, 0);
  }
  .scroll-spacer[data-spacer='bottom'] {
    height: var(--war-dp-scroll-bottom, 0);
  }
  .scroll-title {
    padding: var(--war-spacing-xs, 0.25rem) var(--war-spacing-sm, 0.5rem);
    font-weight: 600;
    background: var(--war-color-surface);
  }
  .scroll-list[data-sticky] .scroll-title {
    position: sticky;
    top: 0;
    z-index: 1;
  }

  .clock {
    display: grid;
    gap: var(--war-spacing-sm, 0.5rem);
    justify-items: center;
  }
  .clock-tabs {
    display: flex;
    gap: var(--war-spacing-xs, 0.25rem);
  }
  .clock-tab[aria-pressed='true'] {
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  .dial {
    width: 14rem;
    height: 14rem;
    touch-action: none;
    cursor: pointer;
  }
  .dial-face {
    fill: var(--war-color-surface-variant, var(--war-color-surface));
  }
  .dial-hand {
    stroke: var(--war-color-primary);
    stroke-width: 1;
  }
  .dial-knob {
    fill: var(--war-color-primary);
  }
  .dial-mark {
    font-size: 5px;
    fill: var(--war-color-on-surface);
    pointer-events: none;
  }
  .dial-mark[data-selected] {
    fill: var(--war-color-on-primary);
  }
  .dial-mark[data-disabled] {
    opacity: 0.35;
  }

  .column button:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .months {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-spacing-md, 1rem);
  }
  .months[data-orientation='horizontal'] {
    flex-wrap: nowrap;
    overflow-x: auto;
  }
  .months[data-orientation='vertical'] {
    flex-direction: column;
  }
  .month-title {
    text-align: center;
    font-weight: 600;
  }
  .month-title[data-nav] {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--war-dp-header-gap, var(--war-space-xs));
  }
  .month-title[data-nav] > span {
    flex: 1;
    text-align: center;
  }
  .month-title [data-spacer] {
    inline-size: 1.5em;
  }
  .ends {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-spacing-sm, 0.5rem);
  }
  .ends [aria-pressed='true'] {
    outline: 2px solid currentColor;
  }
  [part='popup'][data-modal],
  [part='popup'][data-backdrop] {
    box-shadow: 0 0 0 100vmax
      color-mix(in srgb, var(--war-color-on-surface) 40%, transparent);
  }
  [part='arrow'] {
    position: absolute;
    inline-size: var(--_arrow-size, 8px);
    block-size: var(--_arrow-size, 8px);
    background: inherit;
    border: inherit;
    rotate: 45deg;
  }
  [part='popup'][data-placement^='bottom'] > [part='arrow'] {
    inset-block-start: calc(var(--_arrow-size, 8px) / -2);
  }
  [part='popup'][data-placement^='top'] > [part='arrow'] {
    inset-block-end: calc(var(--_arrow-size, 8px) / -2);
  }
  @media (prefers-reduced-motion: no-preference) {
    [part='popup'][data-animation] {
      animation: dtp-fade 150ms ease-out;
    }
    [part='popup'][data-animation='scale'] {
      animation-name: dtp-scale;
    }
    [part='popup'][data-animation='slide'] {
      animation-name: dtp-slide;
    }
  }
  @keyframes dtp-fade {
    from {
      opacity: 0;
    }
  }
  @keyframes dtp-scale {
    from {
      opacity: 0;
      transform: scale(0.95);
    }
  }
  @keyframes dtp-slide {
    from {
      opacity: 0;
      translate: 0 -8px;
    }
  }
`;
