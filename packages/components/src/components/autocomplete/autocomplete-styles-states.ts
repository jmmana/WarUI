import { css } from 'lit';

/** States styles for WarAutocomplete. */
export const AUTOCOMPLETE_STATES_STYLES = css`
      @layer war.components {
        [part='status'] {
          position: absolute;
          inline-size: 1px;
          block-size: 1px;
          overflow: hidden;
          clip-path: inset(50%);
          white-space: nowrap;
        }
      }
`;
