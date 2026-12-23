import { palettes } from '@warlockcode/warui-themes';

const NAMES = { categorical: 'okabe-ito', diverging: 'orange-blue' } as const;

/** Sets the `--war-palette-N` colours of the chosen palette on the field. */
export function applyPalette(host: HTMLElement, palette: string): void {
  const name = NAMES[palette as keyof typeof NAMES] ?? 'blues';
  palettes[name].colors.forEach((color, index) =>
    host.style.setProperty(`--war-palette-${index + 1}`, color),
  );
}
