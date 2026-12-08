/** Brand theming kit for WarFileUploader. */

function channel(v: number): number {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

const WHITE = 0xffffff;
const BLACK = 0;
const toHex = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;

export function luminance(color: string | number): number {
  const n =
    typeof color === 'number'
      ? color
      : Number.parseInt(color.replace('#', ''), 16);
  return (
    0.2126 * channel((n >> 16) & 255) +
    0.7152 * channel((n >> 8) & 255) +
    0.0722 * channel(n & 255)
  );
}

/** WCAG contrast ratio of two `#rrggbb` colours. */
export function contrast(a: string | number, b: string | number): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}

export interface Theme {
  /** CSS declarations to put on the uploader or a parent. */
  css: string;
  tokens: Record<string, string>;
  /** Contrast of the brand colour against the surface and of text against the brand. */
  contrast: { onSurface: number; text: number; passes: boolean };
}

export function createTheme(options: {
  brand: string;
  radius?: number;
  surface?: string;
}): Theme {
  const surface = options.surface ?? toHex(WHITE);
  const text = toHex(
    contrast(options.brand, WHITE) >= contrast(options.brand, BLACK)
      ? WHITE
      : BLACK,
  );
  const tokens = {
    '--war-uploader-accent': options.brand,
    '--war-uploader-border-color': options.brand,
    '--war-uploader-surface': surface,
    '--war-uploader-radius': `${String(options.radius ?? 8)}px`,
  };
  const onSurface = contrast(options.brand, surface);
  const onBrand = Math.max(
    contrast(options.brand, WHITE),
    contrast(options.brand, BLACK),
  );
  return {
    tokens,
    css: Object.entries({ ...tokens, '--war-uploader-text': text })
      .map(([k, v]) => `${k}: ${v};`)
      .join(' '),
    contrast: {
      onSurface,
      text: onBrand,
      passes: onSurface >= 3 && onBrand >= 4.5,
    },
  };
}
