import { css } from 'lit';

/** Estilos de acciones, tokens avanzados, accesibilidad, movimiento, dirección e impresión. */
export const ALERT_FEATURE_STYLES = css`
  [part='base'] {
    background: var(--war-alert-background, var(--alert-bg-final));
    color: var(--war-alert-foreground, var(--alert-fg-final));
    border-color: var(--war-alert-border-color, var(--alert-line));
    border-width: var(--war-alert-border-width, var(--war-border-width));
    border-radius: var(--war-alert-radius, var(--war-radius-md));
    padding: var(--war-alert-padding, var(--alert-pad));
    gap: var(--war-alert-gap, var(--war-space-sm));
    font-size: var(--war-alert-font-size, var(--alert-font));
    transition: opacity var(--war-alert-duration, 150ms)
      var(--war-alert-easing, ease);
  }
  [part='base'][data-state='exiting'],
  [part='base'][data-state='entering'] {
    opacity: 0;
  }
  [part='icon'] {
    color: var(--war-alert-icon-color, inherit);
    --alert-icon: var(--war-alert-icon-size, inherit);
  }
  :host([color-scheme='light']) {
    color-scheme: light;
  }
  :host([color-scheme='dark']) {
    color-scheme: dark;
  }
  :host([color-scheme='system']) {
    color-scheme: light dark;
  }
  :host([high-contrast]) [part='base'] {
    background: Canvas;
    color: CanvasText;
    border-color: CanvasText;
    border-width: 2px;
  }
  [part='action-list'],
  [part='action-group'],
  [part='confirm'],
  [part='form'] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--war-space-xs);
  }
  [part='action-list'],
  [part='confirm'],
  [part='form'] {
    flex-basis: 100%;
  }
  [part='action-group'] + [part='action-group'] {
    border-inline-start: var(--war-border-width) solid currentColor;
    padding-inline-start: var(--war-space-xs);
  }
  :host([align='center']) [part='base'],
  :host([align='center']) [part='action-list'] {
    justify-content: center;
    text-align: center;
  }
  :host([align='end']) [part='base'],
  :host([align='end']) [part='action-list'] {
    justify-content: end;
    text-align: end;
  }
  :host([content-align='end']) [part='action-list'] {
    justify-content: end;
  }
  :host([content-align='center']) [part='action-list'] {
    justify-content: center;
  }
  :is([part~='action'], [part='more'], [part='submit']) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--war-space-xs);
    min-block-size: var(--war-alert-touch-target, 24px);
    min-inline-size: var(--war-alert-touch-target, 24px);
    padding-inline: var(--war-space-sm);
    border: var(--war-border-width) solid currentColor;
    border-radius: var(--war-radius-sm);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  [part~='action'][data-kind='primary'] {
    background: var(--alert-tone);
    color: var(--alert-on-tone);
    font-weight: 600;
  }
  [part~='action-link'] {
    border-color: transparent;
    text-decoration: underline;
  }
  [part~='action'][data-kind='destructive'] {
    border-width: 2px;
    border-style: double;
  }
  [part~='action'][data-kind='undo'] {
    border-style: dashed;
  }
  [part~='action']:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
  [part='close'] {
    min-block-size: var(--war-alert-touch-target, 44px);
    min-inline-size: var(--war-alert-touch-target, 44px);
  }
  [part='spinner'] {
    inline-size: 0.8em;
    block-size: 0.8em;
    border: 2px solid currentColor;
    border-block-start-color: transparent;
    border-radius: 50%;
    animation: war-alert-spin 0.8s linear infinite;
  }
  @keyframes war-alert-spin {
    to {
      rotate: 1turn;
    }
  }
  [part='text'] {
    unicode-bidi: isolate;
  }
  ::slotted(*) {
    unicode-bidi: isolate;
  }
  :host(:dir(rtl)) [data-directional] {
    scale: -1 1;
  }
  [part='virtual'] {
    max-block-size: 8rem;
    overflow: auto;
  }
  @media (forced-colors: active) {
    [part='base'],
    [part~='action'] {
      border-color: CanvasText;
    }
    :is([part~='action'], [part='close']):focus-visible {
      outline: 2px solid Highlight;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    :host(:not([respect-reduced-motion='false'])) * {
      animation: none !important;
      translate: none !important;
    }
    :host(:not([respect-reduced-motion='false'])) [part='progress'] {
      display: none;
    }
  }
  :host([test-mode]) * {
    animation: none !important;
    transition: none !important;
  }
  @media print {
    [part='base'] {
      background: var(--war-alert-print-background, Canvas);
      color: var(--war-alert-print-foreground, CanvasText);
      border-color: CanvasText;
      box-shadow: none;
    }
    [part='action-list'],
    [part='close'],
    [part='progress'] {
      display: none;
    }
  }
`;
