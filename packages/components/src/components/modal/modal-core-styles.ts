import { css } from 'lit';

export const modalCoreStyles = css`
  :host {
    display: contents;
  }
  dialog {
    --_size: 32rem;
    --_pad: var(--war-modal-padding, var(--war-space-md));
    --_gap: var(--war-modal-offset, var(--war-space-md));
    --_duration: var(
      --war-modal-duration,
      var(--war-duration-normal, 160ms)
    );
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
  .panel {
    display: flex;
    flex-direction: column;
    max-height: inherit;
    height: 100%;
    position: relative;
  }
  header,
  .body,
  footer {
    padding: var(--_pad);
  }
  header {
    display: flex;
    gap: var(--war-space-sm);
    align-items: flex-start;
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
  .body {
    flex: 1;
    min-height: 0;
    overflow: auto;
    scroll-padding: var(--war-space-md);
  }
  .body[data-scrolled] {
    box-shadow: inset 0 6px 6px -6px var(--war-color-border);
  }
  footer {
    display: flex;
    flex-wrap: wrap;
    gap: var(--war-space-sm);
    align-items: center;
    justify-content: flex-end;
    border-top: 1px solid var(--war-color-border);
  }
  footer[data-layout='start'] {
    justify-content: flex-start;
  }
  footer[data-layout='between'] {
    justify-content: space-between;
  }
  footer[data-layout='stacked'] {
    flex-direction: column;
    align-items: stretch;
  }
  footer[hidden],
  [hidden] {
    display: none !important;
  }
  .errors,
  .failure,
  .cue {
    border: 1px solid var(--war-color-danger, var(--war-color-border));
    border-radius: var(--war-radius-sm);
    padding: var(--war-space-sm);
    margin-block-end: var(--war-space-sm);
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  @media (pointer: coarse) {
    dialog {
      --war-modal-target: 2.75rem;
    }
  }
  @media (forced-colors: active) {
    dialog,
    button {
      border: 2px solid CanvasText;
    }
    button[data-default] {
      outline: 2px solid Highlight;
    }
  }
  dialog:not([data-transition='none'], [data-ssr]),
  dialog:not([data-transition='none'], [data-ssr])::backdrop {
    opacity: 0;
    transition: opacity var(--_duration)
      var(--war-modal-easing, var(--war-easing-exit, ease-out));
    transition-property: opacity, transform;
  }
  dialog[data-transition='zoom']:not([data-ssr]) {
    transform: scale(0.95);
  }
  dialog[data-transition='slide']:not([data-ssr]) {
    transform: translateY(2rem);
  }
  dialog[open]:not([data-ssr]),
  dialog[open]:not([data-ssr])::backdrop {
    opacity: 1;
    transform: none;
    transition-timing-function: var(
      --war-modal-easing,
      var(--war-easing-enter, ease-out)
    );
  }
  @starting-style {
    dialog[open]:not([data-transition='none'], [data-ssr]),
    dialog[open]:not([data-transition='none'], [data-ssr])::backdrop {
      opacity: 0;
    }
    dialog[open][data-transition='zoom']:not([data-ssr]) {
      transform: scale(0.95);
    }
    dialog[open][data-transition='slide']:not([data-ssr]) {
      transform: translateY(2rem);
    }
  }
  dialog:not([open]) {
    pointer-events: none;
  }
  /* Exit: only where a closing dialog can stay in the top layer while it fades. */
  @supports (overlay: auto) {
    dialog:not([data-transition='none'], [data-ssr]),
    dialog:not([data-transition='none'], [data-ssr])::backdrop {
      transition-property: opacity, transform, overlay, display;
      transition-behavior: allow-discrete;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    dialog:not([data-motion='full']),
    dialog:not([data-motion='full'])::backdrop {
      animation: none !important;
      transition: none !important;
    }
  }
  dialog[data-motion='reduce'],
  dialog[data-motion='reduce']::backdrop {
    animation: none !important;
    transition: none !important;
  }
  @media (max-width: 40rem) {
    dialog[data-responsive] {
      width: 100vw;
      max-width: 100vw;
      margin-block-end: 0;
      border-radius: var(--war-radius-lg) var(--war-radius-lg) 0 0;
    }
    dialog[data-responsive] footer {
      flex-direction: column;
      align-items: stretch;
    }
  }
`;
