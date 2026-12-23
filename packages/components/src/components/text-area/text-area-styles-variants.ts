import { css } from 'lit';

/** Stylesheet of the text area: variants rules. */
export const textAreaVariantsStyles = css`
      .container.variant-underline {
        border-width: 0;
        border-block-end-width: var(
          --war-text-area-border-width,
          var(--war-textarea-underline-width, 1px)
        );
        border-block-end-style: solid;
        border-block-end-color: var(
          --war-text-area-border-color,
          var(
            --war-textarea-border-color,
            var(--war-color-border, var(--_ta-theme-border))
          )
        );
        border-radius: 0;
        background: transparent;
      }

      .container.variant-borderless {
        border-color: transparent;
        background: transparent;
      }

      :host([data-state~='hovered']) .container:not(.disabled):not(.focused):not(.state-error),
      :host(:state(hovered)) .container:not(.disabled):not(.focused):not(.state-error),
      .container:hover:not(.disabled):not(.focused):not(.state-error) {
        border-color: var(
          --war-text-area-hover-border-color,
          var(
            --war-textarea-hover-border-color,
            var(
              --war-color-on-surface-muted,
              var(--_ta-theme-on-surface-muted)
            )
          )
        );
      }

      .container.variant-underline:hover:not(.disabled):not(.focused):not(.state-error) {
        border-block-end-color: var(
          --war-text-area-hover-border-color,
          var(
            --war-textarea-hover-border-color,
            var(
              --war-color-on-surface-muted,
              var(--_ta-theme-on-surface-muted)
            )
          )
        );
      }

      .container.focused,
      .container.focus-visible,
      .base:has(.textarea:focus-visible) .container {
        border-color: var(
          --war-text-area-focus-border-color,
          var(
            --war-textarea-focus-border-color,
            var(--war-color-primary, var(--_ta-theme-primary))
          )
        );
        outline: var(
            --war-text-area-focus-ring-width,
            var(--war-textarea-focus-ring-width, var(--war-focus-width, 2px))
          )
          solid
          var(
            --war-text-area-focus-ring-color,
            var(
              --war-textarea-focus-ring-color,
              var(
                --war-color-focus-ring,
                var(--_ta-theme-focus-ring)
              )
            )
          );
        outline-offset: var(
          --war-text-area-focus-ring-offset,
          var(--war-textarea-focus-ring-offset, 1px)
        );
      }

      .container.variant-underline.focused {
        border-block-end-width: 2px;
      }

      .container.state-error {
        border-color: var(
          --war-text-area-error-border-color,
          var(
            --war-textarea-error-border-color,
            var(--war-color-danger, var(--_ta-theme-danger))
          )
        );
        box-shadow: inset 0 0 0 1px
          var(
            --war-text-area-error-border-color,
            var(
              --war-textarea-error-border-color,
              var(--war-color-danger, var(--_ta-theme-danger))
            )
          );
      }

      .container.variant-underline.state-error {
        box-shadow: none;
        border-block-end-width: 2px;
      }

      .container.state-warning {
        border-color: var(
          --war-text-area-warning-border-color,
          var(--war-color-warning, var(--_ta-theme-warning))
        );
      }

      .container.state-success {
        border-color: var(
          --war-text-area-success-border-color,
          var(--war-color-success, var(--_ta-theme-success))
        );
      }

      .container.disabled {
        background: var(
          --war-text-area-disabled-bg,
          var(
            --war-textarea-disabled-bg,
            var(--war-color-disabled, var(--_ta-theme-disabled))
          )
        );
        border-color: var(
          --war-text-area-disabled-border-color,
          var(
            --war-textarea-disabled-border-color,
            var(--war-color-border-subtle, var(--_ta-theme-border-subtle))
          )
        );
        opacity: var(--war-opacity-disabled, 0.72);
        cursor: not-allowed;
      }

      .container.readonly {
        background: var(
          --war-text-area-readonly-bg,
          var(
            --war-textarea-readonly-bg,
            var(--war-color-surface-subtle, var(--_ta-theme-surface-subtle))
          )
        );
        border-style: dashed;
      }

      :host([theme='high-contrast']) .base,
      :host([scoped-theme='high-contrast']:not([theme='light']):not([theme='dark'])) .base {
        --war-text-area-border-width: 2px;
        --war-text-area-focus-ring-width: 3px;
        --war-text-area-focus-ring-offset: 2px;
      }

      :host([theme='high-contrast']) .container.disabled,
      :host([scoped-theme='high-contrast']:not([theme='light']):not([theme='dark'])) .container.disabled {
        opacity: 1;
        border-style: dashed;
        border-color: var(--war-color-border, var(--_ta-theme-border));
      }

      :host([theme='high-contrast']) .container.readonly,
      :host([scoped-theme='high-contrast']:not([theme='light']):not([theme='dark'])) .container.readonly {
        border-style: double;
        border-width: 3px;
      }

      :host([theme='high-contrast']) .container.state-warning,
      :host([scoped-theme='high-contrast']:not([theme='light']):not([theme='dark'])) .container.state-warning {
        border-style: dashed;
      }

      :host([data-state~='loading']) .container,
      :host(:state(loading)) .container {
        border-style: dotted;
      }

      .container.placement-inside .label {
        padding-block: var(--war-space-xs, 0.25rem) 0;
        padding-inline: var(--_pad-x);
      }

      .container.placement-floating {
        --_floating-offset: var(
          --war-text-area-floating-offset,
          var(
            --war-textarea-floating-offset,
            calc(
              var(
                  --war-text-area-label-font-size,
                  var(--war-font-size-sm, 0.875rem)
                ) *
                1.45 +
                0.25rem
            )
          )
        );
      }

      .container.placement-floating .label {
        position: absolute;
        inset-block-start: calc(var(--_pad-y) + 0.5rem);
        inset-inline-start: var(--_pad-x);
        z-index: 2;
        max-inline-size: calc(100% - var(--_pad-x) * 2);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        pointer-events: none;
        transform-origin: top left;
        font-size: var(--_font-size, var(--war-font-size-md, 1rem));
        color: var(--war-color-on-surface-muted, GrayText);
      }

      :host(:dir(rtl)) .container.placement-floating .label,
      [part='base'][dir='rtl'] .container.placement-floating .label {
        transform-origin: top right;
      }

      [part='base'][dir='rtl'] ::slotted([data-war-mirror]),
      [part='base'][dir='rtl'] [data-war-mirror] {
        transform: scaleX(-1);
      }
    `;
