import { css } from 'lit';
import { toneStyles } from '../../base/variants.js';
import { getVisualStyles } from './toggle-button-visual-styles.js';

/** Styles of the toggle button: tones, visual variants and states. */
export const toggleButtonStyles = css`
      :host {
        display: inline-block;
        --war-toggle-button-fill: var(--war-color-primary);
        --war-toggle-button-text: var(--war-color-on-primary);
        --war-toggle-button-stroke: var(--war-color-primary);
      }
      [part~='base'] {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--war-togg-gap, var(--war-space-xs));
        min-block-size: var(--war-togg-height, var(--war-control-block-size));
        padding-inline: var(
          --war-togg-padding-inline,
          var(--war-control-padding-inline)
        );
        border: var(--war-border-width) solid
          var(
            --war-togg-border-color,
            var(--war-toggle-button-border, var(--war-toggle-button-stroke))
          );
        border-radius: var(
          --war-togg-radius,
          var(--war-toggle-button-radius, var(--war-radius-md))
        );
        inline-size: var(--war-toggle-button-inline-size, auto);
        background: var(--war-togg-bg, var(--war-color-surface));
        color: var(--war-togg-color, var(--war-toggle-button-stroke));
        font: inherit;
        font-family: var(
          --war-togg-font-family,
          system-ui,
          -apple-system,
          'Segoe UI',
          'Noto Sans',
          'Noto Sans Arabic',
          'Noto Sans Hebrew',
          'Noto Sans CJK SC',
          'Noto Sans Devanagari',
          sans-serif
        );
        font-weight: var(
          --war-togg-font-weight,
          var(--war-font-weight-semibold)
        );
        cursor: pointer;
      }
      [part~='base'][aria-pressed='true'] {
        background: var(
          --war-togg-pressed-bg,
          var(--war-toggle-button-background, var(--war-toggle-button-fill))
        );
        color: var(
          --war-togg-pressed-color,
          var(--war-toggle-button-foreground, var(--war-toggle-button-text))
        );
      }
      [part~='base'][aria-readonly='true'] {
        cursor: default;
      }
      [part~='base'][aria-disabled='true'] {
        background-color: var(--war-color-disabled);
        color: var(--war-color-on-disabled);
        cursor: default;
      }
      [part='start'],
      [part='end'] {
        display: contents;
      }
      :host([size='xs']) [part~='base'],
      :host([size='sm']) [part~='base'] {
        font-size: var(--war-font-size-sm);
      }
      :host([size='lg']) [part~='base'],
      :host([size='xl']) [part~='base'] {
        font-size: var(--war-font-size-lg);
        min-block-size: calc(
          var(--war-control-block-size) + var(--war-space-sm)
        );
      }
      :host([shape='square']) [part~='base'] {
        border-radius: 0;
      }
      :host([shape='pill']) [part~='base'] {
        border-radius: 999px;
      }
      :host([shape='circle']) [part~='base'] {
        border-radius: 50%;
        aspect-ratio: 1;
        padding-inline: var(--war-space-xs);
      }
      [part='label'] {
        unicode-bidi: isolate;
        line-height: var(--war-togg-line-height, 1.4);
        min-inline-size: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      :host([wrap-label]) [part='label'] {
        white-space: normal;
        overflow-wrap: anywhere;
        text-align: center;
      }
      :host {
        max-inline-size: 100%;
      }
      [part='icon'],
      [part='indicator'],
      [part='shortcut'] {
        flex: none;
      }
      [part~='base'] {
        transition:
          background-color var(--_td, 150ms),
          border-color var(--_td, 150ms),
          color var(--_td, 150ms),
          box-shadow var(--_td, 150ms);
        user-select: none;
        -webkit-user-select: none;
        touch-action: manipulation;
        -webkit-tap-highlight-color: transparent;
        line-height: 1;
      }
      [part~='base']:hover:not([aria-disabled='true']) {
        box-shadow: inset 0 0 0 999px
          color-mix(in srgb, currentColor 10%, transparent);
      }
      [part~='base']:active:not([aria-disabled='true']) {
        box-shadow: inset 0 0 0 999px
          color-mix(in srgb, currentColor 20%, transparent);
      }
      :host([density='compact']) [part~='base'] {
        padding-inline: var(--war-space-sm);
        min-block-size: calc(
          var(--war-control-block-size) - var(--war-space-xs)
        );
      }
      :host([density='spacious']) [part~='base'] {
        padding-inline: calc(
          var(--war-control-padding-inline) + var(--war-space-sm)
        );
      }
      :host {
        vertical-align: middle;
      }
      [part='icon'],
      [part='badge'],
      [part='indicator'],
      [part='shortcut'],
      [part='spinner'] {
        display: inline-flex;
        align-items: center;
        align-self: center;
      }
      @media (prefers-reduced-motion: reduce) {
        :host(:not([respect-reduced-motion='false'])) [part~='base'] {
          transition: none;
        }
      }
      [part~='base']:focus-visible {
        outline: var(
            --war-togg-focus-ring-width,
            var(--war-focus-ring-width, 2px)
          )
          solid
          var(
            --war-togg-focus-ring-color,
            var(--war-color-focus-ring, currentColor)
          );
        outline-offset: 2px;
      }
      [part~='base']:focus:not(:focus-visible) {
        outline: none;
      }
      .sr {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      @media (pointer: coarse) {
        [part~='base'] {
          min-inline-size: 2.75rem;
          min-block-size: 2.75rem;
        }
      }
      @media (forced-colors: active) {
        [part~='base'] {
          border: 2px solid ButtonText;
          background: ButtonFace;
          color: ButtonText;
          forced-color-adjust: none;
        }
        [part~='base']:hover:not([aria-disabled='true']) {
          border-color: Highlight;
        }
        [part~='base'][aria-pressed='true'] {
          background: Highlight;
          color: HighlightText;
          border-style: double;
          border-width: 4px;
        }
        [part~='base'][aria-disabled='true'] {
          color: GrayText;
          border-color: GrayText;
          border-style: dashed;
        }
        [part~='base']:focus-visible {
          outline: 3px solid Highlight;
          outline-offset: 3px;
        }
      }
      [part='indicator'][data-kind='dot']::before {
        content: '';
        display: inline-block;
        inline-size: 0.5em;
        block-size: 0.5em;
        border-radius: 50%;
        background: currentColor;
      }
      [part='indicator'][data-kind='check']::before {
        content: '\\2713';
      }
      ${toneStyles('toggle-button')}
      ${getVisualStyles()}
    `;
