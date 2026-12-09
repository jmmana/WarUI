import { textBoxContrast } from '../text-box/text-box-theme.js';

export interface WarMaskedInputTheme {
  tokens: Record<string, string>;
  /** Contrast of the brand colour with the field background. */
  contrast: number;
  /** The same tokens as a CSS rule, ready to paste. */
  css: string;
}

/** Derives the field tokens from a brand colour, radius and font. */
export function createMaskedInputTheme(brand: {
  color: string;
  background?: string;
  radius?: string;
  font?: string;
}): WarMaskedInputTheme {
  const white = `#${'f'.repeat(6)}`;
  const black = `#${'0'.repeat(6)}`;
  const background = brand.background ?? white;
  let color = brand.color;
  // Darkens or lightens until the outline reaches 3:1 on the background.
  const toward = textBoxContrast(background, black) > 4.5 ? 0 : 255;
  for (let i = 0; i < 20 && textBoxContrast(color, background) < 3; i++)
    color = `#${[1, 3, 5]
      .map((at) => {
        const channel = parseInt(color.slice(at, at + 2), 16);
        return Math.round(channel + (toward - channel) * 0.15)
          .toString(16)
          .padStart(2, '0');
      })
      .join('')}`;
  const tokens = {
    '--war-textbox-accent': color,
    '--war-textbox-focus-border-color': color,
    '--war-textbox-focus-ring-color': color,
    '--war-textbox-radius': brand.radius ?? '8px',
    '--war-textbox-font-family': brand.font ?? 'inherit',
  };
  return {
    tokens,
    contrast: Math.round(textBoxContrast(color, background) * 10) / 10,
    css: `war-masked-input {\n${Object.entries(tokens)
      .map(([name, value]) => `  ${name}: ${value};`)
      .join('\n')}\n}`,
  };
}

/** Loads and registers WarMaskedInput on demand, so bundlers can split it out. */
export async function loadMaskedInput(): Promise<CustomElementConstructor> {
  await import('./war-masked-input.js');
  return customElements.get('war-masked-input') as CustomElementConstructor;
}

/** Registers a copy under `<prefix>-masked-input` for a micro-frontend. */
export async function registerMaskedInputAs(
  prefix: string,
  registry: CustomElementRegistry = customElements,
): Promise<string> {
  const tag = `${prefix}-masked-input`;
  if (!registry.get(tag)) {
    const { WarMaskedInput } = await import('./war-masked-input.js');
    if (!registry.get(tag))
      registry.define(tag, class extends WarMaskedInput {});
  }
  return tag;
}
