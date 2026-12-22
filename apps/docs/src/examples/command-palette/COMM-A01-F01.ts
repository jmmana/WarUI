import type { Example } from '../../lib/examples.js';
import {
  commandPaletteSources,
  renderCommandPalette,
} from '../../lib/command-palette-example.js';

const example: Example = {
  featureId: 'COMM-A01-F01',
  title: 'Default global hotkey',
  description:
    'Ctrl+K, or Command+K on Apple devices, opens the palette from anywhere in the page.',
  expectedBehavior:
    'The palette opens with focus in the search box; Escape closes it and focus returns. The shortcut can be changed or emptied.',
  element: 'war-command-palette',
  status: 'stable',
  controls: [
    { name: 'shortcut', label: 'Shortcut', type: 'text', default: 'mod+k' },
  ],
  sources: commandPaletteSources(' shortcut="mod+k"'),
  async render(target, values) {
    await renderCommandPalette(target, { shortcut: String(values.shortcut) });
  },
};

export default example;
