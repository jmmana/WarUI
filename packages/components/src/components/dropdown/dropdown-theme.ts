import {
  contrastRatio,
  createTheme,
  themes,
  type BrandInput,
  type BrandTheme,
  type ContrastCheck,
} from '@warlockcode/warui-themes';

/** Builds a complete dropdown theme from a colour, radius and font, with contrast checks for every state. */
export function createDropdownTheme(brand: BrandInput): BrandTheme {
  const base = createTheme(brand);
  const tokens: Record<string, string> = { ...base.tokens };
  const primary = tokens['--war-color-primary']!;
  const container = tokens['--war-color-primary-container']!;
  const onContainer = tokens['--war-color-on-primary-container']!;
  tokens['--war-dropdown-border-color'] = primary;
  tokens['--war-dropdown-highlight'] = container;
  if (tokens['--war-radius-md'])
    tokens['--war-dropdown-radius'] = tokens['--war-radius-md'];
  if (tokens['--war-font-family'])
    tokens['--war-popover-font-family'] = tokens['--war-font-family'];
  const surface = themes[brand.scheme ?? 'light'].surface;
  const ratio = (a: string, b: string) =>
    Math.round((contrastRatio(a, b) ?? 0) * 100) / 100;
  const contrast: ContrastCheck[] = [
    ...base.contrast,
    {
      name: 'active item text on highlight',
      foreground: onContainer,
      background: container,
      ratio: ratio(onContainer, container),
      required: 4.5,
      pass: ratio(onContainer, container) >= 4.5,
    },
    {
      name: 'panel border on page',
      foreground: primary,
      background: surface,
      ratio: ratio(primary, surface),
      required: 3,
      pass: ratio(primary, surface) >= 3,
    },
  ];
  return {
    tokens,
    contrast,
    ok: contrast.every((check) => check.pass),
    css(scope = ':root') {
      if (!/^[\w\s.#:[\]="'>*-]+$/.test(scope))
        throw new TypeError(`Invalid scope selector: ${scope}`);
      const lines = Object.entries(tokens).map(([n, v]) => `  ${n}: ${v};`);
      return `${scope} {\n${lines.join('\n')}\n}\n`;
    },
  };
}

/** Parses a brand attribute (`#hex` or a JSON `BrandInput`) or object. */
export function parseDropdownBrand(
  input: string | BrandInput | null | undefined,
): BrandInput | undefined {
  if (!input) return undefined;
  if (typeof input === 'object') return input;
  const text = input.trim();
  if (!text.startsWith('{')) return text ? { color: text } : undefined;
  try {
    const parsed = JSON.parse(text) as Partial<BrandInput>;
    return typeof parsed.color === 'string'
      ? (parsed as BrandInput)
      : undefined;
  } catch {
    return undefined;
  }
}
