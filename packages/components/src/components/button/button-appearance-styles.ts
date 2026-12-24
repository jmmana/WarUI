import { css } from 'lit';
import { styles as forced } from './features/forced-colors.js';
import { styles as unstyled } from './features/unstyled.js';

/** Forced-colors preview and unstyled reset, as published in 2.0.0. */
export const styles = css`
  ${forced}
  ${unstyled}
`;
