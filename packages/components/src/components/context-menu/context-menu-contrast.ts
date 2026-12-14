import { contrastRatio } from '@warlockcode/warui-themes';

export interface ContextMenuContrastRow {
  name: string;
  foreground: string;
  background: string;
  ratio: number;
  required: number;
  pass: boolean;
}

const hex = (value: number) =>
  Math.max(0, Math.min(255, Math.round(value)))
    .toString(16)
    .padStart(2, '0');

/** `#rrggbb` for `rgb()`, `rgba()`, `color(srgb ...)` and `#hex` computed colours. */
export function toHex(css: string): string | undefined {
  const text = css.trim();
  if (/^#[0-9a-f]{6}$/i.test(text)) return text.toLowerCase();
  const rgb = /^rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)/i.exec(text);
  if (rgb) return `#${hex(+rgb[1]!)}${hex(+rgb[2]!)}${hex(+rgb[3]!)}`;
  const srgb = /^color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i.exec(text);
  if (srgb)
    return `#${hex(+srgb[1]! * 255)}${hex(+srgb[2]! * 255)}${hex(+srgb[3]! * 255)}`;
  return undefined;
}

export function contrastRow(
  name: string,
  foreground: string,
  background: string,
  required: number,
): ContextMenuContrastRow | undefined {
  const fg = toHex(foreground);
  const bg = toHex(background);
  if (!fg || !bg) return undefined;
  const ratio = Math.round((contrastRatio(fg, bg) ?? 0) * 100) / 100;
  return {
    name,
    foreground: fg,
    background: bg,
    ratio,
    required,
    pass: ratio >= required,
  };
}
