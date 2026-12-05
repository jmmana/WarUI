/**
 * Optional secondary decorative spinner animation variants (`dots`, `bars`, `orbit`, `pulse`, `text`).
 * Imported via `@warlockcode/warui-core/spinner/variants` so apps using only `ring` tree-shake these out.
 */

export const SECONDARY_SPINNER_VARIANTS = [
  'dots',
  'bars',
  'orbit',
  'pulse',
  'text',
] as const;

export type SecondarySpinnerVariant = (typeof SECONDARY_SPINNER_VARIANTS)[number];

export interface SpinnerVariantMetadata {
  readonly id: SecondarySpinnerVariant;
  readonly supportsDeterminate: boolean;
  readonly defaultCount: number;
  readonly minCount: number;
  readonly maxCount: number;
}

export const SPINNER_VARIANT_METADATA: Readonly<
  Record<SecondarySpinnerVariant, SpinnerVariantMetadata>
> = {
  dots: {
    id: 'dots',
    supportsDeterminate: false,
    defaultCount: 3,
    minCount: 3,
    maxCount: 12,
  },
  bars: {
    id: 'bars',
    supportsDeterminate: false,
    defaultCount: 5,
    minCount: 1,
    maxCount: 12,
  },
  orbit: {
    id: 'orbit',
    supportsDeterminate: false,
    defaultCount: 2,
    minCount: 1,
    maxCount: 3,
  },
  pulse: {
    id: 'pulse',
    supportsDeterminate: false,
    defaultCount: 2,
    minCount: 1,
    maxCount: 5,
  },
  text: {
    id: 'text',
    supportsDeterminate: false,
    defaultCount: 1,
    minCount: 1,
    maxCount: 1,
  },
};

/** Returns metadata for a secondary animation variant, or undefined if not a secondary variant. */
export function getSecondaryVariantMetadata(
  variant: string,
): SpinnerVariantMetadata | undefined {
  return (SPINNER_VARIANT_METADATA as Record<string, SpinnerVariantMetadata | undefined>)[
    variant
  ];
}
