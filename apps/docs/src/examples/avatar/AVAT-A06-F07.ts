import { avatarThemeExample } from '../../lib/avatar-theme-example.js';

export default avatarThemeExample(
  {
    featureId: 'AVAT-A06-F07',
    title: 'Brand theme contrast check',
    description: 'createAvatarTheme() evaluates foreground and background contrast for a custom brand palette.',
    expectedBehavior: 'A contrast report shows each ratio and whether it meets the required threshold.',
    controls: [],
    render(target) {
      const output = target.ownerDocument.createElement('pre');
      const component = customElements.get('war-avatar') as (typeof HTMLElement & { createTheme?: (options: object) => { contrast: readonly { pair: string; ratio: number; passes: boolean }[] } }) | undefined;
      const result = component?.createTheme?.({ color: 'rgb(30 82 150)' });
      output.textContent = result?.contrast.map((item) => `${item.pair}: ${item.ratio.toFixed(2)}:1 ${item.passes ? 'pass' : 'review'}`).join('\n') ?? 'Theme contrast report unavailable.';
      target.append(output);
    },
  },
  [],
);
