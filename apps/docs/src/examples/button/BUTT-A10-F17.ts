import { toolingExample } from '../../lib/tooling-example.js';

export default toolingExample({
  featureId: 'BUTT-A10-F17',
  title: 'Tailwind CSS compatibility via preset and data-attribute variants',
  description:
    'warTailwindPreset maps WarUI tokens into the Tailwind theme and adds war-loading:, war-disabled:, war-pressed: and war-intent-<name>: variants.',
  tag: 'war-button',
  markup: '<war-button intent="danger">Delete</war-button>',
  code: "// tailwind.config.js\nimport { warTailwindPreset } from '@warlockcode/warui';\nexport default { presets: [warTailwindPreset()] };",
  actions: [
    [
      'Show variants',
      async () => {
        const { warTailwindPreset } = await import('@warlockcode/warui');
        const preset = warTailwindPreset();
        const variants: Record<string, string> = {};
        preset.plugins[0]!({
          addVariant: (name, selector) => {
            variants[name] = selector;
          },
        });
        return JSON.stringify({ colors: preset.theme.extend.colors, variants });
      },
    ],
  ],
});
