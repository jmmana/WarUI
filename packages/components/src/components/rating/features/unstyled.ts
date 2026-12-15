/** Unstyled mode: inherits colour and drops the rounded corners. */
import { css } from 'lit';

export const styles = css`
  .base[data-unstyled] {
    border-radius: 0;
  }
  .base[data-unstyled] .item,
  .base[data-unstyled] .on,
  .base[data-unstyled][data-hovering] .on,
  .base[data-unstyled][data-invalid] .item,
  .base[data-unstyled] .label {
    color: inherit;
  }
  .base[data-unstyled][data-disabled] {
    opacity: 1;
  }
`;
