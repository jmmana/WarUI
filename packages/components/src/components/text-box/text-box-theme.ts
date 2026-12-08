export type WarTextBoxThemeTokens = Readonly<Record<string, string>>;

const themes = new Map<string, WarTextBoxThemeTokens>();

/** Names a set of `--war-textbox-*` tokens usable through `theme="name"`. */
export function registerTextBoxTheme(
  name: string,
  tokens: WarTextBoxThemeTokens,
): void {
  themes.set(name, { ...tokens });
}

export function themeTokens(name: string): WarTextBoxThemeTokens {
  return themes.get(name) ?? {};
}

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two six digit hex colours. */
export function textBoxContrast(first: string, second: string): number {
  const [high, low] = [luminance(first), luminance(second)].sort(
    (a, b) => b - a,
  );
  return (high! + 0.05) / (low! + 0.05);
}
