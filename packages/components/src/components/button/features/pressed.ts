/**
 * Toggle buttons (`pressed`, `toggleable`, `selected`, `controlled`):
 * `aria-pressed`, the selected mark and the toggle on activation.
 */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { emitButtonEvent, emitDevWarning, getButtonBase } from '../button-host.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    /* Pressed / selected toggle visuals with non-color indicator */
    [part='base'][aria-pressed='true'] {
      box-shadow:
        inset 0 0 0 2px var(--war-button-pressed-indicator, currentColor),
        var(--war-button-shadow, var(--_btn-shadow, none));
    }

    [part='base'][aria-pressed='true'][data-variant='ghost'],
    [part='base'][aria-pressed='true'][data-variant='outlined'] {
      --_btn-bg: var(--war-button-pressed-background, var(--_btn-soft-bg));
      --_btn-fg: var(--war-button-pressed-foreground, var(--_btn-soft-fg));
      --_btn-border: var(--war-button-pressed-border, var(--_btn-color));
    }

    [part='base'][aria-pressed='true'][data-variant='tonal'] {
      --_btn-bg: var(--war-button-pressed-background, var(--_btn-color));
      --_btn-fg: var(--war-button-pressed-foreground, var(--_btn-on));
    }

    [part='base'][aria-pressed='true'][data-variant='solid'],
    [part='base'][aria-pressed='true'][data-variant='gradient'] {
      box-shadow:
        0 0 0 2px var(--war-color-surface),
        0 0 0 4px var(--war-button-pressed-border, var(--_btn-color));
    }
  }
`;

/** Flips a standalone toggle on activation and reports the change. */
export function togglePressed(host: WarButton, event: Event): void {
  if (
    host.pressed === undefined ||
    host.hasAttribute('data-war-group-pressed') ||
    host.closest('war-button-group')
  )
    return;
  const next = !host.pressed;
  if (!host.controlled) host.pressed = next;
  if (host.toggleable && !host.controlled) host.selected = next;
  host.onPressedChange?.(next);
  emitButtonEvent(host, 'button-pressed-change', { pressed: next });
  emitButtonEvent(host, 'selected-change', {
    selected: next,
    originalEvent: event,
  });
}

/** Keeps `pressed` and `selected` in step and writes `aria-pressed`. */
export function createController(host: WarButton): WarFeatureController {
  void loadFeature(host, 'click');
  return {
    willUpdate(changed) {
      if (changed.has('toggleable') && host.toggleable)
        host.pressed ??= host.selected ?? false;
      if (changed.has('selected') && host.selected !== undefined)
        host.pressed = host.selected;
    },
    updated(changed) {
      const base = getButtonBase(host);
      const { pressed } = host;
      if (base?.localName !== 'a')
        setAttributeValue(
          base,
          'aria-pressed',
          pressed === undefined ? undefined : String(pressed),
        );
      setAttributeValue(base, 'data-selected', pressed === true);
      if (
        changed.has('label') &&
        changed.has('pressed') &&
        changed.get('label') &&
        changed.get('pressed') !== undefined
      )
        emitDevWarning(
          host,
          {
            code: 'toggle-label-change',
            prop: 'label',
            value: host.label,
            suggestion: 'keep one label',
            message:
              'a toggle button label must not change with its state; aria-pressed conveys it.',
          },
          'toggle-label-change',
        );
    },
  };
}
