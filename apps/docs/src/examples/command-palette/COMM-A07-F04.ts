import type { Example } from '../../lib/examples.js';
import {
  COMMAND_PALETTE_ITEMS,
  commandPaletteSources,
  renderCommandPalette,
} from '../../lib/command-palette-example.js';

const example: Example = {
  featureId: 'COMM-A07-F04',
  title: 'Async provider with loading state',
  description:
    'A provider function searches on a server; an AbortSignal cancels the search a newer one replaces.',
  expectedBehavior:
    'Loading shows while the provider works, and an older answer never replaces a newer one.',
  element: 'war-command-palette',
  status: 'stable',
  controls: [
    { name: 'delay', label: 'Delay (ms)', type: 'number', default: 600 },
  ],
  sources: commandPaletteSources(
    '',
    'palette.provider = (query, { signal }) =>\n    fetch(`/search?q=${encodeURIComponent(query)}`, { signal }).then((r) => r.json());',
  ),
  async render(target, values) {
    await renderCommandPalette(target, {
      shortcut: '',
      provider: (query) =>
        new Promise((resolve) => {
          const matches = COMMAND_PALETTE_ITEMS.filter((item) =>
            item.title.toLowerCase().includes(query.toLowerCase()),
          );
          setTimeout(() => resolve(matches), Number(values.delay));
        }),
    });
  },
};

export default example;
