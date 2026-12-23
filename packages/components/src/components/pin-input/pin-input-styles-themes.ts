import { css } from 'lit';

export const pinInputStylesThemes = css`
      :host([theme]) {
        --war-pin-input-background: Canvas;
        --war-pin-input-color: CanvasText;
      }
      :host([theme='light']) {
        color-scheme: light;
      }
      :host([theme='dark']) {
        color-scheme: dark;
      }
      :host([theme='auto']) {
        color-scheme: light dark;
      }
      :host([theme='high-contrast']) {
        color-scheme: light dark;
        --war-pin-input-border-color: CanvasText;
        --war-border-width: 3px;
      }
      :host([theme='high-contrast']) [part='cell']:focus-visible {
        outline: 4px solid Highlight;
      }
      :host([density='compact']) {
        --war-pin-input-gap: 0.125rem;
      }
      :host([density='spacious']) {
        --war-pin-input-gap: var(--war-space-md);
      }
      :host([palette='sequential']) {
        --war-pin-input-group-1: color-mix(
          in srgb,
          var(--war-color-primary) 50%,
          Canvas
        );
        --war-pin-input-group-2: var(--war-color-primary);
      }
      :host([palette='diverging']) {
        --war-pin-input-group-1: var(--war-color-info);
        --war-pin-input-group-2: var(--war-color-warning);
      }
      :host([palette='categorical']) {
        --war-pin-input-group-1: var(--war-color-primary);
        --war-pin-input-group-2: var(--war-color-warning);
      }
      [part='group']:nth-of-type(odd) [part='cell'] {
        border-color: var(
          --war-pin-input-group-1,
          var(--war-pin-input-border-color, var(--war-color-border))
        );
      }
      [part='group']:nth-of-type(even) [part='cell'] {
        border-color: var(
          --war-pin-input-group-2,
          var(--war-pin-input-border-color, var(--war-color-border))
        );
      }
      :host([state='success']) [part='group'] [part='cell'] {
        border-color: var(--war-color-success);
      }
      :host([state='error']) [part='group'] [part='cell'],
      [part='group'] [part='cell'][data-mismatch] {
        border-color: var(--war-color-danger);
      }
`;
