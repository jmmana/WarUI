import { css, unsafeCSS } from 'lit';
import { themes } from '@warlockcode/warui-themes';
import { toneStyles } from '../../base/variants.js';

const colorDefaults = (theme: keyof typeof themes) =>
  Object.entries(themes[theme])
    .map(([key, value]) => `--collapse-default-${key}: ${value};`)
    .join('\n');

const explicitColors = (theme: keyof typeof themes) =>
  Object.keys(themes[theme])
    .map((key) => `--war-color-${key}: var(--collapse-default-${key});`)
    .join('\n');

// A theme inherited from the nearest data-theme region, used only without an own theme.
const scopedRules = () =>
  (['light', 'dark', 'high-contrast'] as const)
    .map((name) => {
      const tokens = `${colorDefaults(name)}\n${explicitColors(name)}`;
      const scheme = name === 'light' ? 'light' : 'dark';
      const extra =
        name === 'high-contrast'
          ? '--collapse-border-width: 2px; --collapse-focus-width: 3px;'
          : '';
      return `:host([scoped-theme='${name}']:not([theme])) { color-scheme: ${scheme}; ${tokens} ${extra} }`;
    })
    .join('\n') +
  `\n:host([scoped-theme='auto']:not([theme])) { color-scheme: light dark; ${explicitColors('light')} }`;

