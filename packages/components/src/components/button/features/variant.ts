/**
 * Visual variants (`variant`, legacy `appearance`): the resolved variant, its
 * styles, and the `data-variant`, `data-elevation` and `data-underline` marks.
 */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { WAR_APPEARANCES } from '../../../base/variants.js';
import { getClosestOption } from '../button-colors-base.js';
import { emitDevWarning, getButtonBase, applyEnumFallback } from '../button-host.js';
import { ALL_VARIANTS, VISUAL_VARIANTS } from '../button-options.js';
import { buttonToneStyles } from '../button-tone-styles.js';
import type { WarButton, WarButtonVisualVariant } from '../war-button.js';

export const styles = css`
  @layer war.components {
    ${buttonToneStyles}
    :host {
      --war-button-active-opacity: 0.14;
      --war-button-shadow-0: none;
      --war-button-shadow-1:
        0 1px 3px color-mix(in srgb, var(--war-color-on-surface) 18%, transparent),
        0 1px 2px color-mix(in srgb, var(--war-color-on-surface) 12%, transparent);
      --war-button-shadow-2:
        0 4px 10px
          color-mix(in srgb, var(--war-color-on-surface) 18%, transparent),
        0 2px 4px color-mix(in srgb, var(--war-color-on-surface) 12%, transparent);
      --war-button-shadow-3:
        0 8px 18px
          color-mix(in srgb, var(--war-color-on-surface) 22%, transparent),
        0 4px 6px color-mix(in srgb, var(--war-color-on-surface) 14%, transparent);
    }

    [part='base'][data-variant='tonal'] {
      --_btn-bg: var(--_btn-soft-bg);
      --_btn-fg: var(--_btn-soft-fg);
      --_btn-border: transparent;
    }

    [part='base'][data-variant='outlined'] {
      --_btn-bg: transparent;
      --_btn-fg: var(--_btn-color);
      --_btn-border: var(--_btn-custom-border, var(--_btn-color));
    }

    [part='base'][data-variant='ghost'] {
      --_btn-bg: transparent;
      --_btn-fg: var(--_btn-color);
      --_btn-border: transparent;
    }

    [part='base'][data-variant='link'] {
      --_btn-bg: transparent;
      --_btn-fg: var(--_btn-color);
      --_btn-border: transparent;
      min-inline-size: auto;
      min-block-size: auto;
      padding-inline: 0;
      padding-block: 0;
      border-width: 0;
      border-radius: var(--war-radius-sm);
      vertical-align: baseline;
      font-weight: var(--war-button-font-weight, inherit);
      text-decoration: underline;
      text-underline-offset: 0.18em;
    }

    [part='base'][data-variant='link']::before {
      display: none;
    }

    [part='base'][data-variant='elevated'] {
      --_btn-bg: var(--war-color-surface);
      --_btn-fg: var(--_btn-color);
      --_btn-border: var(--war-color-border-subtle);
      --_btn-shadow: var(--war-button-shadow-1);
    }

    [part='base'][data-variant='elevated'][data-elevation='0'] {
      --_btn-bg: var(--_btn-soft-bg);
      --_btn-fg: var(--_btn-soft-fg);
      --_btn-border: transparent;
      --_btn-shadow: var(--war-button-shadow-0);
    }

    [part='base'][data-variant='elevated'][data-elevation='1'] {
      --_btn-shadow: var(--war-button-shadow-1);
    }

    [part='base'][data-variant='elevated'][data-elevation='2'] {
      --_btn-shadow: var(--war-button-shadow-2);
    }

    [part='base'][data-variant='elevated'][data-elevation='3'] {
      --_btn-shadow: var(--war-button-shadow-3);
    }

    [part='base'][data-variant='elevated'][data-elevation='0']:hover:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='elevated'][data-elevation='0'][data-forced-state='hover'] {
      --_btn-shadow: var(--war-button-shadow-1);
    }

    [part='base'][data-variant='elevated'][data-elevation='1']:hover:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='elevated'][data-elevation='1'][data-forced-state='hover'] {
      --_btn-shadow: var(--war-button-shadow-2);
    }

    [part='base'][data-variant='elevated'][data-elevation='2']:hover:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='elevated'][data-elevation='2'][data-forced-state='hover'] {
      --_btn-shadow: var(--war-button-shadow-3);
    }

    [part='base'][data-variant='elevated'][data-elevation='3']:hover:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='elevated'][data-elevation='3'][data-forced-state='hover'] {
      --_btn-shadow: var(--war-button-shadow-3);
    }

    [part='base'][data-variant='elevated'][data-elevation='0']:active:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='elevated'][data-elevation='0'][data-forced-state='active'],
    [part='base'][data-variant='elevated'][data-elevation='1']:active:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='elevated'][data-elevation='1'][data-forced-state='active'] {
      --_btn-shadow: var(--war-button-shadow-0);
    }

    [part='base'][data-variant='elevated'][data-elevation='2']:active:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='elevated'][data-elevation='2'][data-forced-state='active'] {
      --_btn-shadow: var(--war-button-shadow-1);
    }

    [part='base'][data-variant='elevated'][data-elevation='3']:active:not(
        [aria-disabled='true']
      ),
    [part='base'][data-variant='elevated'][data-elevation='3'][data-forced-state='active'] {
      --_btn-shadow: var(--war-button-shadow-2);
    }

    :host([data-war-theme='dark'])
      [part='base'][data-variant='elevated']:not([data-elevation='0']),
    :host([data-resolved-scheme='dark'])
      [part='base'][data-variant='elevated']:not([data-elevation='0']) {
      --_btn-bg: color-mix(
        in srgb,
        var(--war-color-on-surface) 8%,
        var(--war-color-surface)
      );
    }

    :host([data-war-theme='dark'])
      [part='base'][data-variant='elevated'][data-elevation='2'],
    :host([data-resolved-scheme='dark'])
      [part='base'][data-variant='elevated'][data-elevation='2'] {
      --_btn-bg: color-mix(
        in srgb,
        var(--war-color-on-surface) 11%,
        var(--war-color-surface)
      );
    }

    :host([data-war-theme='dark'])
      [part='base'][data-variant='elevated'][data-elevation='3'],
    :host([data-resolved-scheme='dark'])
      [part='base'][data-variant='elevated'][data-elevation='3'] {
      --_btn-bg: color-mix(
        in srgb,
        var(--war-color-on-surface) 14%,
        var(--war-color-surface)
      );
    }

    @media (prefers-color-scheme: dark) {
      :host(:not([data-war-theme='light']):not([data-resolved-scheme='light']))
        [part='base'][data-variant='elevated']:not([data-elevation='0']) {
        --_btn-bg: color-mix(
          in srgb,
          var(--war-color-on-surface) 8%,
          var(--war-color-surface)
        );
      }
    }

    [part='base'][data-variant='gradient'] {
      --_grad-from: var(
        --war-button-gradient-from,
        var(--_custom-grad-from, var(--_btn-color))
      );
      --_grad-to: var(
        --war-button-gradient-to,
        var(
          --_custom-grad-to,
          color-mix(in srgb, var(--_btn-color) 72%, var(--war-color-on-surface))
        )
      );
      --_btn-bg: var(--_grad-from);
      --_btn-bg-image: linear-gradient(
        var(--war-button-gradient-angle, 135deg),
        var(--_grad-from),
        var(--_grad-to)
      );
      --_btn-fg: var(--_custom-grad-fg, var(--_btn-on));
      --_btn-border: transparent;
    }

    [part='base'][data-variant='gradient'][data-gradient-flat] {
      --_btn-bg-image: none;
    }

    [part='base'][data-variant='gradient']:hover:not([aria-disabled='true']),
    [part='base'][data-variant='gradient'][data-forced-state='hover'] {
      filter: brightness(1.06);
    }

    [part='base'][data-variant='gradient']:active:not([aria-disabled='true']),
    [part='base'][data-variant='gradient'][data-forced-state='active'] {
      filter: brightness(0.94);
    }

    [part='base'][data-variant='link'][aria-disabled='true']:not(
        [aria-busy='true']
      ) {
      background-color: transparent;
      border-color: transparent;
    }
  }
`;

