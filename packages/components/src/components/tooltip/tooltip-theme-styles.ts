import { css } from 'lit';

// ---- Styles ------------------------------------------------------------------

/** Theme, density, focus and unstyled rules; also injected into portalled bubbles. */
export const tooltipThemeStyles = css`
  [part~='tooltip'] {
    --_tip-outline: var(
      --war-tooltip-border-color,
      var(--_tip-severity, var(--war-tooltip-accent, transparent))
    );
    font-family: var(
      --war-tooltip-font-family,
      var(--war-font-family, inherit)
    );
    font-weight: var(--war-tooltip-font-weight, inherit);
    line-height: var(
      --war-tooltip-line-height,
      var(--war-line-height-normal, 1.5)
    );
    font-variant-numeric: var(--war-tooltip-numeric, tabular-nums);
  }
  [part='title'] {
    font-weight: var(
      --war-tooltip-title-weight,
      var(--war-font-weight-semibold, 600)
    );
    color: var(--war-tooltip-title-color, inherit);
  }
  [part~='tooltip'][data-density='spacious'] {
    padding-block: calc(
      var(
          --war-tooltip-padding-block,
          var(--_tip-padding-block, var(--war-space-xs, 0.25rem))
        ) *
        1.5
    );
    padding-inline: calc(
      var(
          --war-tooltip-padding-inline,
          var(--_tip-padding-inline, var(--war-space-sm, 0.5rem))
        ) *
        1.25
    );
  }
  [part~='tooltip'][data-density='compact'] {
    padding-inline: calc(
      var(
          --war-tooltip-padding-inline,
          var(--_tip-padding-inline, var(--war-space-sm, 0.5rem))
        ) *
        0.8
    );
  }
  [part~='tooltip'] button,
  [part='more'],
  [part='field-help'] {
    min-block-size: var(--war-tooltip-min-target-size, 1.5rem);
    min-inline-size: var(--war-tooltip-min-target-size, 1.5rem);
  }
  @media (pointer: coarse) {
    [part~='tooltip'] button,
    [part='more'],
    [part='field-help'] {
      min-block-size: max(var(--war-tooltip-min-target-size, 1.5rem), 2.75rem);
      min-inline-size: max(var(--war-tooltip-min-target-size, 1.5rem), 2.75rem);
    }
  }
  [part~='tooltip']:focus-visible,
  [part~='tooltip'] :focus-visible,
  [part='field-help']:focus-visible {
    outline: var(--war-tooltip-focus-ring-width, 2px) solid
      var(
        --war-tooltip-focus-ring-color,
        var(--war-color-focus-ring, Highlight)
      ) !important;
    outline-offset: 2px !important;
  }
  [part~='tooltip'][data-scheme='high-contrast'] {
    --_tip-variant-surface: var(--war-color-surface, Canvas);
    --_tip-variant-ink: var(--war-color-on-surface, CanvasText);
    --_tip-outline: var(
      --war-tooltip-hc-border-color,
      var(--war-color-on-surface, CanvasText)
    );
    border-width: var(--war-tooltip-hc-border-width, 2px);
    box-shadow: none;
  }
  [part~='tooltip'][data-scheme='high-contrast']:focus-visible,
  [part~='tooltip'][data-scheme='high-contrast'] :focus-visible,
  [part='field-help']:focus-visible {
    outline-width: max(
      3px,
      var(--war-tooltip-focus-ring-width, 2px)
    ) !important;
  }
  [part~='tooltip'][data-unstyled] {
    --_tip-surface: var(--war-tooltip-background, transparent);
    --_tip-ink: var(--war-tooltip-color, currentColor);
    --_tip-outline: var(--war-tooltip-border-color, transparent);
    border-radius: var(--war-tooltip-radius, 0);
    box-shadow: var(--war-tooltip-shadow, none);
  }
  [part='empty'][hidden],
  [part='header'][hidden] {
    display: none;
  }
  :host([data-palette]) [part='trigger'] ::slotted(*) {
    text-decoration: underline dotted;
    text-decoration-color: var(--war-tooltip-trigger-accent, currentColor);
    text-underline-offset: 0.2em;
  }
`;


export // ---- Controller --------------------------------------------------------------

const DISABLED = ':disabled, [aria-disabled="true"]';

export const SELECTED =
  '[aria-selected="true"], [aria-pressed="true"], [aria-checked="true"]';
