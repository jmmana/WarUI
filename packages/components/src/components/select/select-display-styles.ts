import { css } from 'lit';

export const selectDisplayStyles = css`
  [part='avatar'] {
    --tone: var(--war-color-primary);
    display: inline-grid;
    flex: none;
    place-items: center;
    inline-size: var(--war-select-avatar-size, 1.75rem);
    block-size: var(--war-select-avatar-size, 1.75rem);
    overflow: hidden;
    border-radius: 50%;
    background: color-mix(in srgb, var(--tone) 22%, var(--war-color-surface));
    color: var(--war-color-on-surface);
    font-size: 0.7em;
    font-weight: var(--war-font-weight-semibold);
  }
  [part='avatar'][data-tone='1'] {
    --tone: var(--war-color-success);
  }
  [part='avatar'][data-tone='2'] {
    --tone: var(--war-color-warning);
  }
  [part='avatar'][data-tone='3'] {
    --tone: var(--war-color-danger);
  }
  [part='avatar'] > * {
    grid-area: 1 / 1;
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
    text-align: center;
    align-content: center;
  }
  :host([avatar-shape='rounded']) [part='avatar'] {
    border-radius: var(--war-radius-md);
  }
  :host([avatar-shape='square']) [part='avatar'] {
    border-radius: 0;
  }
  :host([option-layout='inline']) [part='description'] {
    display: inline;
    margin-inline-start: var(--war-space-xs);
  }
  :host([option-layout='inline']) [part~='option'] .text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  [part~='option'] {
    min-block-size: 1.5rem;
  }
  [part='option-action'] {
    margin-inline-start: auto;
    padding-inline: var(--war-space-xs);
    cursor: pointer;
  }
  [part='group-count'] {
    margin-inline-start: auto;
    font-weight: normal;
  }
  button[part='group-label'] {
    align-items: center;
  }
  .chevron {
    display: inline-block;
    transition: rotate 120ms;
  }
  [aria-expanded='false'] > .chevron {
    rotate: -90deg;
  }
  .group-head {
    display: flex;
    align-items: stretch;
  }
  .group-head > [part='group-toggle'] {
    border: 0;
    background: transparent;
    color: var(--war-color-on-surface-muted);
    font: inherit;
    cursor: pointer;
    min-inline-size: 1.75rem;
  }
  .group-head > [part='group-label'] {
    flex: 1;
  }
  .skeleton {
    block-size: 1em;
    margin: var(--war-space-sm) var(--war-control-padding-inline);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface-subtle);
    animation: war-select-pulse 1s ease-in-out infinite alternate;
  }
  @keyframes war-select-pulse {
    to {
      opacity: 0.4;
    }
  }
  :host([responsive-tags]) .box {
    flex-wrap: nowrap;
  }
  :host([responsive-tags]) [part='tags'] {
    flex: 1;
    flex-wrap: nowrap;
    overflow: hidden;
  }
  :host([responsive-tags]) [part='trigger'] {
    flex: none;
  }
  :host([responsive-tags]) [part='tag'],
  :host([responsive-tags]) [part='more'] {
    flex: none;
    white-space: nowrap;
  }
  :host([tag-size='sm']) [part='tag'] {
    font-size: var(--war-font-size-sm);
  }
  :host([tag-size='lg']) [part='tag'] {
    font-size: var(--war-font-size-lg);
    padding-block: var(--war-space-xs);
  }
  :host([tag-shape='pill']) [part='tag'] {
    border-radius: 999px;
  }
  :host([tag-shape='square']) [part='tag'] {
    border-radius: 0;
  }
  :host([tag-variant='outlined']) [part='tag'] {
    background: transparent;
  }
  :host([tag-variant='filled']) [part='tag'] {
    border-color: transparent;
  }
  [part='tag'] .tone {
    inline-size: 0.6em;
    block-size: 0.6em;
    flex: none;
    border-radius: 50%;
    background: var(--war-color-primary);
  }
  [part='tag'] .tone[data-tone='success'] {
    background: var(--war-color-success);
  }
  [part='tag'] .tone[data-tone='warning'] {
    background: var(--war-color-warning);
  }
  [part='tag'] .tone[data-tone='danger'] {
    background: var(--war-color-danger);
  }
  :host([tag-animation='fade']) [part='tag'] {
    animation: war-select-fade var(--war-select-motion-duration, 150ms);
  }
  :host([tag-animation='scale']) [part='tag'] {
    animation: war-select-scale var(--war-select-motion-duration, 150ms);
  }
  @keyframes war-select-fade {
    from {
      opacity: 0;
    }
  }
  @keyframes war-select-scale {
    from {
      scale: 0.6;
    }
  }
  [part='tag'][data-armed] {
    outline: 2px solid var(--war-color-danger);
  }
  [part='more-loading'],
  [part='list-end'],
  [part='total'] {
    padding: var(--war-space-xs) var(--war-control-padding-inline);
    color: var(--war-color-on-surface-muted);
    font-size: var(--war-font-size-sm);
  }
  [part='load-more'] {
    inline-size: 100%;
    border: 0;
    background: transparent;
    color: var(--war-color-on-surface);
    font: inherit;
    min-block-size: 1.75rem;
    cursor: pointer;
  }
  @media (prefers-reduced-motion: reduce) {
    .skeleton,
    .chevron,
    :host([tag-animation]) [part='tag'] {
      animation: none;
      transition: none;
    }
  }
`;
