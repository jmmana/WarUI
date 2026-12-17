import type { WarSliderTestableElement } from './slider-testing-types.js';
import type { WarSliderTestAction, WarSliderAccessibleSnapshot } from './slider-testing-state.js';
import { dragWarSliderTo, pressWarSliderKey, clickWarSliderTrack } from './slider-testing-pointer.js';
import { getQueryRoot } from './slider-testing-queries.js';

/** Triggers a user interaction via accessible controls/queries without relying on internal DOM selectors. */
export async function interactWarSlider(
  el: WarSliderTestableElement,
  action: WarSliderTestAction,
): Promise<number> {
  await el.updateComplete;
  switch (action.type) {
    case 'drag':
      return dragWarSliderTo(el, action.value, {
        steps: action.steps,
        verifyA11y: action.verifyA11y,
      });
    case 'key':
      return pressWarSliderKey(el, action.key, {
        shiftKey: action.shiftKey,
        altKey: action.altKey,
        repeat: action.repeat,
        verifyA11y: action.verifyA11y,
      });
    case 'track':
      return clickWarSliderTrack(el, action.ratio);
    case 'increment':
      return pressWarSliderKey(el, 'ArrowRight', { repeat: action.steps ?? 1 });
    case 'decrement':
      return pressWarSliderKey(el, 'ArrowLeft', { repeat: action.steps ?? 1 });
    case 'open-popover': {
      const trigger = el.shadowRoot?.querySelector<HTMLButtonElement>(
        'button[aria-haspopup="dialog"]',
      );
      if (trigger) {
        trigger.click();
      } else {
        el.openPopover?.();
      }
      await el.updateComplete;
      return el.getRawValue();
    }
    case 'close-popover': {
      const root = getQueryRoot(el);
      const dialog = root.querySelector<HTMLElement>('[role="dialog"]');
      const closeBtn = dialog?.querySelector<HTMLButtonElement>(
        '[part="popover-close"]',
      );
      if (closeBtn) {
        closeBtn.click();
      } else {
        el.closePopover?.(true);
      }
      await el.updateComplete;
      return el.getRawValue();
    }
    case 'apply-popover': {
      const root = getQueryRoot(el);
      const dialog = root.querySelector<HTMLElement>('[role="dialog"]');
      const applyBtn = dialog?.querySelector<HTMLButtonElement>(
        '[part="popover-apply"]',
      );
      applyBtn?.click();
      await el.updateComplete;
      return el.getRawValue();
    }
    case 'preset': {
      const buttons = [
        ...(el.shadowRoot?.querySelectorAll<HTMLButtonElement>(
          '[part="preset"]',
        ) ?? []),
      ];
      const targetBtn =
        action.label !== undefined
          ? buttons.find((b) => b.textContent?.trim() === action.label)
          : buttons[action.index ?? 0];
      if (!targetBtn) {
        throw new Error('Matching preset button not found.');
      }
      targetBtn.click();
      await el.updateComplete;
      return el.getRawValue();
    }
    case 'reset': {
      el.reset?.();
      await el.updateComplete;
      return el.getRawValue();
    }
  }
}


/** Reads both the model state and accessible ARIA attributes from a `<war-slider>`. */
export function readWarSliderState(
  el: WarSliderTestableElement,
): WarSliderAccessibleSnapshot {
  const state = el.getState();
  const root = getQueryRoot(el);
  const thumb = root.querySelector<HTMLElement>('[role="slider"]');
  const dialog = root.querySelector<HTMLElement>('[role="dialog"]');
  return {
    ...state,
    role: thumb?.getAttribute('role') ?? null,
    ariaValueNow: thumb?.getAttribute('aria-valuenow') ?? null,
    ariaValueText: thumb?.getAttribute('aria-valuetext') ?? null,
    ariaValueMin: thumb?.getAttribute('aria-valuemin') ?? null,
    ariaValueMax: thumb?.getAttribute('aria-valuemax') ?? null,
    ariaLabel:
      thumb?.getAttribute('aria-label') ??
      thumb?.getAttribute('aria-labelledby') ??
      null,
    ariaInvalid: thumb?.getAttribute('aria-invalid') ?? null,
    portalOpen: Boolean(dialog),
  };
}
