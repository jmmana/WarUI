import type { Example } from '../../lib/examples.js';
import {
  commandPaletteSources,
  renderCommandPalette,
} from '../../lib/command-palette-example.js';

const example: Example = {
  featureId: 'COMM-A08-F01',
  title: 'Named groups with headings',
  description:
    'Items that share a group are listed under its heading, with an icon and secondary text.',
  expectedBehavior:
    'Arrows, Home and End move across the groups; typing hides the groups with no match.',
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