/** Resolves the visual variant after legacy mapping and the appearance fallback. */
export function resolveVariant(host: WarButton): WarButtonVisualVariant {
  const { variant, appearance } = host;
  if ((VISUAL_VARIANTS as readonly (string | undefined)[]).includes(variant))
    return variant as WarButtonVisualVariant;
  if (variant === 'tertiary') return appearance === 'soft' ? 'tonal' : 'outlined';
  return appearance === 'outlined'
    ? 'outlined'
    : appearance === 'soft'
      ? 'tonal'
      : 'solid';
}

/** Repairs `appearance`, warns about unknown variants and marks the base element. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate(changed) {
      applyEnumFallback(host, changed, 'appearance', WAR_APPEARANCES, undefined);
      const raw = host.variant;
      if (
        !changed.has('variant') ||
        raw === undefined ||
        (ALL_VARIANTS as readonly string[]).includes(raw)
      )
        return;
      const suggestion = getClosestOption(String(raw), ALL_VARIANTS) ?? 'solid';
      emitDevWarning(host, {
        code: 'invalid-variant',
        prop: 'variant',
        value: String(raw),
        suggestion,
        message: `unknown variant "${String(raw)}", falling back to "solid". Did you mean "${suggestion}"?`,
      });
    },
    updated() {
      const base = getButtonBase(host);
      const variant = resolveVariant(host);
      setAttributeValue(base, 'data-variant', variant);
      setAttributeValue(
        base,
        'data-elevation',
        variant === 'elevated' ? String(host.elevation) : undefined,
      );
      setAttributeValue(
        base,
        'data-underline',
        variant === 'link' ? host.underline : undefined,
      );
      if (variant === 'gradient') void loadFeature(host, 'color');
    },
  };
}
