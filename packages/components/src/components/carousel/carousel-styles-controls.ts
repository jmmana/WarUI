import { css } from 'lit';

/** Styles (controls) for WarCarousel. */
export const CAROUSEL_CONTROLS_STYLES = css`
  .arrow[data-dir='next'] svg {
    transform: scaleX(-1);
  }
  [dir='rtl'] .arrow[data-dir='prev'] svg {
    transform: scaleX(-1);
  }
  [dir='rtl'] .arrow[data-dir='next'] svg {
    transform: none;
  }
  .stage[data-vertical] .arrow[data-dir='prev'] svg,
  [dir='rtl'] .stage[data-vertical] .arrow[data-dir='prev'] svg {
    transform: rotate(90deg);
  }
  .stage[data-vertical] .arrow[data-dir='next'] svg,
  [dir='rtl'] .stage[data-vertical] .arrow[data-dir='next'] svg {
    transform: rotate(-90deg);
  }
  .root[data-arrows='overlay'] .stage .arrow {
    position: absolute;
    inset-block-start: 50%;
    translate: 0 -50%;
    z-index: 2;
  }
  .root[data-arrows='overlay'] .stage .arrow[data-dir='prev'] {
    inset-inline-start: 0.5rem;
  }
  .root[data-arrows='overlay'] .stage .arrow[data-dir='next'] {
    inset-inline-end: 0.5rem;
  }
  .root[data-arrows='overlay'] .stage[data-vertical] .arrow {
    inset-block-start: auto;
    inset-inline-start: 50%;
    translate: -50% 0;
  }
  .root[data-arrows='overlay'] .stage[data-vertical] .arrow[data-dir='prev'] {
    inset-block-start: 0.5rem;
  }
  .root[data-arrows='overlay'] .stage[data-vertical] .arrow[data-dir='next'] {
    inset-block-end: 0.5rem;
  }
  .root[data-variant='scrim'] .arrow {
    color: var(--war-carousel-caption-text, var(--_surface));
    background: var(
      --war-carousel-scrim,
      color-mix(in srgb, var(--_text) 70%, transparent)
    );
    border-color: transparent;
  }
  .root[data-variant='square'] .arrow {
    border-radius: var(--_radius);
  }
  .root[data-variant='plain'] .arrow {
    background: transparent;
    border-color: transparent;
  }
  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
  }
  .pill-group {
    display: inline-flex;
    gap: 0.25rem;
    padding: 0.25rem;
    border-radius: 999px;
    background: var(--_surface);
    border: 1px solid var(--_border);
  }
  .pages {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 0.25rem;
  }
  .pages button.dot {
    inline-size: max(var(--_dot), var(--_target));
    block-size: max(var(--_dot), var(--_target));
    padding: 0;
    display: inline-grid;
    place-items: center;
    background: transparent;
    border-color: transparent;
  }
  .pages button.dot::before {
    content: '';
    display: block;
    inline-size: var(--_dot);
    block-size: var(--_dot);
    border-radius: 50%;
    background: var(--war-carousel-dot-color, var(--_border));
    transition:
      inline-size 0.2s,
      background 0.2s;
  }
  .pages button.dot[aria-current='true']::before,
  .pages button.dot[aria-selected='true']::before {
    background: var(--war-carousel-dot-active, var(--_accent));
  }
  .pages[data-style='pill'] button.dot[aria-current='true']::before {
    inline-size: calc(var(--_dot) * 2.5);
    border-radius: 999px;
  }
  .pages[data-style='lines'] button.dot::before,
  .pages[data-style='bars'] button.dot::before {
    border-radius: 1px;
    inline-size: calc(var(--_dot) * 2);
    block-size: 0.2rem;
  }
  .pages[data-dynamic] button.dot[data-far='1']::before {
    transform: scale(0.7);
  }
  .pages[data-dynamic] button.dot[data-far='2']::before {
    transform: scale(0.45);
  }
  .pages button.num {
    min-inline-size: var(--_target);
  }
  .pages button[aria-current='true'].num,
  .pages button[aria-selected='true'].tab {
    background: var(--_accent);
    color: var(--war-color-on-primary, var(--_surface));
  }
  .pages button.tab {
    padding-inline: 0.75rem;
    border-radius: 999px;
  }
  .fraction {
    font-variant-numeric: tabular-nums;
  }
  .meter {
    inline-size: min(12rem, 60%);
    block-size: 0.25rem;
    border-radius: 999px;
    background: var(--_border);
    overflow: hidden;
  }
  .meter > span {
    display: block;
    block-size: 100%;
    inline-size: 100%;
    background: var(--_accent);
    transform-origin: left;
    transform: scaleX(var(--_progress, 0));
  }
  [dir='rtl'] .meter > span {
    transform-origin: right;
  }
  .story {
    display: flex;
    gap: 0.25rem;
    inline-size: min(20rem, 80%);
  }
  .story > button {
    flex: 1;
    min-block-size: var(--_target);
    padding: 0;
    background: transparent;
    border: 0;
    display: grid;
    align-items: center;
  }
  .story > button > span {
    display: block;
    block-size: 0.25rem;
    border-radius: 999px;
    background: var(--_border);
    overflow: hidden;
  }
  .story > button > span > i {
    display: block;
    block-size: 100%;
    background: var(--_accent);
    transform-origin: left;
    transform: scaleX(0);
  }
  [dir='rtl'] .story > button > span > i {
    transform-origin: right;
  }
  .story > button[data-state='done'] > span > i {
    transform: scaleX(1);
  }
  .story > button[data-state='active'] > span > i {
    animation: fill var(--_ap-ms, 5s) linear forwards;
    animation-play-state: var(--_ap-state, running);
  }
  @keyframes fill {
    to {
      transform: scaleX(1);
    }
  }
  .ap {
    display: block;
    inline-size: 100%;
    block-size: 0.2rem;
    background: var(--_border);
    overflow: hidden;
    border-radius: 999px;
  }
  .ap > i {
    display: block;
    block-size: 100%;
    background: var(--_accent);
    transform-origin: left;
    transform: scaleX(0);
    animation: fill var(--_ap-ms, 5s) linear forwards;
    animation-play-state: var(--_ap-state, running);
  }
  [dir='rtl'] .ap > i {
    transform-origin: right;
  }
  .ring {
    inline-size: 2.5rem;
    block-size: 2.5rem;
    transform: rotate(-90deg);
  }
  .ring circle {
    fill: none;
    stroke-width: 3;
  }
  .ring circle:first-child {
    stroke: var(--_border);
  }
  .ring circle:last-child {
    stroke: var(--_accent);
    stroke-dasharray: 100;
    stroke-dashoffset: 100;
    animation: ringfill var(--_ap-ms, 5s) linear forwards;
    animation-play-state: var(--_ap-state, running);
  }
  @keyframes ringfill {
    to {
      stroke-dashoffset: 0;
    }
  }
  .scrub {
    inline-size: min(14rem, 70%);
    accent-color: var(--_accent);
  }
  .caption {
    min-block-size: 1.5rem;
    text-align: center;
  }
`;