export const collapseStyles = [
  css`
    :host {
      ${unsafeCSS(colorDefaults('light'))}
      --war-collapse-tone-fill: initial;
      --war-collapse-tone-text: initial;
      --war-collapse-tone-stroke: initial;
      --collapse-font-scale: 1;
      --collapse-border-width: var(--war-border-width, 1px);
      --collapse-focus-width: var(--war-focus-width, 2px);
      --collapse-accent: initial;
      --collapse-size: var(--war-font-size-md, 1rem);
      --collapse-radius: var(--war-radius-md, 0.5rem);
      display: block;
      color: var(
        --war-collapse-panel-text,
        var(--war-color-on-surface, var(--collapse-default-on-surface))
      );
      font-family: var(
        --war-collapse-font-family,
        var(--war-font-family, system-ui, sans-serif)
      );
      font-size: calc(
        var(
            --war-collapse-font-size,
            var(--collapse-size, var(--war-font-size-md, 1rem))
          ) *
          var(--collapse-font-scale, 1)
      );
      font-variant-numeric: var(--war-collapse-font-numeric, tabular-nums);
      line-height: var(
        --war-collapse-line-height,
        var(--war-line-height-normal, 1.5)
      );
    }

    @media (prefers-color-scheme: dark) {
      :host {
        ${unsafeCSS(colorDefaults('dark'))}
      }
    }
    :host([theme='auto']) {
      color-scheme: light dark;
      ${unsafeCSS(explicitColors('light'))}
    }
    :host([theme='light']) {
      color-scheme: light;
      ${unsafeCSS(colorDefaults('light'))}
      ${unsafeCSS(explicitColors('light'))}
    }
    :host([theme='dark']) {
      color-scheme: dark;
      ${unsafeCSS(colorDefaults('dark'))}
      ${unsafeCSS(explicitColors('dark'))}
    }
    :host([theme='high-contrast']) {
      color-scheme: dark;
      ${unsafeCSS(colorDefaults('high-contrast'))}
      ${unsafeCSS(explicitColors('high-contrast'))}
      --collapse-border-width: 2px;
      --collapse-focus-width: 3px;
    }

    ${unsafeCSS(scopedRules())}

    :host([size='xs']) {
      --collapse-size: var(--war-font-size-xs, 0.75rem);
    }
    :host([size='sm']) {
      --collapse-size: var(--war-font-size-sm, 0.875rem);
    }
    :host([size='lg']) {
      --collapse-size: var(--war-font-size-lg, 1.25rem);
    }
    :host([size='xl']) {
      --collapse-size: var(--war-font-size-xl, 1.5rem);
    }

    :host([density='compact']) {
      --collapse-padding: var(--war-space-sm, 0.5rem);
    }
    :host([density='comfortable']) {
      --collapse-padding: var(--war-space-md, 0.75rem);
    }
    :host([density='spacious']) {
      --collapse-padding: var(--war-space-lg, 1rem);
    }

    :host([shape='square']) {
      --collapse-radius: 0;
    }
    :host([shape='circle']),
    :host([shape='pill']) {
      --collapse-radius: var(--war-radius-full, 9999px);
    }

    [part~='trigger'] {
      inline-size: 100%;
      border: var(
        --war-collapse-trigger-border,
        var(
            --war-collapse-border-width,
            var(--collapse-border-width, var(--war-border-width, 1px))
          )
          solid
          var(
            --war-collapse-stroke,
            var(
              --war-collapse-tone-stroke,
              var(--war-color-border, var(--collapse-default-border))
            )
          )
      );
      border-radius: var(
        --war-collapse-radius,
        var(--collapse-radius, var(--war-radius-md, 0.5rem))
      );
      background: var(
        --war-collapse-trigger-background,
        var(
          --war-collapse-fill,
          var(
            --war-collapse-tone-fill,
            var(--war-color-surface, var(--collapse-default-surface))
          )
        )
      );
      color: var(
        --war-collapse-text,
        var(
          --war-collapse-tone-text,
          var(--war-color-on-surface, var(--collapse-default-on-surface))
        )
      );
      font: inherit;
      font-weight: var(
        --war-collapse-label-weight,
        var(--war-font-weight-semibold, 600)
      );
      text-align: start;
      overflow-wrap: anywhere;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--war-collapse-gap, var(--war-space-sm, 0.5rem));
      min-block-size: max(2.75rem, var(--war-collapse-target-size, 2.75rem));
      padding: var(
        --war-collapse-padding,
        var(
          --collapse-padding,
          var(--war-control-padding-inline, var(--war-space-md, 0.75rem))
        )
      );
      box-shadow: var(
        --war-collapse-elevation,
        var(--war-elevation-none, none)
      );
    }

    [part~='trigger']:focus-visible {
      outline: var(
          --war-collapse-focus-width,
          var(--collapse-focus-width, var(--war-focus-width, 2px))
        )
        solid
        var(
          --war-collapse-focus-color,
          var(--war-color-focus-ring, var(--collapse-default-focus-ring))
        );
      outline-offset: var(--war-collapse-focus-offset, 2px);
    }

    [part~='trigger']:disabled {
      color: var(--war-color-on-disabled, var(--collapse-default-on-disabled));
      background: var(--war-color-disabled, var(--collapse-default-disabled));
      cursor: default;
    }

    [part~='icon'] {
      flex: none;
    }

    [part='content'] {
      display: flow-root;
      padding: var(
        --war-collapse-content-padding,
        var(
          --collapse-padding,
          var(--war-control-padding-inline, var(--war-space-md, 0.75rem))
        )
      );
      overflow-wrap: anywhere;
      background: var(
        --war-collapse-panel-fill,
        var(--war-color-surface, var(--collapse-default-surface))
      );
    }

    :host([palette='sequential']) {
      --collapse-accent: var(
        --war-color-primary,
        var(--collapse-default-primary)
      );
    }
    :host([palette='diverging']) {
      --collapse-accent: var(
        --war-color-danger,
        var(--collapse-default-danger)
      );
    }
    :host([palette='diverging'][open]) {
      --collapse-accent: var(--war-color-info, var(--collapse-default-info));
    }
    :host([palette='categorical']) {
      --collapse-accent: var(
        --war-color-warning,
        var(--collapse-default-warning)
      );
    }
    :host([palette='categorical'][color-scale='2']) {
      --collapse-accent: var(--war-color-info, var(--collapse-default-info));
    }
    :host([palette='categorical'][color-scale='3']) {
      --collapse-accent: var(
        --war-color-success,
        var(--collapse-default-success)
      );
    }

    :host([palette]:not([palette='none'])) [part='content'] {
      border-inline-start: var(--war-collapse-palette-width, 0.25rem) solid
        var(--war-collapse-palette-accent, var(--collapse-accent, currentColor));
    }
    :host([palette]:not([palette='none'])) [part~='trigger']:not(:disabled) {
      border-inline-start-width: var(--war-collapse-palette-width, 0.25rem);
      border-inline-start-color: var(
        --war-collapse-palette-accent,
        var(--collapse-accent, currentColor)
      );
    }
    :host([palette='sequential'][color-scale='1']:not([open])) {
      --collapse-accent: var(
        --war-color-border,
        var(--collapse-default-border)
      );
    }
    :host([palette='sequential'][color-scale='3']) {
      --collapse-accent: var(--war-color-info, var(--collapse-default-info));
    }

    @media (forced-colors: active) {
      [part~='trigger'] {
        forced-color-adjust: auto;
        outline-color: Highlight;
      }
    }
    @media print {
      [part~='trigger'],
      [part='content'] {
        background: Canvas;
        color: CanvasText;
      }
    }
  `,
  toneStyles('collapse-tone', (color) => `var(--collapse-default-${color})`),
];
