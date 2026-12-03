import { css } from 'lit';

/** Styles of the speed dial (actions, labels, backdrop). Physical directions are resolved in code. */
export const dialStyles = css`
  :host {
    --war-fab-action-size: 44px;
    --war-fab-action-gap: 12px;
  }
  :host([open]) {
    z-index: var(--war-fab-z-index, 1000);
  }
  [part='base'] {
    z-index: 1;
  }
  [part='backdrop'] {
    position: fixed;
    inset: 0;
    z-index: 0;
    background: var(
      --war-fab-backdrop,
      color-mix(in srgb, var(--war-color-on-surface) 32%, transparent)
    );
    animation: war-fab-fade var(--war-duration-fast, 150ms) ease;
  }
  .list {
    position: absolute;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: var(--war-fab-action-gap);
  }
  .list:not([data-open]) {
    pointer-events: none;
  }
  .list[data-level='0'][data-direction='up'] {
    inset-block-end: 100%;
    inset-inline: 0;
    flex-direction: column-reverse;
    padding-block-end: var(--war-fab-action-gap);
    --war-fab-from: translateY(12px) scale(0.6);
  }
  .list[data-level='0'][data-direction='down'] {
    inset-block-start: 100%;
    inset-inline: 0;
    flex-direction: column;
    padding-block-start: var(--war-fab-action-gap);
    --war-fab-from: translateY(-12px) scale(0.6);
  }
  .list[data-level='0'][data-direction='left'] {
    right: 100%;
    inset-block: 0;
    flex-direction: row-reverse;
    padding-right: var(--war-fab-action-gap);
    --war-fab-from: translateX(12px) scale(0.6);
  }
  .list[data-level='0'][data-direction='right'] {
    left: 100%;
    inset-block: 0;
    flex-direction: row;
    padding-left: var(--war-fab-action-gap);
    --war-fab-from: translateX(-12px) scale(0.6);
  }
  .list[data-layout='radial'] {
    inset: 0;
    display: block;
    padding: 0;
    --war-fab-from: translate(0, 0) scale(0.4);
  }
  /* Nested groups sit beside (vertical dial) or above (horizontal dial) their parent action. */
  .list[data-level]:not([data-level='0']) {
    --war-fab-from: none;
  }
  .list[data-sub='up'],
  .list[data-sub='down'] {
    inset-inline-start: calc(100% + var(--war-fab-action-gap));
  }
  .list[data-sub='up'] {
    inset-block-end: 0;
    flex-direction: column-reverse;
  }
  .list[data-sub='down'] {
    inset-block-start: 0;
    flex-direction: column;
  }
  .list[data-sub='left'],
  .list[data-sub='right'] {
    inset-block-end: calc(100% + var(--war-fab-action-gap));
  }
  .list[data-sub='left'] {
    right: 0;
    flex-direction: row-reverse;
  }
  .list[data-sub='right'] {
    left: 0;
    flex-direction: row;
  }
  .item {
    position: relative;
    flex: none;
    inline-size: var(--war-fab-action-size);
    block-size: var(--war-fab-action-size);
    opacity: 0;
    transform: var(--war-fab-from, none);
    transition:
      opacity var(--war-duration-fast, 150ms) ease,
      transform var(--war-duration-fast, 150ms) ease;
  }
  .list[data-open] > .item {
    opacity: 1;
    transform: translate(var(--war-fab-dx, 0), var(--war-fab-dy, 0));
    transition-delay: var(--war-fab-delay, 0ms);
  }
  .list[data-layout='radial'] > .item {
    position: absolute;
    left: calc(50% - var(--war-fab-action-size) / 2);
    top: calc(50% - var(--war-fab-action-size) / 2);
  }
  .list[data-layout='radial']:not([data-open]) > .item {
    transform: var(--war-fab-from);
  }
  [part='action'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 100%;
    padding: 0;
    border: var(--war-border-width, 1px) solid
      var(--war-fab-action-border, var(--war-color-border));
    border-radius: 50%;
    background: var(--war-fab-action-background, var(--war-color-surface));
    color: var(--war-fab-action-foreground, var(--war-color-primary));
    box-shadow: var(--war-fab-e1);
    font: inherit;
    cursor: pointer;
  }
  [part='action'][aria-disabled='true'] {
    background: var(--war-color-disabled);
    color: var(--war-color-on-disabled);
    box-shadow: none;
    cursor: default;
  }
  [part='action'][aria-expanded='true'] {
    border-color: var(--war-color-primary);
  }
  [part='action-label'] {
    position: absolute;
    inset-inline-end: calc(100% + 8px);
    inset-block: 0;
    display: flex;
    align-items: center;
    max-inline-size: var(--war-fab-action-label-max-inline-size, 12rem);
    padding-inline: var(--war-space-sm, 8px);
    border-radius: var(--war-radius-sm, 4px);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    box-shadow: var(--war-fab-e1);
    font-size: var(--war-font-size-sm);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    pointer-events: none;
    transition: opacity var(--war-duration-fast, 150ms) ease;
  }
  .list[data-sub] [part='action-label'] {
    inset-inline-end: auto;
    inset-inline-start: calc(100% + 8px);
  }
  .list[data-direction='left'] > .item > [part='action-label'],
  .list[data-direction='right'] > .item > [part='action-label'],
  .list[data-sub='left'] > .item > [part='action-label'],
  .list[data-sub='right'] > .item > [part='action-label'] {
    inset-inline: auto;
    inset-block: auto calc(100% + 6px);
    inset-inline-start: 50%;
    translate: -50% 0;
    block-size: auto;
    padding-block: 2px;
  }
  .list[data-labels='hover']
    .item:not(:hover):not(:focus-within)
    > [part='action-label'] {
    opacity: 0;
  }
  @media (hover: none) {
    .list[data-labels='hover'] .item > [part='action-label'] {
      opacity: 1;
    }
  }
  [part='action-badge'] {
    position: absolute;
    inset-block-start: -4px;
    inset-inline-end: -4px;
    min-inline-size: 16px;
    block-size: 16px;
    padding-inline: 4px;
    box-sizing: border-box;
    border-radius: 8px;
    background: var(--war-color-danger);
    color: var(--war-color-on-danger);
    font-size: 10px;
    line-height: 16px;
    text-align: center;
    pointer-events: none;
  }
  [part='action-badge'][data-dot] {
    min-inline-size: 8px;
    inline-size: 8px;
    block-size: 8px;
    padding: 0;
    border-radius: 50%;
  }
  [part='action-tooltip'] {
    display: none;
    position: absolute;
    z-index: 3;
    inset-block-start: calc(100% + 4px);
    inset-inline-start: 0;
    inline-size: max-content;
    max-inline-size: 14rem;
    padding: var(--war-space-xs) var(--war-space-sm);
    border-radius: var(--war-radius-sm, 4px);
    background: var(--war-color-on-surface);
    color: var(--war-color-surface);
    font-size: var(--war-font-size-sm);
    pointer-events: none;
  }
  [part='action']:hover ~ [part='action-tooltip'],
  [part='action']:focus-visible ~ [part='action-tooltip'] {
    display: block;
  }
  @keyframes war-fab-fade {
    from {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .item,
    .list[data-open] > .item {
      transition: none;
      transition-delay: 0ms;
    }
    [part='backdrop'] {
      animation: none;
    }
  }
  @media (forced-colors: active) {
    [part='action'] {
      border: 2px solid ButtonText;
      background: ButtonFace;
      color: ButtonText;
    }
    [part='action'][aria-disabled='true'] {
      border-color: GrayText;
      color: GrayText;
    }
    [part='backdrop'] {
      background: transparent;
    }
  }
`;
