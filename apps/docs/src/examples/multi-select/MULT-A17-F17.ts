import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A17-F17',
  'Authoring a custom theme',
  'A theme is a set of tokens; multiSelectMissingTokens-style checks list what a theme lacks.',
  [],
  {
    setup: (f) => {
      f.options = Array.from({ length: 30 }, (_, i) => `Option ${i + 1}`);
      f.value = ['Option 2', 'Option 3'];
    },
    actions: [
      [
        'Apply theme',
        (f) => {
          f.style.setProperty(
            '--war-multiselect-panel-bg',
            'var(--war-color-surface-variant)',
          );
        },
      ],
      ['Manifest', (f) => ({ tokens: f.tokenManifest().map((t) => t.name) })],
    ],
  },
);
