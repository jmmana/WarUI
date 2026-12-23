import { css } from 'lit';

/** Styles (layout) for WarModal. */
export const MODAL_LAYOUT_STYLES = css`
  :host {
    display: contents;
  }
  dialog {
    --_size: 32rem;
    --_pad: var(--war-modal-padding, var(--war-space-md));
    --_gap: var(--war-modal-offset, var(--war-space-md));
    --_duration: var(--war-modal-duration, 160ms);
    width: var(--war-modal-width, var(--_size));
    max-width: calc(100vw - 2 * var(--war-space-md));
    max-height: var(
      --war-modal-max-height,
      calc(100dvh - 2 * var(--war-space-md))
    );
    padding: 0;
    border: var(--war-modal-border, 1px solid var(--war-color-border));
    border-radius: var(--war-modal-radius, var(--war-radius-lg));
    background: var(--war-modal-background, var(--war-color-surface));
    color: var(--war-modal-color, var(--war-color-on-surface));
    box-shadow: var(--war-modal-shadow, none);
    font-family: var(--war-modal-font-family, var(--war-font-family));
    font-size: calc(var(--war-font-size-md) * var(--war-modal-font-scale, 1));
    line-height: var(--war-modal-line-height, var(--war-line-height-normal));
    font-variant-numeric: var(--war-modal-numeric, normal);
    writing-mode: var(--war-modal-writing-mode, horizontal-tb);
    overflow: hidden;
  }
  dialog:not([open]) {
    display: none;
  }
  dialog[data-modal='false'] {
    position: fixed;
    inset: 0;
    margin: auto;
    height: fit-content;
    z-index: var(--war-modal-z-index, 1000);
  }
  dialog::backdrop {
    background: var(
      --war-modal-backdrop,
      color-mix(
        in srgb,
        var(--war-color-on-surface) var(--_opacity, 50%),
        transparent
      )
    );
  }
  dialog[data-backdrop='blur']::backdrop {
    backdrop-filter: blur(var(--war-modal-blur, 6px));
  }
  dialog[data-backdrop='solid']::backdrop {
    background: var(--war-modal-backdrop, var(--war-color-surface));
  }
  dialog[data-backdrop='none']::backdrop {
    background: transparent;
  }
  dialog[data-size='sm'] {
    --_size: 24rem;
  }
  dialog[data-size='lg'] {
    --_size: 48rem;
  }
  dialog[data-size='xl'] {
    --_size: 64rem;
  }
  dialog[data-size='full'],
  dialog[data-full] {
    --_size: 100vw;
    --war-modal-width: 100vw;
    max-width: 100vw;
    max-height: 100dvh;
    height: 100dvh;
    margin: 0;
    border-radius: 0;
  }
  dialog[data-placement='top'] {
    margin-block: var(--_gap) auto;
  }
  dialog[data-placement='bottom'] {
    margin-block: auto var(--_gap);
  }
  dialog[data-placement='start'] {
    margin-inline: var(--_gap) auto;
  }
  dialog[data-placement='end'] {
    margin-inline: auto var(--_gap);
  }
  dialog[data-variant='drawer'] {
    height: 100dvh;
    max-height: 100dvh;
    margin-block: 0;
    border-radius: 0;
  }
  dialog[data-variant='drawer'][data-edge='end'],
  dialog[data-variant='sheet'][data-edge='end'] {
    margin-inline: auto 0;
  }
  dialog[data-variant='drawer'][data-edge='start'],
  dialog[data-variant='sheet'][data-edge='start'] {
    margin-inline: 0 auto;
  }
  dialog[data-variant='sheet'][data-edge='bottom'] {
    --war-modal-width: 100vw;
    max-width: 100vw;
    margin-block: auto 0;
    border-end-start-radius: 0;
    border-end-end-radius: 0;
  }
  dialog[data-variant='sheet'][data-edge='top'] {
    --war-modal-width: 100vw;
    max-width: 100vw;
    margin-block: 0 auto;
    border-start-start-radius: 0;
    border-start-end-radius: 0;
  }
  dialog[data-mode='toast'],
  dialog[data-mode='banner'] {
    margin: auto var(--_gap) calc(var(--_gap) + var(--_stack, 0px)) auto;
    --_size: 22rem;
  }
  dialog[data-mode='banner'] {
    --war-modal-width: 100vw;
    max-width: 100vw;
    margin: 0 0 auto;
    inset-block-start: var(--_stack, 0px);
  }
  dialog[data-layout-kind='consent'] {
    --_size: 40rem;
    margin-block: auto var(--_gap);
  }
  dialog[data-elevation='1'] {
    --war-modal-shadow: 0 2px 8px
      color-mix(in srgb, var(--war-color-on-surface) 20%, transparent);
  }
  dialog[data-elevation='2'] {
    --war-modal-shadow: 0 8px 24px
      color-mix(in srgb, var(--war-color-on-surface) 25%, transparent);
  }
  dialog[data-elevation='3'] {
    --war-modal-shadow: 0 16px 48px
      color-mix(in srgb, var(--war-color-on-surface) 35%, transparent);
  }
  .spotlight {
    position: fixed;
    pointer-events: none;
    border: 2px solid var(--war-color-focus-ring);
    border-radius: var(--war-radius-sm);
    box-shadow: 0 0 0 100vmax
      color-mix(in srgb, var(--war-color-on-surface) 50%, transparent);
  }
  .panel {
    display: flex;
    flex-direction: column;
    max-height: inherit;
    height: 100%;
    position: relative;
  }
  dialog[data-variant='sheet'] .panel,
  dialog:not([data-full]) .panel {
    max-height: var(
      --war-modal-max-height,
      calc(100dvh - 2 * var(--war-space-md))
    );
  }
  dialog[data-safe] .panel {
    padding: env(safe-area-inset-top) env(safe-area-inset-right)
      env(safe-area-inset-bottom) env(safe-area-inset-left);
  }
  header,
  .body,
  footer {
    padding: var(--_pad);
  }
  dialog[data-flush] .body {
    padding: 0;
  }
  header {
    display: flex;
    gap: var(--war-space-sm);
    align-items: flex-start;
  }
  header[data-drag] {
    cursor: move;
    touch-action: none;
    user-select: none;
  }
  .titles {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
    unicode-bidi: plaintext;
  }
  h2,
  p {
    margin: 0;
  }
  h2 {
    font-size: var(--war-font-size-lg);
  }
  p,
  .hint {
    font-size: var(--war-font-size-sm);
    color: var(--war-color-on-surface-subtle);
  }
  button,
  input {
    font: inherit;
  }
  button {
    min-width: var(--war-modal-target, 2rem);
    min-height: var(--war-modal-target, 2rem);
    background: var(--war-color-surface);
    color: inherit;
    border: 1px solid var(--war-color-border);
    border-radius: var(--war-radius-sm);
    cursor: pointer;
  }
  header button {
    background: transparent;
    border-color: transparent;
  }
  button[data-variant='primary'] {
    background: var(--war-color-primary);
    border-color: var(--war-color-primary);
    color: var(--war-color-on-primary);
  }
  button[data-variant='danger'] {
    border-color: var(--war-color-danger, var(--war-color-primary));
    border-width: 2px;
  }
  button[data-default] {
    font-weight: var(--war-font-weight-semibold);
  }
  button:disabled {
    opacity: 0.6;
    cursor: default;
  }
  .badge {
    border-radius: 99rem;
    padding: 0 var(--war-space-xs);
    background: var(--war-color-primary-container);
    color: var(--war-color-on-primary-container);
    font-size: var(--war-font-size-xs);
  }
`;
