/**
 * Decorative separators between buttons.
 * Roadmap IDs: none in source (separator).
 */
import { css } from 'lit';

export const styles = css`
  /* Decorative separators. */
  [part='separator'] {
    flex: none;
    align-self: stretch;
    inline-size: var(--war-button-group-border-width, var(--war-border-width));
    background: var(--war-button-group-separator, var(--war-color-border));
  }
  [part='group'][data-axis='y'] [part='separator'] {
    inline-size: auto;
    block-size: var(--war-button-group-border-width, var(--war-border-width));
  }
  [part='group'][data-axis='x'] ::slotted([data-war-group-separator]),
  [part='group'][data-axis='x'] .trigger[data-separator] {
    border-inline-start: var(--war-button-group-border-width, var(--war-border-width)) solid
      var(--war-button-group-separator, var(--war-color-border));
  }
  [part='group'][data-axis='y'] ::slotted([data-war-group-separator]),
  [part='group'][data-axis='y'] .trigger[data-separator] {
    border-block-start: var(--war-button-group-border-width, var(--war-border-width)) solid
      var(--war-button-group-separator, var(--war-color-border));
  }
  @media (forced-colors: active) {
    [part='separator'] {
      background: CanvasText;
    }
  }
`;
