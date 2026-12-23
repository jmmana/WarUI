import { css, unsafeCSS } from 'lit';
import { buildThemeTokenCss } from './text-area-theming-helpers.js';

/** Stylesheet of the text area: base rules. */
export const textAreaBaseStyles = css`
      ${unsafeCSS(buildThemeTokenCss())}

      :host {
        display: block;
        inline-size: 100%;
        max-inline-size: 100%;
        color: var(
          --war-text-area-color,
          var(
            --war-textarea-color,
            var(--war-color-on-surface, var(--_ta-theme-on-surface))
          )
        );
        font-family: var(
          --war-text-area-font-family,
          var(--war-font-family, var(--_ta-scale-font-family, system-ui, sans-serif))
        );
      }

      :host([hidden]),
      [hidden] {
        display: none;
      }

      .sr-only {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        margin: -1px;
        padding: 0;
        border: 0;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }

      :host([touch-targets]) .base,
      .base.touch-targets {
        --_control-min: 44px;
        --_field-gap: var(--war-space-sm, 0.5rem);
      }

      .base {
        display: flex;
        flex-direction: column;
        gap: var(
          --war-text-area-gap,
          var(--_field-gap, var(--war-space-xs, 0.25rem))
        );
        inline-size: 100%;
        max-inline-size: 100%;
        --_size-pad-y: var(--war-space-sm, 0.5rem);
        --_size-pad-x: var(--war-space-md, 0.75rem);
        --_density-factor: 1;
        --_pad-y: var(
          --war-text-area-padding-y,
          var(
            --war-textarea-padding-y,
            calc(var(--_size-pad-y) * var(--_density-factor))
          )
        );
        --_pad-x: var(
          --war-text-area-padding-x,
          var(
            --war-textarea-padding-x,
            calc(var(--_size-pad-x) * var(--_density-factor))
          )
        );
        --_control-min: var(
          --war-text-area-control-min-size,
          var(--war-textarea-control-min-size, 24px)
        );
        --_floating-offset: 0px;
      }

      .base.size-sm {
        --_size-pad-y: var(--war-textarea-padding-y-sm, var(--war-space-xs, 0.25rem));
        --_size-pad-x: var(--war-textarea-padding-x-sm, var(--war-space-sm, 0.5rem));
      }

      .base.size-lg {
        --_size-pad-y: var(--war-textarea-padding-y-lg, var(--war-space-md, 0.75rem));
        --_size-pad-x: var(--war-textarea-padding-x-lg, var(--war-space-lg, 1rem));
      }

      .base.density-compact {
        --_density-factor: 0.65;
        --_field-gap: var(--war-space-2xs, 0.125rem);
        --_control-min: var(
          --war-text-area-control-min-size,
          var(--war-textarea-control-min-size, 24px)
        );
      }

      .base.density-comfortable {
        --_density-factor: 1;
        --_field-gap: var(--war-space-xs, 0.25rem);
      }

      .base.density-spacious {
        --_density-factor: 1.5;
        --_field-gap: var(--war-space-sm, 0.5rem);
        --_control-min: var(
          --war-text-area-control-min-size,
          var(--war-textarea-control-min-size, 32px)
        );
      }

      .base.is-fullscreen {
        position: fixed;
        inset: 0;
        z-index: var(--war-z-modal, 1000);
        justify-content: center;
        align-items: stretch;
        padding: var(--war-space-md, 1rem);
        background: var(
          --war-color-backdrop,
          color-mix(in srgb, var(--war-color-on-surface) 45%, transparent)
        );
        overflow-y: auto;
      }

      .base.is-fullscreen .container {
        flex: 1 1 auto;
        min-block-size: 0;
        max-block-size: 100%;
        box-shadow: var(--war-shadow-lg, none);
      }

      .base.is-fullscreen .field-row {
        flex: 1 1 auto;
        min-block-size: 0;
      }

      .base.is-fullscreen .textarea {
        block-size: 100%;
        min-block-size: 12rem;
      }

      .base.fixed-width {
        inline-size: fit-content;
        max-inline-size: 100%;
      }

      .label {
        display: inline-block;
        color: var(
          --war-text-area-label-color,
          var(
            --war-textarea-label-color,
            var(--war-color-on-surface, var(--_ta-theme-on-surface))
          )
        );
        font-family: var(
          --war-text-area-label-font-family,
          var(--war-font-family, var(--_ta-scale-font-family, system-ui, sans-serif))
        );
        font-size: var(
          --war-text-area-label-font-size,
          var(--war-font-size-sm, var(--_ta-scale-font-size-sm, 0.875rem))
        );
        font-weight: var(
          --war-text-area-label-font-weight,
          var(--war-font-weight-semibold, 600)
        );
        line-height: var(--war-line-height-tight, 1.25);
        text-align: start;
        transition:
          transform var(--war-duration-fast, 150ms) ease,
          font-size var(--war-duration-fast, 150ms) ease,
          color var(--war-duration-fast, 150ms) ease;
      }

      .container {
        position: relative;
        display: flex;
        flex-direction: column;
        inline-size: 100%;
        max-inline-size: 100%;
        border: var(
            --war-text-area-border-width,
            var(--war-textarea-border-width, var(--war-border-width, 1px))
          )
          solid
          var(
            --war-text-area-border-color,
            var(
              --war-textarea-border-color,
              var(--war-color-border, var(--_ta-theme-border))
            )
          );
        border-radius: var(
          --war-text-area-radius,
          var(--war-textarea-radius, var(--war-radius-md, 0.5rem))
        );
        background: var(
          --war-text-area-bg,
          var(
            --war-textarea-bg,
            var(--war-color-surface, var(--_ta-theme-surface))
          )
        );
        box-shadow: var(
          --war-text-area-shadow,
          var(--war-elevation-none, none)
        );
        transition:
          border-color var(--war-duration-fast, 150ms) ease,
          background-color var(--war-duration-fast, 150ms) ease,
          box-shadow var(--war-duration-fast, 150ms) ease;
      }

      .container.variant-filled {
        border-color: transparent;
        border-block-end-color: var(
          --war-text-area-border-color,
          var(
            --war-textarea-border-color,
            var(--war-color-border, var(--_ta-theme-border))
          )
        );
        background: var(
          --war-text-area-filled-bg,
          var(
            --war-textarea-filled-bg,
            var(--war-color-surface-subtle, var(--_ta-theme-surface-subtle))
          )
        );
      }
    `;
