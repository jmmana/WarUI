import { css } from 'lit';

export const modalStyles = css`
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
  .icon {
    font-size: var(--war-font-size-lg);
  }
  dialog[data-severity] {
    border-block-start: 4px solid
      var(--war-modal-severity, var(--war-color-primary));
  }
  dialog[data-severity='warning'] {
    --war-modal-severity: var(--war-color-warning, var(--war-color-primary));
  }
  dialog[data-severity='danger'] {
    --war-modal-severity: var(--war-color-danger, var(--war-color-primary));
  }
  dialog[data-severity='success'] {
    --war-modal-severity: var(--war-color-success, var(--war-color-primary));
  }
  .hero {
    height: var(--war-modal-hero-height, auto);
    overflow: hidden;
    flex-shrink: 0;
  }
  .hero ::slotted(*) {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .body {
    flex: 1;
    min-height: 0;
    overflow: auto;
    scroll-padding: var(--war-space-md);
  }
  dialog[data-scroll-sticky='false'] .panel {
    overflow: auto;
  }
  dialog[data-scroll-sticky='false'] .body {
    flex: none;
    overflow: visible;
  }
  dialog[data-dividers] header {
    border-bottom: 1px solid var(--war-color-border);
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
  .overlay {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    background: color-mix(in srgb, var(--war-color-surface) 85%, transparent);
  }
  .errors,
  .failure,
  .cue {
    border: 1px solid var(--war-color-danger, var(--war-color-border));
    border-radius: var(--war-radius-sm);
    padding: var(--war-space-sm);
    margin-block-end: var(--war-space-sm);
  }
  iframe {
    width: 100%;
    height: var(--war-modal-frame-height, 20rem);
    border: 0;
  }
  .media {
    margin: 0;
    text-align: center;
    overflow: auto;
  }
  .media img,
  .media video {
    max-width: 100%;
    transform: scale(var(--_zoom, 1));
    transform-origin: top center;
  }
  progress {
    width: 100%;
  }
  .resize {
    position: absolute;
    inset-block-end: 0;
    inset-inline-end: 0;
    cursor: nwse-resize;
    touch-action: none;
    border: 0;
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
  dialog[data-minimized] {
    --war-modal-width: 18rem;
    height: auto;
    margin: auto auto var(--_gap) var(--_gap);
  }
  dialog[data-minimized] :is(.hero, .body, footer, .resize) {
    display: none;
  }
  dialog[data-density='compact'] {
    --war-modal-padding: var(--war-space-sm);
    --war-modal-target: 1.75rem;
  }
  dialog[data-density='comfortable'] {
    --war-modal-padding: calc(var(--war-space-md) * 1.5);
    --war-modal-target: 2.75rem;
  }
  dialog[data-compact] {
    --war-modal-padding: var(--war-space-sm);
  }
  dialog[data-compact] footer {
    flex-direction: column;
    align-items: stretch;
  }
  @media (pointer: coarse) {
    dialog {
      --war-modal-target: 2.75rem;
    }
  }
  :host([theme='high-contrast']) dialog {
    background: Canvas;
    color: CanvasText;
    border: 3px solid CanvasText;
  }
  :host([theme='high-contrast']) :is(p, .hint) {
    color: CanvasText;
  }
  @media (forced-colors: active) {
    dialog,
    button,
    .badge {
      border: 2px solid CanvasText;
    }
    button[data-default] {
      outline: 2px solid Highlight;
    }
  }
  dialog[open][data-transition='fade'] {
    animation: war-modal-fade var(--_duration) var(--war-modal-easing, ease-out);
  }
  dialog[open][data-transition='zoom'] {
    animation: war-modal-zoom var(--_duration) var(--war-modal-easing, ease-out);
  }
  dialog[open][data-transition='slide'] {
    animation: war-modal-slide var(--_duration)
      var(--war-modal-easing, ease-out);
  }
  dialog[data-attention='shake'] {
    animation: war-modal-shake 300ms 2;
  }
  dialog[data-attention='pulse'] {
    animation: war-modal-zoom 300ms 2 alternate;
  }
  dialog[data-attention='outline'] {
    outline: 4px solid var(--war-color-focus-ring);
  }
  @keyframes war-modal-fade {
    from {
      opacity: 0;
    }
  }
  @keyframes war-modal-zoom {
    from {
      opacity: 0;
      transform: scale(0.9);
    }
  }
  @keyframes war-modal-slide {
    from {
      opacity: 0;
      transform: translateY(2rem);
    }
  }
  @keyframes war-modal-shake {
    25% {
      transform: translateX(-0.5rem);
    }
    75% {
      transform: translateX(0.5rem);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    dialog:not([data-motion='full']) {
      animation: none !important;
    }
  }
  dialog[data-motion='reduce'] {
    animation: none !important;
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
