/**
 * Shape (`shape`, a breakpoint map or the provider shape): `data-shape` on the
 * base element and the host; a circle hides the visible label.
 */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { enumOr } from '../../../base/variants.js';
import {
  emitDevWarning,
  getButtonBase,
  getSlottedLabelText,
  isLabelHidden,
} from '../button-host.js';
import { BUTTON_SHAPES } from '../button-layout.js';
import {
  applyLayoutFallback,
  getBaseLayoutValue,
  getLayoutValue,
} from '../button-layout-rules.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    :host([data-shape='circle']) {
      display: inline-block;
      inline-size: auto;
      flex-shrink: 0;
      place-self: center;
    }

    [part='base'][data-shape='square'] {
      border-radius: 0;
    }

    [part='base'][data-shape='rounded'] {
      border-radius: var(
        --war-button-radius-rounded,
        var(--war-radius-lg, 0.75rem)
      );
    }

    [part='base'][data-shape='pill'] {
      border-radius: var(--war-radius-full, 9999px);
    }

    [part='base'][data-shape='pill'][data-overflow='wrap'],
    [part='base'][data-shape='pill'][data-multiline] {
      border-radius: calc(
        var(--war-button-height, var(--_btn-size-height, 2.25rem)) / 2
      );
    }

    [part='base'][data-shape='circle'] {
      border-radius: var(--war-radius-full, 9999px);
      inline-size: calc(
        var(
            --war-button-height,
            var(--_btn-size-height, var(--war-control-block-size))
          ) +
          var(--_btn-density-height-delta, 0rem)
      );
      block-size: calc(
        var(
            --war-button-height,
            var(--_btn-size-height, var(--war-control-block-size))
          ) +
          var(--_btn-density-height-delta, 0rem)
      );
      min-inline-size: 0;
      padding-inline: 0;
      padding-block: 0;
      flex-shrink: 0;
      justify-content: center;
    }

    [part='base'][data-shape='circle'] [part='label'] {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      white-space: nowrap;
      clip-path: inset(50%);
    }
  }
`;

/** True when the button has an accessible name from its label, ARIA or text. */
export function hasAccessibleName(host: WarButton): boolean {
  return Boolean(
    host.label.trim() ||
      host.getAttribute('aria-label')?.trim() ||
      host.getAttribute('aria-labelledby')?.trim() ||
      getSlottedLabelText(host) ||
      host.textContent?.trim(),
  );
}

/** Repairs an unknown shape and writes the shape marks. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate(changed) {
      applyLayoutFallback(host, changed, 'shape', BUTTON_SHAPES, 'default', true);
    },
    updated() {
      const shape = getBaseLayoutValue(
        host,
        getLayoutValue(host, 'shape'),
        'default',
        (value) => enumOr(value, BUTTON_SHAPES, undefined),
      );
      const base = getButtonBase(host);
      setAttributeValue(base, 'data-shape', shape);
      setAttributeValue(host, 'data-shape', shape === 'default' ? undefined : shape);
      setAttributeValue(
        base?.querySelector('[part=label]'),
        'data-hidden',
        isLabelHidden(host),
      );
      if (shape === 'circle' && !hasAccessibleName(host))
        emitDevWarning(
          host,
          {
            code: 'circle-missing-accessible-name',
            prop: 'shape',
            value: 'circle',
            suggestion: 'aria-label',
            message:
              'shape="circle" requires an accessible name via label, aria-label, aria-labelledby, or text content.',
          },
          'circle-name',
        );
    },
  };
}
