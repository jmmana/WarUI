import type { PropertyValues } from 'lit';
/**
 * Semantic intents (`intent`, legacy `tone`): the resolved intent, its colour
 * styles and the `data-intent` mark; custom and registered intents load the
 * colour feature.
 */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import { loadFeature, type WarFeatureController } from '../../../base/features.js';
import { WAR_TONES } from '../../../base/variants.js';
import {
  BUILTIN_BUTTON_INTENTS,
  getClosestOption,
  getRegisteredIntent,
  intentRegistryChanges,
  parseButtonColor,
} from '../button-colors-base.js';
import { emitDevWarning, getButtonBase, applyEnumFallback } from '../button-host.js';
import { buttonToneStyles } from '../button-tone-styles.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    ${buttonToneStyles}
    [part='base'][data-intent='secondary'] {
      --_btn-color: var(--war-color-secondary);
      --_btn-on: var(--war-color-on-secondary);
      --_btn-soft-bg: var(
        --war-color-secondary-container,
        color-mix(
          in srgb,
          var(--war-color-secondary) 14%,
          var(--war-color-surface)
        )
      );
      --_btn-soft-fg: var(
        --war-color-on-secondary-container,
        var(--war-color-secondary)
      );
    }

    [part='base'][data-intent='neutral'] {
      --_btn-color: var(--war-color-neutral);
      --_btn-on: var(--war-color-on-neutral);
      --_btn-soft-bg: var(--war-color-neutral-container);
      --_btn-soft-fg: var(--war-color-on-neutral-container);
    }

    [part='base'][data-intent='success'] {
      --_btn-color: var(--war-color-success);
      --_btn-on: var(--war-color-on-success);
      --_btn-soft-bg: var(--war-color-success-container);
      --_btn-soft-fg: var(--war-color-on-success-container);
    }

    [part='base'][data-intent='warning'] {
      --_btn-color: var(--war-color-warning);
      --_btn-on: var(--war-color-on-warning);
      --_btn-soft-bg: var(--war-color-warning-container);
      --_btn-soft-fg: var(--war-color-on-warning-container);
    }

    [part='base'][data-intent='danger'] {
      --_btn-color: var(--war-color-danger);
      --_btn-on: var(--war-color-on-danger);
      --_btn-soft-bg: var(--war-color-danger-container);
      --_btn-soft-fg: var(--war-color-on-danger-container);
    }

    [part='base'][data-intent='info'] {
      --_btn-color: var(--war-color-info);
      --_btn-on: var(--war-color-on-info);
      --_btn-soft-bg: var(--war-color-info-container);
      --_btn-soft-fg: var(--war-color-on-info-container);
    }
  }
`;

/** True for one of the built-in intent names. */
export function isBuiltinIntent(value: unknown): boolean {
  return (BUILTIN_BUTTON_INTENTS as readonly unknown[]).includes(value);
}

/** Resolves the intent after custom registration, legacy tone/variant mapping and fallback. */
export function resolveIntent(host: WarButton): string {
  const { intent, tone, variant } = host;
  if (intent !== undefined) {
    if (isBuiltinIntent(intent) || getRegisteredIntent(intent) !== undefined)
      return intent;
    if (intent === 'custom')
      return parseButtonColor(host.customColor) ? 'custom' : 'neutral';
    return 'primary';
  }
  if (tone !== undefined && isBuiltinIntent(tone)) return tone;
  return variant === 'secondary' || variant === 'danger' ? variant : 'primary';
}

/** Warns in development about an unknown intent or a custom intent without a colour. */
function warnInvalidIntent(host: WarButton, changed: PropertyValues): void {
  const raw = host.intent;
  if (changed.has('intent') && raw !== undefined) {
    if (
      !isBuiltinIntent(raw) &&
      raw !== 'custom' &&
      getRegisteredIntent(raw) === undefined
    ) {
      const suggestion =
        getClosestOption(raw, BUILTIN_BUTTON_INTENTS) ?? 'primary';
      emitDevWarning(host, {
        code: 'invalid-intent',
        prop: 'intent',
        value: raw,
        suggestion,
        message: `unknown intent "${raw}", falling back to "primary". Did you mean "${suggestion}"?`,
      });
    }
  }
  if (
    (changed.has('intent') || changed.has('customColor')) &&
    raw === 'custom' &&
    !parseButtonColor(host.customColor)
  )
    emitDevWarning(host, {
      code: 'missing-custom-color',
      prop: 'customColor',
      value: String(host.customColor ?? ''),
      suggestion: 'neutral',
      message:
        'intent="custom" requires a valid custom-color; falling back to "neutral".',
    });
}

/** Repairs `tone`, warns about unknown intents and marks the base element. */
export function createController(host: WarButton): WarFeatureController {
  const handleRegistryChange = () => host.requestUpdate();
  return {
    hostConnected() {
      intentRegistryChanges.addEventListener('change', handleRegistryChange);
    },
    hostDisconnected() {
      intentRegistryChanges.removeEventListener('change', handleRegistryChange);
    },
    willUpdate(changed) {
      applyEnumFallback(host, changed, 'tone', WAR_TONES, undefined);
      warnInvalidIntent(host, changed);
    },
    updated() {
      const intent = resolveIntent(host);
      setAttributeValue(getButtonBase(host), 'data-intent', intent);
      if (intent === 'custom' || getRegisteredIntent(intent) !== undefined)
        void loadFeature(host, 'color');
    },
  };
}
