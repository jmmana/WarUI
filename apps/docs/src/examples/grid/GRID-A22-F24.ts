import type { Example } from '../../lib/examples.js';
import { moduleSources } from '../../lib/grid-snippet.js';
import { mount } from './_element/a22-f24.js';
import code from './_element/a22-f24.ts?raw';

export default {
  featureId: 'GRID-A22-F24',
  title: 'Localized and right-to-left chrome',
  description:
    'Menus, toolbar, panels, status bar and palette take their texts from the locale and mirror in right-to-left.',
  expectedBehavior:
    'Español changes every built-in text at once. Right to left mirrors the toolbar, the sidebar and the menus.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'locale',
      description: 'en or es; defaults to the closest lang.',
    },
    {
      kind: 'Property',
      name: 'localeText',
      description: 'Overrides any text; missing keys stay in English.',
    },
    {
      kind: 'Attribute',
      name: 'dir',
      description: 'rtl mirrors the grid and its chrome.',
    },
  ],
  sources: moduleSources(code),
  render: mount,
} satisfies Example;
