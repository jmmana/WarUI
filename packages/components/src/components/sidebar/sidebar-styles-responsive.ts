import { css } from 'lit';

/** Styles (responsive) for WarSidebar. */
export const SIDEBAR_RESPONSIVE_STYLES = css`
  @media print {
    :host {
      position: static;
      block-size: auto;
    }
    nav,
    nav[data-collapsed] {
      position: static;
      inline-size: auto;
      border: 0;
    }
    .tools,
    .toggle,
    .handle,
    .backdrop,
    .bottom,
    .reopen,
    slot[name='promo'] {
      display: none;
    }
    .list {
      overflow: visible;
    }
  }
`;
