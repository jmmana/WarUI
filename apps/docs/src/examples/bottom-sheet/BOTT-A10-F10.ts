import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A10-F10',
  title:
    'Global WarUIConfig defaults provider (variant, radius, backdrop, density, locale)',
  expected:
    'Global defaults restyle sheets that set nothing; a property on the instance wins.',
  controls: [
    {
      type: 'select',
      name: 'radius',
      label: 'Instance radius',
      default: '',
      options: [
        { value: '', label: 'inherit' },
        { value: 'sm', label: 'sm' },
      ],
    },
  ],
  outside: [
    [
      'Set global defaults',
      async () => {
        const { WarUIConfig } = await import('@warlockcode/warui');
        WarUIConfig.set({
          bottomSheet: { variant: 'floating', radius: 'xl', backdrop: 'blur' },
          density: 'compact',
          locale: 'es',
        });
      },
    ],
    [
      'Reset',
      async () => {
        const { WarUIConfig } = await import('@warlockcode/warui');
        WarUIConfig.reset();
      },
    ],
  ],
});
