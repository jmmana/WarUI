/** Skin options of the dial: action shape, alignment and `unstyled`. */
import { css } from 'lit';

export const styles = css`
  :host([action-shape='rounded']) [part~='action'] {
    border-radius: var(--war-radius-md);
  }
  :host([action-shape='square']) [part~='action'] {
    border-radius: 0;
  }
  :host([align='start']) [part~='actions'] {
    align-items: flex-start;
  }
  :host([align='center']) [part~='actions'] {
    align-items: center;
  }
  :host([align='end']) [part~='actions'] {
    align-items: flex-end;
  }
  :host([unstyled]) [part~='base'],
  :host([unstyled]) [part~='action'] {
    all: unset;
    cursor: pointer;
  }
`;
