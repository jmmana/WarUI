import { css } from 'lit';

/** Core styles for WarCard. */
export const CARD_CORE_STYLES = css`
      :host([data-validation='valid'][hide-when-valid]) {
        display: none !important;
      }
      [part~='validation'] {
        color: var(--war-color-danger, currentColor);
      }
      [part~='validation'] ul {
        margin: 0;
        padding-inline-start: 1.25em;
      }
      :host(:not([data-hydrated])) {
        --war-card-duration: 0s;
      }
      :host([hidden]) {
        display: none !important;
      }
      :host([data-updated]) {
        animation: war-card-updated 0.6s ease-out;
      }
      @keyframes war-card-updated {
        from {
          box-shadow: 0 0 0 3px
            color-mix(in oklch, var(--war-color-primary) 45%, transparent);
        }
        to {
          box-shadow: 0 0 0 3px transparent;
        }
      }
      :host([flush]) article {
        border-width: 0;
      }
      [part='label'] {
        padding: var(--war-card-pad);
        font-weight: var(--war-font-weight-medium, 600);
      }
      :host {
        display: block;
        --war-card-pad: var(--war-card-padding, var(--war-space-md));
        min-width: var(--war-card-min-width, 0);
        max-width: var(--war-card-max-width, none);
        min-height: var(--war-card-min-height, 0);
        max-height: var(--war-card-max-height, none);
      }
      :host([flush]) .region,
      :host([flush]) [part='label'] {
        padding: 0;
      }
      article {
        display: flex;
        flex-direction: column;
        position: relative;
        height: 100%;
        min-width: 0;
        min-height: var(--war-card-min-height, 0);
        max-height: var(--war-card-max-height, none);
        overflow: hidden;
        background: var(
          --war-card-background,
          var(--_surface, var(--war-color-surface))
        );
        border: var(--war-card-border-width, 1px) solid
          var(--war-card-border-color, var(--war-color-border-subtle));
        border-radius: var(
          --war-card-radius,
          var(--_radius, var(--war-radius-md))
        );
        color: var(--war-card-foreground, var(--war-color-on-surface, inherit));
        font-family: var(--war-card-font-family, inherit);
        font-size: var(--war-card-font-size, var(--_d-font, inherit));
      }
      article[data-density='compact'] {
        --war-card-pad: var(--war-card-padding, var(--war-space-sm));
        --_d-font: var(--war-font-size-sm, 0.875rem);
        --_d-gap: var(--war-space-xs, 0.25rem);
      }
      article[data-density='spacious'] {
        --war-card-pad: var(--war-card-padding, var(--war-space-lg));
        --_d-gap: var(--war-space-md, 1rem);
      }
      :host([data-war-theme='high-contrast']) article {
        border: var(--war-card-hc-border-width, 2px) solid
          var(
            --war-card-hc-border-color,
            var(--war-color-on-surface, CanvasText)
          );
        box-shadow: none !important;
      }
      :host([data-war-theme='high-contrast']:focus-visible),
      :host([data-war-theme='high-contrast'][focus-ring='always']:focus) {
        outline-width: max(4px, var(--war-card-focus-ring-width, 2px));
      }
      article[data-media='start'],
      article[data-media='end'] {
        flex-direction: row;
      }
      article[data-nested] {
        background: var(
          --war-card-nested-background,
          var(--war-card-background, var(--_surface, var(--war-color-surface)))
        );
      }
      .content {
        display: flex;
        flex: 1 1 0;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
      }
      [part~='media'] {
        position: relative;
        overflow: hidden;
        flex: none;
        aspect-ratio: var(--war-card-media-ratio, auto);
      }
      article[data-media='start'] [part~='media'],
      article[data-media='end'] [part~='media'] {
        width: var(--_media-w, 33%);
        aspect-ratio: auto;
      }
      ::slotted([slot='media']),
      [part~='media-item'] {
        display: block;
        width: 100%;
        height: 100%;
        max-height: var(--war-card-media-max-height, 24rem);
        object-fit: var(--_fit, var(--war-card-media-fit, cover));
        object-position: var(--_position, 50% 50%);
      }
      [part~='media-placeholder'] {
        position: absolute;
        inset: 0;
        min-height: 4rem;
        background: var(--war-color-border-subtle);
      }
      [part~='media-placeholder'][data-pending] {
        animation: pulse 1.2s ease-in-out infinite;
      }
      [part~='media'][data-state='loaded'] [part~='media-placeholder'] {
        display: none;
      }
      [part~='media'][data-state='error'] [part~='media-item'] {
        visibility: hidden;
      }
      [part~='leading'] {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: var(--war-card-leading-size, var(--_lead, 2.5rem));
        height: var(--war-card-leading-size, var(--_lead, 2.5rem));
        max-width: 40%;
        overflow: hidden;
        border-radius: var(--war-radius-full);
        background: var(--war-color-border-subtle);
        color: var(--war-color-on-surface);
        font-size: calc(
          var(--war-card-leading-size, var(--_lead, 2.5rem)) * 0.45
        );
        line-height: 1;
      }
      [part~='leading'] img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .head[data-leading] {
        align-items: center;
      }
      [part~='title'],
      [part~='subtitle'],
      [part~='meta'],
      [part~='header'],
      [part~='body'],
      [part~='footer'] {
        unicode-bidi: isolate;
      }
      [part~='header'] {
        text-align: var(--_ta-header, start);
      }
      [part~='body'] {
        text-align: var(--_ta-body, start);
      }
      [part~='footer'] {
        text-align: var(--_ta-footer, start);
      }
      .clamp {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: var(--_lines);
        line-clamp: var(--_lines);
        overflow: hidden;
        overflow-wrap: break-word;
        word-break: normal;
        hyphens: manual;
      }
      .text[data-columns] {
        column-count: var(--_cols);
        column-width: var(--war-card-column-min-width, 14rem);
        column-gap: var(--_col-gap, var(--war-space-md));
      }
      [part~='clamp-toggle'] {
        margin-block-start: var(--war-space-xs);
        padding: 0;
        font: inherit;
        font-size: var(--war-font-size-sm);
        color: var(--war-color-primary);
        background: none;
        border: 0;
        cursor: pointer;
        text-decoration: underline;
      }
      .region[data-scroll] {
        flex: 0 1 auto;
        min-height: 0;
        max-height: var(--_max-body, none);
        overflow: auto;
      }
      .region[data-scroll]:focus-visible {
        outline: 2px solid
          var(--war-card-focus-ring-color, var(--war-color-primary));
        outline-offset: -2px;
      }
      .region[data-valign] {
        flex: 1 1 auto;
        display: flex;
        flex-direction: column;
        justify-content: var(--_valign);
      }
      @media print {
        .text[data-columns] {
          column-count: 1;
          column-width: auto;
        }
      }
      .region {
        padding: var(--war-card-pad);
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .region[data-divider] {
        border-block-start: var(--war-card-divider-width, 1px) solid
          var(--war-card-divider-color, var(--war-color-border-subtle));
      }
`;
