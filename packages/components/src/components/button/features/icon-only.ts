/** Icon-only buttons (`icon-only`): a square target around the icon; needs an accessible name. */
import { css } from 'lit';

export const styles = css`
  @layer war.components {
    :host([icon-only]) [part='base'] {
      min-inline-size: max(
        24px,
        var(--war-button-min-height, var(--war-control-block-size))
      );
      padding-inline: var(--war-space-xs);
    }
  }
`;
