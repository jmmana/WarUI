import { css } from 'lit';

/** Layout styles for WarDataList. */
export const DATA_LIST_LAYOUT_STYLES = css`
      .divider {
        block-size: 1px;
        background: var(--war-color-outline-variant, var(--war-color-outline));
      }
      .divider.custom {
        block-size: auto;
        background: none;
      }
      .skeleton {
        display: flex;
        align-items: center;
        gap: var(--war-datalist-gap, var(--_gap));
        padding: var(--war-datalist-item-padding, var(--_pad));
      }
      .bone {
        display: block;
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(
          --war-color-surface-variant,
          var(--war-color-outline-variant)
        );
        animation: pulse 1.2s ease-in-out infinite;
      }
      .avatar-bone {
        inline-size: 2rem;
        block-size: 2rem;
        border-radius: 50%;
      }
      .skeleton.line .avatar-bone {
        display: none;
      }
      .skeleton.card {
        flex-direction: column;
        align-items: stretch;
      }
      .skeleton.card .avatar-bone {
        inline-size: 100%;
        border-radius: var(--war-radius-sm, 0.25rem);
        block-size: 6rem;
      }
      .line-bone {
        flex: 1;
        block-size: 1rem;
      }
      @keyframes pulse {
        50% {
          opacity: 0.5;
        }
      }
      .slot.body {
        flex: 1;
        min-inline-size: 0;
      }
      .slot.title {
        font-weight: 600;
      }
      .slot.subtitle,
      .slot.meta {
        color: var(--war-color-on-surface-variant, var(--war-color-on-surface));
        font-size: 0.875em;
      }
      .slot.actions {
        display: flex;
        gap: 0.25rem;
      }
      .media {
        overflow: hidden;
      }
      .media-img {
        inline-size: 100%;
        block-size: 100%;
        object-fit: cover;
      }
      .avatar-img {
        inline-size: 2.5rem;
        block-size: 2.5rem;
        border-radius: 50%;
        object-fit: cover;
      }
      .item.animated {
        animation: arrive var(--_dur, 200ms) var(--_ease, ease);
      }
      .toggle {
        display: flex;
        gap: 0.25rem;
      }
      .item[data-selected='true'] {
        background: var(
          --war-color-primary-container,
          var(--war-color-surface-variant)
        );
      }
      .item[aria-disabled='true'] {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .selectall,
      .selection-bar {
        display: flex;
        align-items: center;
        gap: var(--war-datalist-gap, var(--_gap));
        padding: var(--war-datalist-item-padding, var(--_pad));
      }
      .selection-bar.sticky {
        position: sticky;
        inset-block-start: 0;
        z-index: 3;
        background: var(--war-color-surface);
      }
      .swipe {
        display: flex;
        gap: 0.25rem;
      }
      .description {
        display: block;
      }
      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
      .changed {
        animation: arrive 160ms ease-out;
      }
      @keyframes arrive {
        from {
          opacity: 0.5;
          transform: translateY(0.25rem);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .changed,
        .item.animated,
        .bone {
          animation: none;
        }
      }
`;
