/** A documented `--war-spinner-*` custom property. */
export interface SpinnerToken {
  name: string;
  description: string;
  /** Registered syntax, so an invalid value falls back to `initial` instead of breaking the animation. */
  syntax?: string;
  initial?: string;
}

/** The stable token contract of `war-spinner`. */
export const SPINNER_TOKENS: readonly SpinnerToken[] = [
  { name: '--war-spinner-size', description: 'Width and height of the indicator (any length).' },
  {
    name: '--war-spinner-stroke-width',
    description: 'Ring stroke in viewBox units, that is a percentage of the size (default 8).',
    syntax: '<number>',
    initial: '8',
  },
  { name: '--war-spinner-color', description: 'Colour of the moving part; follows --war-color-primary.' },
  { name: '--war-spinner-track-color', description: 'Colour of the ring track.' },
  {
    name: '--war-spinner-speed',
    description: 'Duration of one cycle (default 1s).',
    syntax: '<time>',
    initial: '1s',
  },
  { name: '--war-spinner-label-color', description: 'Colour of the visible label; follows --war-color-on-surface.' },
  { name: '--war-spinner-label-size', description: 'Font size of the visible label.' },
  { name: '--war-spinner-label-font', description: 'Font family of the label; follows --war-font-sans.' },
  { name: '--war-spinner-gap', description: 'Space between the indicator and the label.' },
  { name: '--war-spinner-backdrop-bg', description: 'Complete background of the overlay backdrop.' },
  { name: '--war-spinner-backdrop-blur', description: 'Blur radius of the backdrop for scrim="blur".' },
  { name: '--war-spinner-card-radius', description: 'Corner radius of the card of show-card.' },
  { name: '--war-spinner-card-padding', description: 'Padding of the card of show-card.' },
  { name: '--war-spinner-focus-ring-color', description: 'Focus ring colour of interactive spinner controls.' },
  { name: '--war-spinner-focus-ring-offset', description: 'Focus ring offset of interactive spinner controls.' },
];

interface PropertyRegistry {
  registerProperty?: (definition: {
    name: string;
    syntax: string;
    inherits: boolean;
    initialValue: string;
  }) => void;
}

/**
 * Registers the typed tokens with the document (`CSS.registerProperty`). A
 * typed token that receives an invalid value computes to its initial value, so
 * a typo never stops the spinner. Registering twice is harmless; browsers
 * without the API keep the plain custom property. Returns the registered names.
 */
export function registerSpinnerTokens(
  registry: PropertyRegistry | undefined = (globalThis as { CSS?: PropertyRegistry }).CSS,
): string[] {
  const registered: string[] = [];
  if (typeof registry?.registerProperty !== 'function') return registered;
  for (const token of SPINNER_TOKENS) {
    if (!token.syntax || token.initial === undefined) continue;
    try {
      registry.registerProperty({
        name: token.name,
        syntax: token.syntax,
        inherits: true,
        initialValue: token.initial,
      });
      registered.push(token.name);
    } catch {
      // Already registered by another copy of the library.
    }
  }
  return registered;
}
