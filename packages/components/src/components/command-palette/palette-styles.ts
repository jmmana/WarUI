import { css } from 'lit';

/** Look of the results, the icons and the states that come with them. */
export const paletteStyles = css`
  dialog {
    box-shadow: var(
      --war-command-palette-shadow,
      0 1rem 3rem
        color-mix(in srgb, var(--war-color-on-surface) 25%, transparent)
    );
  }
  [part='listbox'] {
    max-block-size: min(24rem, 60dvh);
    overflow-y: auto;
    overscroll-behavior: contain;
    scroll-padding-block: var(--war-space-sm, 0.5rem);
  }
  [part='group'] {
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
  }
  [part='group-label'] {
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    font-size: var(--war-font-size-sm, 0.875rem);
    font-weight: 600;
    opacity: 0.75;
  }
  [part~='option'] {
    display: flex;
    align-items: center;
    gap: var(--war-space-sm, 0.5rem);
    min-block-size: 2.75rem;
    padding: var(--war-space-xs, 0.25rem) var(--war-space-sm, 0.5rem);
    border-radius: var(--war-radius-md, 0.375rem);
    cursor: pointer;
    scroll-margin-block: var(--war-space-xl, 2rem) var(--war-space-xs, 0.25rem);
  }
  [part~='active'] {
    background: color-mix(in srgb, var(--war-color-primary) 16%, transparent);
    box-shadow: inset 0.1875rem 0 0 var(--war-color-primary);
  }
  :host(:dir(rtl)) [part~='active'] {
    box-shadow: inset -0.1875rem 0 0 var(--war-color-primary);
  }
  [part='icon'] {
    display: grid;
    flex: none;
    place-items: center;
    inline-size: 1.5rem;
    block-size: 1.5rem;
  }
  .text {
    display: grid;
    min-inline-size: 0;
  }
  [part='title'],
  [part='description'] {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  [part='description'] {
    font-size: var(--war-font-size-sm, 0.875rem);
    opacity: 0.75;
  }
  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (forced-colors: active) {
    [part~='active'] {
      outline: 2px solid CanvasText;
      outline-offset: -2px;
    }
  }
`;
