import { css } from 'lit';

export const tooltipAppearanceTokens = [
  '--war-tooltip-font-size',
  '--war-tooltip-padding-block',
  '--war-tooltip-padding-inline',
  '--war-tooltip-border-color',
  '--war-tooltip-border-width',
  '--war-tooltip-radius',
  '--war-tooltip-shadow',
  '--war-tooltip-arrow-border-color',
  '--war-tooltip-opacity',
  '--war-tooltip-blur',
  '--war-tooltip-z-index',
  '--war-tooltip-label-height',
  '--war-tooltip-skeleton-inline-size',
  '--war-tooltip-skeleton-block-size',
  '--war-font-size-xs',
  '--war-font-size-md',
  '--war-font-size-lg',
  '--war-color-primary',
  '--war-color-on-primary',
  '--war-color-info',
  '--war-color-success',
  '--war-color-warning',
  '--war-color-danger',
  '--war-space-2xs',
  '--war-space-md',
] as const;

export const tooltipAppearanceStyles = css`
  [part~='tooltip'] {
    --_tip-surface: var(
      --war-tooltip-background,
      var(
        --_tip-variant-surface,
        var(--_tip-provider-background, var(--war-color-on-surface, CanvasText))
      )
    );
    --_tip-ink: var(
      --war-tooltip-color,
      var(
        --_tip-variant-ink,
        var(--_tip-provider-color, var(--war-color-surface, Canvas))
      )
    );
    --_tip-fill: var(--_tip-surface);
    --_tip-outline: var(
      --war-tooltip-border-color,
      var(--_tip-severity, transparent)
    );
    background: var(--_tip-fill);
    color: var(--_tip-ink);
    z-index: var(
      --war-tooltip-z-index,
      var(--_tip-z-index, var(--war-z-tooltip, 1600))
    );
    border: var(--war-tooltip-border-width, 1px) solid var(--_tip-outline);
    border-radius: var(
      --war-tooltip-radius,
      var(--_tip-radius, var(--war-radius-sm, 0.25rem))
    );
    box-shadow: var(--war-tooltip-shadow, none);
    padding-block: var(
      --war-tooltip-padding-block,
      var(--_tip-padding-block, var(--war-space-xs, 0.25rem))
    );
    padding-inline: var(
      --war-tooltip-padding-inline,
      var(--_tip-padding-inline, var(--war-space-sm, 0.5rem))
    );
    font-size: var(
      --war-tooltip-font-size,
      var(--_tip-font, var(--war-font-size-sm, 0.875rem))
    );
    text-align: var(--_tip-align, start);
    text-wrap: balance;
    overflow-wrap: anywhere;
  }
  [part~='tooltip'][data-size='small'] {
    --_tip-font: var(--war-font-size-xs, 0.75rem);
    --_tip-padding-block: var(--war-space-2xs, 0.125rem);
    --_tip-padding-inline: var(--war-space-xs, 0.25rem);
  }
  [part~='tooltip'][data-size='large'] {
    --_tip-font: var(--war-font-size-lg, 1.25rem);
    --_tip-padding-block: var(--war-space-sm, 0.5rem);
    --_tip-padding-inline: var(--war-space-md, 0.75rem);
  }
  [part~='tooltip'][data-density='compact'] {
    padding-block: calc(
      var(
          --war-tooltip-padding-block,
          var(--_tip-padding-block, var(--war-space-xs, 0.25rem))
        ) *
        0.65
    );
  }
  [part~='tooltip'][data-variant='dark'] {
    color-scheme: light;
    --_tip-variant-surface: CanvasText;
    --_tip-variant-ink: Canvas;
  }
  [part~='tooltip'][data-variant='light'] {
    color-scheme: light;
    --_tip-variant-surface: Canvas;
    --_tip-variant-ink: CanvasText;
    --_tip-severity: currentColor;
  }
  [part~='tooltip'][data-variant='brand'] {
    --_tip-variant-surface: var(--war-color-primary, Highlight);
    --_tip-variant-ink: var(--war-color-on-primary, HighlightText);
  }
  [part~='tooltip'][data-variant='label'] {
    --_tip-font: var(--war-font-size-xs, 0.75rem);
    --_tip-padding-block: 0;
    --_tip-radius: 999rem;
    min-block-size: var(--war-tooltip-label-height, 1.5rem);
    align-content: center;
  }
  [part~='tooltip'][data-type='info'] {
    --_tip-severity: var(--war-color-info, currentColor);
  }
  [part~='tooltip'][data-type='success'] {
    --_tip-severity: var(--war-color-success, currentColor);
  }
  [part~='tooltip'][data-type='warning'] {
    --_tip-severity: var(--war-color-warning, currentColor);
  }
  [part~='tooltip'][data-type='error'] {
    --_tip-severity: var(--war-color-danger, currentColor);
  }

  @supports (backdrop-filter: blur(1px)) and
    (background: color-mix(in srgb, Canvas 95%, transparent)) {
    [part~='tooltip'] {
      --_tip-fill: color-mix(
        in srgb,
        var(--_tip-surface)
          calc(
            clamp(0.92, var(--war-tooltip-opacity, var(--_tip-opacity, 1)), 1) *
              100%
          ),
        transparent
      );
      backdrop-filter: blur(var(--war-tooltip-blur, var(--_tip-blur, 0px)));
    }
  }

  [part='arrow'] {
    --_tip-arrow-outline: var(
      --war-tooltip-arrow-border-color,
      var(--_tip-outline)
    );
  }
  [part='arrow']::before,
  [part='arrow']::after {
    background: var(--_tip-fill);
    clip-path: polygon(0 50%, 100% 50%, 50% 100%);
    transform: rotate(var(--_arrow-rotation, 0deg));
  }
  [part='arrow']::after {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--_tip-arrow-outline);
    clip-path: polygon(0 50%, 50% 100%, 100% 50%, 86% 50%, 50% 86%, 14% 50%);
  }
  [part='arrow'][data-shape='diamond']::before,
  [part='arrow'][data-shape='diamond']::after {
    clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%);
  }
  [part='arrow'][data-shape='diamond']::before {
    background: var(--_tip-arrow-outline);
  }
  [part='arrow'][data-shape='diamond']::after {
    inset: min(var(--war-tooltip-border-width, 1px), 25%);
    background: var(--_tip-fill);
  }
  [part~='tooltip'][data-skeleton-enabled] {
    min-inline-size: min(
      var(--war-tooltip-skeleton-inline-size, 9rem),
      var(--_tip-max, var(--war-tooltip-max-width, 22rem)),
      var(--_tip-available, calc(100vw - 16px))
    );
    min-block-size: var(--war-tooltip-skeleton-block-size, 2.25rem);
  }
  [part~='tooltip'][data-skeleton-active] [data-content],
  [part~='tooltip'][data-skeleton-active] [data-error] {
    display: none;
  }
  [part='skeleton'] {
    display: grid;
    gap: 0.25em;
    padding-block: 0.125em;
  }
  [part='skeleton'][hidden] {
    display: none;
  }
  [part='skeleton'] > span {
    display: block;
    block-size: 0.42em;
    inline-size: 90%;
    border-radius: 1em;
    background: currentColor;
    opacity: 0.42;
  }
  [part='skeleton'] > span:last-child {
    inline-size: 62%;
  }

  @media (forced-colors: active) {
    [part~='tooltip'] {
      --_tip-fill: Canvas;
      --_tip-outline: CanvasText;
      background: Canvas;
      color: CanvasText;
      border-color: CanvasText;
      box-shadow: none;
      backdrop-filter: none;
    }
    [part='arrow'] {
      --_tip-arrow-outline: CanvasText;
    }
  }
`;
