import { avatarThemeExample } from '../../lib/avatar-theme-example.js';
import type { Control } from '../../lib/examples.js';

const textControl = (name: string, label: string, value: string): Control => ({ name, label, type: 'text', default: value });

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F07',
    title: 'Brand theme contrast check',
    description: 'createAvatarTheme() evaluates foreground and background contrast for a custom brand palette.',
    expectedBehavior: 'Edit brand color or radius; the theme output and contrast result update.',
    controls: [textControl('brand-color', 'Brand color (rgb)', 'rgb(30 82 150)'), textControl('radius', 'Radius token', '0.75rem')],
    api: [{ kind: 'static method', name: 'createTheme()', type: 'WarAvatarBrandTheme', description: 'Builds brand tokens and reports foreground contrast.' }],
    render(target, values) {
      const output = target.ownerDocument.createElement('pre');
      const component = customElements.get('war-avatar') as (typeof HTMLElement & { createTheme?: (options: object) => { css: string; contrast: readonly { pair: string; ratio: number; passes: boolean }[] } }) | undefined;
      const result = component?.createTheme?.({ color: String(values['brand-color'] ?? 'var(--war-color-primary)'), radius: String(values.radius ?? 'var(--war-radius-full)') });
      output.textContent = result ? `${result.css}\n\n${result.contrast.map((item) => `${item.pair}: ${item.ratio.toFixed(2)}:1 ${item.passes ? 'pass' : 'review'}`).join('\n')}` : 'Theme contrast report unavailable.';
      target.append(output);
    },
  },
  [],
);
