import { css } from 'lit';
import { unsafeCSS } from 'lit';
import { buildCopyThemeCss } from './copy-theming.js';
import { toneStyles } from '../../base/variants.js';
import { getGhostRules } from './copy-button-constants.js';

/** Core styles for WarCopyButton. */
export const COPY_BUTTON_CORE_STYLES = css`
  ${unsafeCSS(buildCopyThemeCss())}
  :host {
    display: inline-block;
    --war-copy-button-fill: var(--war-color-primary, var(--_war-cb-primary));
    --war-copy-button-text: var(
      --war-color-on-primary,
      var(--_war-cb-on-primary)
    );
    --war-copy-button-stroke: var(--war-color-primary, var(--_war-cb-primary));
    font-family: var(--war-copy-button-font-family, var(--war-font-family));
    font-variant-numeric: var(--war-copy-button-numeric, tabular-nums);
  }
  [part='base'] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--war-copy-button-gap, var(--war-space-xs));
    min-block-size: var(
      --war-copy-button-min-block-size,
      var(--war-control-block-size)
    );
    padding-inline: var(
      --war-copy-button-padding-inline,
      var(--war-control-padding-inline)
    );
    padding-block: var(--war-copy-button-padding-block, var(--war-space-xs));
    border: var(--war-copy-button-border-width, var(--war-border-width)) solid
      var(--war-copy-button-border, var(--war-copy-button-stroke));
    border-radius: var(--war-copy-button-radius, var(--war-radius-md));
    background: var(--war-copy-button-background, var(--war-copy-button-fill));
    color: var(--war-copy-button-foreground, var(--war-copy-button-text));
    box-shadow: var(--war-copy-button-shadow, var(--war-elevation-none, none));
    font-family: var(--war-copy-button-font-family, inherit);
    font-size: var(--war-copy-button-font-size, inherit);
    font-weight: var(
      --war-copy-button-font-weight,
      var(--war-font-weight-semibold)
    );
    line-height: var(
      --war-copy-button-line-height,
      var(--war-line-height-normal)
    );
    font-variant-numeric: var(--war-copy-button-numeric, tabular-nums);
    cursor: pointer;
  }
  [part='base']:focus-visible {
    outline: var(--war-focus-ring-width, var(--war-focus-width)) solid
      var(
        --war-focus-ring-color,
        var(--war-color-focus-ring, var(--_war-cb-focus-ring))
      );
    outline-offset: var(--war-focus-ring-offset, 2px);
  }
  :host([writing-mode='vertical-rl']) [part='base'] {
    writing-mode: vertical-rl;
  }
  :host([writing-mode='vertical-lr']) [part='base'] {
    writing-mode: vertical-lr;
  }
  :host([writing-mode='vertical-rl']) [part='label'],
  :host([writing-mode='vertical-lr']) [part='label'] {
    text-orientation: mixed;
  }
  [part='label'][data-bidi='isolate'],
  [part='preview'][data-bidi='isolate'],
  [part='count'] {
    unicode-bidi: isolate;
  }
  [part='label'][data-bidi='plaintext'],
  [part='preview'][data-bidi='plaintext'] {
    unicode-bidi: plaintext;
  }
  [part='base'][dir='rtl'] ::slotted([data-war-mirror]),
  [part='base'][dir='rtl'] [part='copy-icon'] {
    transform: scaleX(-1);
  }
  [part='start'],
  [part='end'] {
    display: contents;
  }
  :host([icon-only]) [part='base'] {
    min-inline-size: var(--war-control-block-size);
    padding-inline: var(--war-space-xs);
  }
  :host([size='xs']) [part='base'] {
    font-size: var(
      --war-copy-button-font-size,
      var(--war-font-size-xs, 0.75rem)
    );
    min-block-size: calc(var(--war-control-block-size) * 0.75);
    padding-inline: var(--war-space-xs);
  }
  :host([size='sm']) [part='base'] {
    font-size: var(--war-copy-button-font-size, var(--war-font-size-sm));
  }
  :host([size='lg']) [part='base'] {
    font-size: var(--war-copy-button-font-size, var(--war-font-size-lg));
    min-block-size: calc(var(--war-control-block-size) + var(--war-space-sm));
  }
  :host([size='xl']) [part='base'] {
    font-size: var(
      --war-copy-button-font-size,
      var(--war-font-size-xl, 1.25rem)
    );
    min-block-size: calc(
      var(--war-control-block-size) + var(--war-space-md, 1rem)
    );
  }
  :host([data-density='compact']) {
    --war-copy-button-padding-inline: var(--war-space-sm, 0.5rem);
    --war-copy-button-padding-block: var(--war-space-2xs, 0.125rem);
    --war-copy-button-gap: var(--war-space-2xs, 0.125rem);
  }
  :host([data-density='comfortable']) {
    --war-copy-button-padding-inline: var(
      --war-control-padding-inline,
      var(--war-space-md)
    );
    --war-copy-button-padding-block: var(--war-space-xs);
    --war-copy-button-gap: var(--war-space-xs);
  }
  :host([data-density='spacious']) {
    --war-copy-button-padding-inline: var(--war-space-lg, 1rem);
    --war-copy-button-padding-block: var(--war-space-sm, 0.5rem);
    --war-copy-button-gap: var(--war-space-sm, 0.5rem);
  }
  [part='label'] {
    min-inline-size: 0;
    overflow-wrap: anywhere;
    text-align: center;
    font-variant-numeric: var(--war-copy-button-numeric, tabular-nums);
  }
  [part='hint'] {
    flex: none;
    box-sizing: border-box;
    max-inline-size: var(--war-copy-button-hint-max-size, 8ch);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 0.8em;
    font-weight: normal;
    opacity: 0.8;
  }
  [part='copy-icon'],
  [part='error-icon'] {
    display: inline-flex;
    flex: none;
    inline-size: 1em;
    block-size: 1em;
  }
  [part='copy-icon'] svg,
  [part='error-icon'] svg {
    inline-size: 100%;
    block-size: 100%;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  ${toneStyles('copy-button', (color) => `var(--_war-cb-${color})`)}
  ${unsafeCSS(getGhostRules())}
      :host([data-war-theme='high-contrast']),
      :host([data-theme='high-contrast']),
      :host(:state(theme-high-contrast)) {
    --war-copy-button-border-width: calc(var(--war-border-width, 1px) * 2);
    --war-focus-ring-width: calc(var(--war-focus-width, 2px) * 2);
  }
  :host([data-war-theme='high-contrast']) [part='base'],
  :host([data-theme='high-contrast']) [part='base'],
  :host(:state(theme-high-contrast)) [part='base'] {
    border-color: var(
      --war-copy-button-border,
      var(--war-color-border, var(--_war-cb-border))
    );
  }
  :host([data-war-theme='high-contrast'][data-state~='error']) [part='base'],
  :host([data-war-theme='high-contrast'][tone='danger']) [part='base'],
  :host([data-war-theme='high-contrast'][tone='warning']) [part='base'],
  :host(:state(theme-high-contrast)[data-state~='error']) [part='base'] {
    background-image: repeating-linear-gradient(
      135deg,
      transparent 0 0.25rem,
      color-mix(in srgb, var(--war-copy-button-text) 25%, transparent) 0.25rem
        0.5rem
    );
  }
  :host([data-state~='selected']) [part='base'],
  :host(:state(selected)) [part='base'] {
    box-shadow: var(
      --war-copy-button-shadow,
      0 0 0 var(--war-focus-width, 2px)
        var(--war-color-focus-ring, var(--_war-cb-focus-ring))
    );
  }
  :host([shape='circle']) [part='base'],
  :host([shape='pill']) [part='base'] {
    border-radius: var(--war-copy-button-radius, 9999px);
  }
  :host([shape='circle'][icon-only]) [part='base'] {
    aspect-ratio: 1;
    padding-inline: 0;
  }
  :host([shape='square']) [part='base'] {
    border-radius: var(--war-copy-button-radius, 0);
  }
  @media (pointer: coarse) {
    :host(:not([inline])) [part='base'] {
      min-block-size: 44px;
      min-inline-size: 44px;
    }
  }
  :host([inline]) {
    display: inline;
    vertical-align: baseline;
  }
  :host([inline]) [part='base'],
  :host([inline][size]) [part='base'] {
    display: inline-flex;
    vertical-align: baseline;
    min-block-size: 0;
    padding-inline: 0.25em;
    font-size: inherit;
    line-height: inherit;
  }
`;
