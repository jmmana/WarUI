/**
 * Size (`size`: a named size, a custom size object or a breakpoint map, or the
 * provider size): `data-size`, `data-custom-size` and the custom size variables.
 */
import { css } from 'lit';
import { setAttributeValue } from '../../../base/attributes.js';
import type { WarFeatureController } from '../../../base/features.js';
import { getClosestOption } from '../button-colors-base.js';
import { emitDevWarning, getButtonBase, setBaseStyles } from '../button-host.js';
import {
  BUTTON_SIZES,
  isBreakpointMap,
  isCustomSizeObject,
  parseCssLength,
} from '../button-layout.js';
import {
  emitBreakpointKeyWarnings,
  getBaseLayoutValue,
  getLayoutValue,
  parseButtonSize,
} from '../button-layout-rules.js';
import type { WarButton } from '../war-button.js';

export const styles = css`
  @layer war.components {
    [part='base'][data-size='xs'] {
      --_btn-size-height: 1.75rem;
      --_btn-size-padding-inline: 0.5rem;
      --_btn-size-font-size: 0.75rem;
      --_btn-size-icon-size: 0.875rem;
      --_btn-size-gap: 0.25rem;
    }

    [part='base'][data-size='sm'] {
      --_btn-size-height: 2rem;
      --_btn-size-padding-inline: 0.625rem;
      --_btn-size-font-size: 0.875rem;
      --_btn-size-icon-size: 1rem;
      --_btn-size-gap: 0.375rem;
    }

    [part='base'][data-size='lg'] {
      --_btn-size-height: 2.75rem;
      --_btn-size-padding-inline: 1rem;
      --_btn-size-font-size: 1.125rem;
      --_btn-size-icon-size: 1.25rem;
      --_btn-size-gap: 0.5rem;
    }

    [part='base'][data-size='xl'] {
      --_btn-size-height: 3.25rem;
      --_btn-size-padding-inline: 1.25rem;
      --_btn-size-font-size: 1.25rem;
      --_btn-size-icon-size: 1.5rem;
      --_btn-size-gap: 0.625rem;
    }
  }
`;

/** Warns about and repairs an unknown size, a negative custom length or breakpoint key. */
export function applySizeFallback(host: WarButton): void {
  const size: unknown = host.size;
  if (typeof size === 'string') {
    if ((BUTTON_SIZES as readonly string[]).includes(size)) return;
    const suggestion = getClosestOption(size, BUTTON_SIZES) ?? 'md';
    host.size = 'md';
    emitDevWarning(host, {
      code: 'invalid-size',
      prop: 'size',
      value: size,
      suggestion,
      message: `unknown size "${size}", falling back to "md". Did you mean "${suggestion}"?`,
    });
  } else if (isCustomSizeObject(size)) {
    for (const [key, value] of Object.entries(size))
      if (value !== undefined && parseCssLength(value).isNegative)
        emitDevWarning(
          host,
          {
            code: 'negative-size-value',
            prop: `size.${key}`,
            value: String(value),
            suggestion: 'positive CSS length',
            message: `negative value "${String(value)}" for size.${key} is invalid and will be ignored.`,
          },
          `neg-size:${key}:${String(value)}`,
        );
  } else if (isBreakpointMap(size)) emitBreakpointKeyWarnings(host, 'size', size);
  else if (size !== undefined) {
    host.size = 'md';
    emitDevWarning(host, {
      code: 'invalid-size',
      prop: 'size',
      value: (JSON.stringify(size) ?? ''),
      suggestion: 'md',
      message: `invalid size value "${(JSON.stringify(size) ?? '')}", falling back to "md".`,
    });
  }
}

/** Converter options of the `size` property (Lit keeps them on the class). */
interface SizeOptions {
  converter?: unknown;
}

/**
 * Mirrors the effective size on the host `size` attribute while the property
 * stays unset, so a provider or group default can still apply later.
 */
export function syncSizeAttribute(host: WarButton): void {
  const value = getButtonBase(host)?.getAttribute('data-size') ?? 'md';
  if (host.size !== undefined || host.getAttribute('size') === value) return;
  const ctor = host.constructor as unknown as {
    getPropertyOptions(name: string): SizeOptions;
  };
  const options = ctor.getPropertyOptions('size');
  const { converter } = options;
  // The attribute write must not set the property: read it as "unset".
  options.converter = { fromAttribute: () => undefined };
  try {
    host.setAttribute('size', value);
  } finally {
    options.converter = converter;
  }
}

/** Checks a changed size and writes the size marks and custom variables. */
export function createController(host: WarButton): WarFeatureController {
  return {
    willUpdate(changed) {
      if (changed.has('size')) applySizeFallback(host);
    },
    updated() {
      const size = getBaseLayoutValue(
        host,
        getLayoutValue(host, 'size'),
        'md',
        parseButtonSize,
      );
      const base = getButtonBase(host);
      const custom = typeof size === 'string' ? undefined : size;
      setAttributeValue(base, 'data-size', custom ? 'md' : (size as string));
      setAttributeValue(base, 'data-custom-size', Boolean(custom));
      const length = (value: unknown) => parseCssLength(value).value;
      setBaseStyles(host, 'size', {
        '--war-button-height': length(custom?.height),
        '--war-button-padding-inline': length(custom?.paddingInline),
        '--war-button-font-size': length(custom?.fontSize),
        '--war-button-icon-size': length(custom?.iconSize),
        '--war-button-gap': length(custom?.gap),
      });
      syncSizeAttribute(host);
    },
  };
}
