/**
 * Unstyled reset (`unstyled`, optionally `keep-focus-ring`): drops every
 * library style while behaviour and ARIA stay.
 */
import { css } from 'lit';

export const styles = css`
  @layer war.components {
    :host([unstyled]) [part] {
      all: revert;
    }

    :host([unstyled]) [part='base']:focus-visible {
      outline: var(--war-focus-ring-width, 2px) solid currentcolor;
    }

    :host([unstyled]:not([keep-focus-ring])) [part='base']:focus-visible {
      outline: revert;
    }
  }
`;
