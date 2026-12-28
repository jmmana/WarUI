import { css } from 'lit';

/** Status line and divider room, needed by the first picture. */
export const mdCoreStyles = css`
  .divider {
    flex: 0 0 auto;
    inline-size: 6px;
  }
  .panes[data-layout='stacked'] > .divider {
    inline-size: auto;
    block-size: 6px;
  }
  .status {
    padding: 0.125rem 0.5rem;
    color: var(--_muted);
    font-size: 0.75rem;
  }
`;
