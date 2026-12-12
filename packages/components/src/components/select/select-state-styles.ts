import { css } from 'lit';

/** Focus, state and motion tokens, floating label, reserved message space, forced colors. */
export const selectStateStyles = css`
  [part='trigger']:focus-visible,
  [part='clear']:focus-visible,
  [part='retry']:focus-visible,
  [part='tag-remove']:focus-visible {
    outline: var(--war-select-focus-ring-width, 2px) solid
      var(--war-select-focus-ring-color, var(--war-color-focus-ring, Highlight));
    outline-offset: var(--war-select-focus-ring-offset, 2px);
    scroll-margin-block: var(--war-select-scroll-margin, 4rem);
  }
  [part~='option'] {
    scroll-margin-block: var(--war-select-scroll-margin, 2rem);
  }
  [part='panel'] {
    animation-duration: var(--war-select-motion-duration, 120ms);
    animation-timing-function: var(--war-select-motion-easing, ease-out);
  }
  :host([status='warning']) [part='trigger'] {
    border-color: var(--war-select-warning-border, var(--war-color-warning));
  }
  :host([status='success']) [part='trigger'] {
    border-color: var(--war-select-success-border, var(--war-color-success));
  }
  [part='trigger'][aria-invalid='true'] {
    border-color: var(--war-select-error-border, var(--war-color-danger));
  }
  [part='error'] {
    color: var(--war-select-error-color, var(--war-color-danger));
  }
  :host([reserve-message]) {
    padding-block-end: 1.5em;
  }
  :host([reserve-message]) :is([part='hint'], [part='error']) {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;
    font-size: var(--war-font-size-sm);
  }
  :host([floating-label]) [part='label'] {
    position: absolute;
    z-index: 1;
    inset-inline-start: var(--war-control-padding-inline);
    inset-block-start: calc(
      var(--war-select-block-size, var(--war-control-block-size)) / 2 - 0.6em
    );
    margin: 0;
    padding-inline: var(--war-space-xs);
    pointer-events: none;
    color: var(--war-color-on-surface-muted);
    background: var(--war-color-surface);
    transition:
      translate var(--war-select-motion-duration, 120ms)
        var(--war-select-motion-easing, ease-out),
      scale var(--war-select-motion-duration, 120ms)
        var(--war-select-motion-easing, ease-out);
    transform-origin: start center;
  }
  :host([floating-label]) [part='label'][data-float] {
    translate: 0 calc(-50% - 0.35em);
    scale: 0.8;
  }
  :host([floating-label]) [part='placeholder'] {
    visibility: hidden;
  }
  :host([floating-label])
    [part='trigger']:is(:focus-visible)
    [part='placeholder'],
  :host([floating-label]) [data-float] ~ .control [part='placeholder'] {
    visibility: visible;
  }
  @media (prefers-reduced-motion: reduce) {
    :host([floating-label]) [part='label'],
    [part='panel'] {
      transition: none;
      animation: none;
    }
  }
  @media (forced-colors: active) {
    [part='trigger'],
    [part='panel'],
    [part='clear'],
    [part='retry'] {
      border-color: ButtonText;
      background: Canvas;
      color: CanvasText;
    }
    [part='trigger']:focus-visible {
      outline-color: Highlight;
    }
    [part='trigger']:disabled,
    [part~='option'][aria-disabled='true'] {
      color: GrayText;
      border-color: GrayText;
    }
    [part~='option'][aria-selected='true'],
    [part~='option'][data-active] {
      background: Highlight;
      color: HighlightText;
      forced-color-adjust: none;
    }
    [part='trigger'][aria-invalid='true'] {
      border-style: double;
      border-width: 3px;
    }
    :host([status='warning']) [part='trigger'] {
      border-style: dashed;
    }
  }
  :host([unstyled]) [part~='trigger'],
  :host([unstyled]) [part~='panel'],
  :host([unstyled]) [part~='option'],
  :host([unstyled]) [part~='search'] {
    border: 0;
    background: none;
    box-shadow: none;
    border-radius: 0;
    padding: 0;
    color: inherit;
    font: inherit;
  }
`;
