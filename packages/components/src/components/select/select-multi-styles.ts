import { css } from 'lit';

export const selectMultiStyles = css`
  :host([multiple]) .box {
    flex-wrap: wrap;
  }
  [part='tags'] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-xs);
    min-inline-size: 0;
    max-inline-size: 100%;
  }
  [part='tag'] {
    display: inline-flex;
    align-items: center;
    gap: var(--war-space-xs);
    max-inline-size: var(--war-select-tag-max-width, 12rem);
    padding-inline: var(--war-space-xs);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-select-tag-radius, var(--war-radius-md));
    background: var(
      --war-select-tag-background,
      var(--war-color-surface-subtle)
    );
    color: var(--war-color-on-surface);
  }
  .tag-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .more-wrap {
    position: relative;
    display: inline-flex;
  }
  [part='overflow-popover'] {
    position: absolute;
    inset-block-start: 100%;
    inset-inline-start: 0;
    z-index: 2;
    display: flex;
    flex-direction: column;
    gap: var(--war-space-xs);
    padding: var(--war-space-xs);
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    box-shadow: var(--war-elevation-md);
  }
  [part='tag-remove'],
  [part='more'] {
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    min-inline-size: 1.5rem;
    min-block-size: 1.5rem;
    cursor: pointer;
  }
  :host([multiple]) [part='trigger'] {
    min-inline-size: 5rem;
  }
  [part='notice'] {
    padding: var(--war-space-xs) var(--war-control-padding-inline);
    color: var(--war-color-danger);
  }
  [part='select-all'],
  button[part='group-label'] {
    display: flex;
    gap: var(--war-space-xs);
    inline-size: 100%;
    border: 0;
    background: transparent;
    color: var(--war-color-on-surface);
    font: inherit;
    text-align: start;
    cursor: pointer;
    padding: var(--war-space-xs) var(--war-control-padding-inline);
  }
  .check {
    inline-size: 1em;
    flex: none;
  }
  [part~='option'] {
    display: flex;
    align-items: center;
    gap: var(--war-space-xs);
  }
  [part~='option'] .text {
    flex: 1;
    min-inline-size: 0;
  }
  [part='description'] {
    display: block;
    font-size: var(--war-font-size-sm);
    font-weight: normal;
    opacity: 0.8;
  }
  [part='badge'] {
    border: var(--war-border-width) solid currentColor;
    border-radius: var(--war-radius-md);
    padding-inline: var(--war-space-xs);
    font-size: var(--war-font-size-sm);
  }
  :host([virtual-active]) [part~='option'] {
    box-sizing: border-box;
    overflow: hidden;
    white-space: nowrap;
    padding-block: 0;
  }
  [part='footer'] {
    display: flex;
    justify-content: flex-end;
    gap: var(--war-space-xs);
    padding: var(--war-space-xs);
  }
  [part='footer'] button {
    border: var(--war-border-width) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    font: inherit;
    min-block-size: 2rem;
    cursor: pointer;
  }
  :host([density='compact']) {
    --war-select-block-size: calc(var(--war-control-block-size) * 0.8);
  }
  :host([density='compact']) [part~='option'] {
    padding-block: 0;
  }
  :host([density='comfortable']) [part~='option'] {
    padding-block: var(--war-space-sm);
  }
  @media (pointer: coarse) {
    [part='trigger'],
    [part~='option'],
    [part='tag-remove'],
    [part='clear'] {
      min-block-size: var(--war-select-touch-size, 2.75rem);
    }
  }
  [part='panel'][data-mode='sheet'],
  [part='panel'][data-mode='fullscreen'] {
    position: fixed;
    inset: auto 0 0;
    inline-size: 100%;
    max-inline-size: 100%;
    max-block-size: 75dvh;
    margin: 0;
    box-sizing: border-box;
    padding-block-end: env(safe-area-inset-bottom);
    padding-inline: env(safe-area-inset-left) env(safe-area-inset-right);
  }
  [part='panel'][data-mode='fullscreen'] {
    inset: 0;
    block-size: 100dvh;
    max-block-size: 100dvh;
    padding-block-start: env(safe-area-inset-top);
    border-radius: 0;
  }
  [part='panel']:is([data-mode='sheet'], [data-mode='fullscreen'])
    [part='listbox'] {
    flex: 1;
    max-block-size: none;
    -webkit-overflow-scrolling: touch;
  }

  [part='reason'] {
    display: block;
    font-size: 0.85em;
    opacity: 0.75;
  }
  [part='pin'],
  [part='recent-remove'] {
    margin-inline-start: auto;
    padding-inline: 0.5em;
    cursor: pointer;
  }
  [part='sort-menu'] {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    padding: 4px;
  }
  [part='sort-menu'] [aria-pressed='true'] {
    font-weight: 700;
  }
  [part='unavailable'],
  [part='group-empty'],
  [part='inspector'] {
    padding: 4px 8px;
    font-size: 0.85em;
  }
  [part='inspector'] {
    white-space: pre-wrap;
  }
`;
