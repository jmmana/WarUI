import { css } from 'lit';

export const popoverPartStyles = css`
  button {
    font: inherit;
    color: inherit;
    background: transparent;
    border: 1px solid var(--_border);
    border-radius: var(--war-radius-sm);
    padding: var(--war-space-2xs, 0.125rem) var(--war-space-sm);
    min-block-size: var(--war-popover-target-size, 1.75rem);
    min-inline-size: var(--war-popover-target-size, 1.75rem);
    cursor: pointer;
  }
  button:disabled {
    cursor: default;
    color: var(--war-color-on-disabled);
  }
  [data-severity-action='primary'] {
    background: var(--war-color-primary);
    border-color: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  [data-severity-action='danger'] {
    border-color: var(--war-color-danger);
    color: var(--war-color-danger);
  }
  [role='menu'],
  [role='listbox'] {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  [part='item'] {
    display: block;
    inline-size: 100%;
    text-align: start;
    border: 0;
  }
  [part='item'][aria-selected='true'],
  [part='item']:hover:not(:disabled) {
    background: var(--war-color-surface-subtle);
  }
  [part='avatar'] {
    inline-size: 2rem;
    block-size: 2rem;
    border-radius: 50%;
    display: grid;
    place-items: center;
    background: var(--war-color-surface-subtle);
    overflow: hidden;
  }
  [part='avatar'] img {
    inline-size: 100%;
  }
  [part='badge'] {
    border-radius: 99px;
    padding-inline: var(--war-space-xs);
    background: var(--war-color-primary);
    color: var(--war-color-on-primary);
    font-size: var(--war-font-size-xs);
  }
  [part='media'] {
    display: block;
    max-inline-size: 100%;
  }
  [part='error'] {
    color: var(--war-color-danger);
  }

  [part='arrow'] {
    position: absolute;
    inline-size: var(--_arrow, 0.6rem);
    block-size: var(--_arrow, 0.6rem);
    background: var(--_bg);
    border: var(--war-popover-border-width, 1px) solid var(--_border);
    transform: rotate(45deg);
    clip-path: polygon(0 0, 100% 0, 0 100%);
    pointer-events: none;
  }
  [data-placement^='top'] [part='arrow'] {
    bottom: calc(var(--_arrow, 0.6rem) / -2);
    transform: rotate(225deg);
  }
  [data-placement^='bottom'] [part='arrow'] {
    top: calc(var(--_arrow, 0.6rem) / -2);
  }
  [data-placement^='left'] [part='arrow'] {
    right: calc(var(--_arrow, 0.6rem) / -2);
    transform: rotate(135deg);
  }
  [data-placement^='right'] [part='arrow'] {
    left: calc(var(--_arrow, 0.6rem) / -2);
    transform: rotate(315deg);
  }
  [data-arrow-style='round'] [part='arrow'] {
    border-start-start-radius: 40%;
  }
  [data-arrow-style='bar'] [part='arrow'] {
    clip-path: none;
    block-size: 0.25rem;
    background: var(--war-color-primary);
    border: 0;
    transform: none;
  }
  [data-arrow-style='dot'] [part='arrow'] {
    clip-path: none;
    border-radius: 50%;
    background: var(--war-color-primary);
  }

`;
