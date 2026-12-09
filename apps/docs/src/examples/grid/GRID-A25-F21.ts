import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';

const source = `<war-grid dir="rtl"></war-grid>`;

export default {
  featureId: 'GRID-A25-F21',
  title: 'RTL-safe theming',
  description: 'The same styles serve left-to-right and right-to-left pages.',
  expectedBehavior:
    'Switching the direction mirrors the columns and their padding.',
  controls: [
    { name: 'rtl', label: 'Right to left', type: 'checkbox', default: true },
  ],
  api: [
    {
      kind: 'Property',
      name: 'dir',
      description: 'Direction of the grid or an ancestor.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    target.dir = values.rtl ? 'rtl' : 'ltr';
    mountGridDemo(target, { grid: createPeopleGrid(20), height: 300 });
  },
} satisfies Example;
