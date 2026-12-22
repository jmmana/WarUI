import type { Example } from '../../lib/examples.js';
import {
  commandPaletteSources,
  renderCommandPalette,
} from '../../lib/command-palette-example.js';

const example: Example = {
  featureId: 'COMM-A16-F06',
  title: 'Provider error state with retry',
  description: 'A provider that fails shows a message and a Retry button.',
  expectedBehavior:
    'The first search fails; Retry runs it again and shows the results.',
  element: 'war-command-palette',
  status: 'stable',
  controls: [],
  sources: commandPaletteSources('', 'palette.provider = searchOnServer;'),
  async render(target, values) {
    void values;
    let attempts = 0;
    await renderCommandPalette(target, {
      shortcut: '',
      provider: () =>
        attempts++
          ? Promise.resolve([{ title: 'Back online' }])
          : Promise.reject(new Error('offline')),
    });
  },
};

export default example;
