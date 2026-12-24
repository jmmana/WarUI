import { css, type CSSResult } from 'lit';

/** The styles every button needs: solid primary, medium size, focus, disabled and forced colours. */
export const buttonStyles: CSSResult = css`
  :host {
    display: inline-block;
    flex-shrink: 0;
    --war-button-fill: var(--war-color-primary);
    --war-button-text: var(--war-color-on-primary);
    --war-button-stroke: var(--war-color-primary);
    --war-button-hover-opacity: 0.08;
  }

  [part='base'] {
    position: relative;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--war-button-gap, var(--war-space-xs));
    max-inline-size: 100%;
    min-inline-size: max(24px, var(--war-button-min-width, 0px));
    min-block-size: max(
      24px,
      var(--war-button-min-height, var(--war-control-block-size))
    );
    padding-inline: var(
      --war-button-padding-inline,
      var(--war-control-padding-inline)
    );
    padding-block: var(--war-button-padding-block, var(--war-space-2xs));
    border: var(--war-button-border-width, var(--war-border-width)) solid
      var(--war-button-border, var(--_btn-border, var(--war-button-stroke)));
    border-radius: var(--war-button-radius, var(--war-radius-md));
    background-color: var(
      --war-button-background,
      var(--_btn-bg, var(--war-button-fill))
    );
    background-image: var(
      --war-button-background-image,
      var(--_btn-bg-image, none)
    );
    color: var(--war-button-foreground, var(--_btn-fg, var(--war-button-text)));
    box-shadow: var(--war-button-shadow, var(--_btn-shadow, none));
    font-family: var(--war-button-font-family, inherit);
    font-size: var(--war-button-font-size, inherit);
    font-weight: var(--war-button-font-weight, var(--war-font-weight-semibold));
    line-height: inherit;
    text-decoration: none;
    cursor: pointer;
    transition:
      transform
        var(--war-button-transition-duration, var(--war-duration-fast, 120ms))
        var(
          --war-button-transition-easing,
          var(--war-easing-standard, ease-in-out)
        ),
      opacity
        var(--war-button-transition-duration, var(--war-duration-fast, 120ms))
        var(
          --war-button-transition-easing,
          var(--war-easing-standard, ease-in-out)
        );
  }

  [part='base']::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: currentColor;
    opacity: 0;
    pointer-events: none;
    transition: opacity
      var(--war-button-transition-duration, var(--war-duration-fast, 120ms))
      var(
        --war-button-transition-easing,
        var(--war-easing-standard, ease-in-out)
      );
  }

  [part='base']:focus-visible,
  [part='base'][data-forced-state='focus'] {
    outline: var(--war-button-focus-ring-width, var(--war-focus-width)) solid
      var(--war-button-focus-ring-color, var(--war-color-focus-ring));
    outline-offset: var(--war-button-focus-ring-offset, 2px);
  }

  [part='start'],
  [part='end'] {
    display: contents;
  }

  [part='start'] ::slotted(*),
  [part='end'] ::slotted(*) {
    inline-size: var(
      --war-button-icon-size,
      var(--_btn-size-icon-size, 1.125rem)
    );
    block-size: var(
      --war-button-icon-size,
      var(--_btn-size-icon-size, 1.125rem)
    );
    font-size: var(
      --war-button-icon-size,
      var(--_btn-size-icon-size, 1.125rem)
    );
    line-height: 1;
    flex-shrink: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }

  [part='label'][data-isolate],
  [part='badge'] {
    unicode-bidi: isolate;
  }

  [part='label'] {
    min-inline-size: var(--war-button-label-min-size, 0);
    overflow: var(--war-button-label-overflow, visible);
    text-overflow: var(--war-button-label-text-overflow, clip);
    white-space: var(--war-button-label-white-space, normal);
    overflow-wrap: anywhere;
  }

  [part='base'][data-size='md'] {
    --_btn-size-height: var(--war-control-block-size, 2.25rem);
    --_btn-size-padding-inline: 0.75rem;
    --_btn-size-font-size: 1rem;
    --_btn-size-icon-size: 1.125rem;
    --_btn-size-gap: 0.5rem;
  }

  [part='base'][data-density='comfortable'] {
    --_btn-density-height-delta: 0rem;
    --_btn-density-gap-delta: 0rem;
    --war-button-density-scale: 1;
  }

  :host [part='base']:not([data-variant='link']) {
    min-block-size: calc(
      var(
          --war-button-height,
          var(
            --war-button-min-height,
            var(--_btn-size-height, var(--war-control-block-size))
          )
        ) +
        var(--_btn-density-height-delta, 0rem)
    );
    block-size: var(--war-button-height, auto);
    padding-inline: var(
      --war-button-padding-inline,
      var(--_btn-size-padding-inline, var(--war-control-padding-inline))
    );
    font-size: var(--war-button-font-size, var(--_btn-size-font-size, inherit));
    gap: calc(
      var(--war-button-gap, var(--_btn-size-gap, var(--war-space-xs))) +
        var(--_btn-density-gap-delta, 0rem)
    );
    max-inline-size: min(100%, var(--war-button-max-width, 100%));
  }

  [part='base'][data-intent='primary'] {
    --_btn-color: var(--war-color-primary);
    --_btn-on: var(--war-color-on-primary);
    --_btn-soft-bg: var(--war-color-primary-container);
    --_btn-soft-fg: var(--war-color-on-primary-container);
  }

  [part='base'][data-variant='solid'] {
    --_btn-bg: var(--_btn-color);
    --_btn-fg: var(--_btn-on);
    --_btn-border: var(--_btn-custom-border, var(--_btn-color));
  }

  @media (hover: hover) {
    [part='base']:hover:not([aria-disabled='true'])::before {
      opacity: var(--war-button-hover-opacity, 0.08);
    }
  }

  [part='base'][data-forced-state='hover']:not([aria-disabled='true'])::before {
    opacity: var(--war-button-hover-opacity, 0.08);
  }

  [part='base']:active:not([aria-disabled='true'])::before,
  [part='base'][data-forced-state='active']:not(
      [aria-disabled='true']
    )::before {
    opacity: var(--war-button-active-opacity, 0.14);
  }

  @media (prefers-reduced-motion: reduce) {
    [part='base'],
    [part='base']::before {
      transition: none;
    }

    [part='base'][data-attention] {
      animation: none;
    }
  }

  [part='base'][aria-disabled='true']:not([aria-busy='true']) {
    background-color: var(--war-color-disabled);
    background-image: none;
    color: var(--war-color-on-disabled);
    border-color: var(--war-color-border-subtle);
    box-shadow: none;
    cursor: default;
  }

  [part='spinner'] {
    inline-size: var(
      --war-button-icon-size,
      var(--_btn-size-icon-size, var(--war-space-lg))
    );
    block-size: var(
      --war-button-icon-size,
      var(--_btn-size-icon-size, var(--war-space-lg))
    );
  }

  [part='label'][data-hidden] {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    white-space: nowrap;
    clip-path: inset(50%);
  }

  @media (forced-colors: active) {
    [part='base'] {
      forced-color-adjust: auto;
      background-color: ButtonFace;
      background-image: none;
      color: ButtonText;
      border: var(--war-button-border-width, 1px) solid ButtonText;
      box-shadow: none;
    }

    [part='base'][data-dashed] {
      border-style: dashed;
    }

    [part='base'][data-variant='link'] {
      background-color: transparent;
      border-color: transparent;
      color: LinkText;
    }

    [part='base'][aria-pressed='true'] {
      background-color: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }

    [part='base'][aria-disabled='true']:not([aria-busy='true']) {
      background-color: ButtonFace;
      color: GrayText;
      border-color: GrayText;
    }

    [part='base']:focus-visible,
    [part='base'][data-forced-state='focus'] {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
  }

  [part='base']:active:not([aria-disabled='true']) {
    transform: scale(var(--war-button-press-scale, 1));
  }

  [part='text'] {
    display: inline-flex;
    flex-direction: column;
    align-items: flex-start;
    min-inline-size: 0;
  }

  .sr-only {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
