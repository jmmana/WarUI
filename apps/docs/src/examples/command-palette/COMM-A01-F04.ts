import type { Example } from '../../lib/examples.js';
import {
  commandPaletteSources,
  renderCommandPalette,
} from '../../lib/command-palette-example.js';

const example: Example = {
  featureId: 'COMM-A01-F04',
  title: 'Trigger button binding',
  description:
    'A button slotted as the trigger opens the palette where there is no keyboard.',
  expectedBehavior:
    'The button opens the palette; closing it gives focus back to the button.',
  element: 'war-command-palette',
  status: 'stable',
  controls: [],
  sources: commandPaletteSources(),
  async render(target, values) {
    void values;
    await renderCommandPalette(target, { shortcut: '' });
  },
};

export default example;
