import { createTheme } from '@warlockcode/warui-themes';
import type { TabsHost } from '../tabs-host.js';

/** Sets the theme tokens of `brand` on the tabs host. */
export function applyBrand(host: TabsHost): void {
  try {
    for (const [name, value] of Object.entries(createTheme(host.brand!).tokens))
      host.style.setProperty(name, value);
  } catch (error) {
    host.report('brand', error);
  }
}
