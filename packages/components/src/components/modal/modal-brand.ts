import { createTheme, type BrandInput } from '@warlockcode/warui-themes';

/** Applies a theme built from a few brand values to one modal only. */
export function applyModalBrand(modal: HTMLElement, brand: BrandInput) {
  const theme = createTheme(brand);
  for (const [name, value] of Object.entries(theme.tokens))
    modal.style.setProperty(name, value);
  return theme.contrast;
}
