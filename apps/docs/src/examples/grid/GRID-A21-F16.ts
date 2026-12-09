import { createUrlSync } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoBridges,
  createDemoKit,
  createStateGrid,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `const sync = createUrlSync({ kit, include: ["sort", "filter", "pagination"], history: "replace" });
sync.applyFromUrl();
grid.on("sortChanged", () => sync.write());`;

export default {
  featureId: 'GRID-A21-F16',
  title: 'URL state persistence and deep links',
  description:
    'Sort, filter and pagination are written to the URL, other parameters are kept, and over-long state is omitted with a warning.',
  expectedBehavior:
    'Sorting updates the mock address bar; pasting a bad parameter shows a warning and leaves the grid unchanged.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createUrlSync',
      description: 'Writes and applies URL state with a length limit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const grid = createStateGrid();
    const demo = mountGridDemo(target, { grid });
    const holder: FilterModelHolder = { model: {}, quick: '' };
    const kitBridges = createDemoBridges();
    void kitBridges;
    const kit = createDemoKit(grid, holder, { bridges: kitBridges.bridges });
    void kit;
    let url = 'https://app.test/orders?tab=open';
    const address = demo.output('Address bar', url, 'URL');
    const warnings = demo.log('URL warnings');
    let encoding: 'readable' | 'compressed' = 'readable';
    let maxLength = 2000;
    const env = {
      getUrl: () => url,
      write: (u: string) => {
        url = u;
        address.value = u;
      },
    };
    const sync = () =>
      createUrlSync({
        kit,
        env,
        encoding,
        maxLength,
        onWarning: (m) => warnings.add(m),
      });
    grid.on('sortChanged', () => sync().write());
    demo.select(
      'Encoding',
      [
        ['readable', 'Readable'],
        ['compressed', 'Compressed base64url'],
      ],
      (v) => {
        encoding = v as typeof encoding;
        sync().write();
      },
    );
    demo.toggle('Tiny length limit', false, (on) => {
      maxLength = on ? 20 : 2000;
      sync().write();
    });
    demo.input('Paste parameter', { type: 'text' }, (text) => {
      url = `https://app.test/orders?tab=open&gs=${text}`;
      sync().applyFromUrl();
    });
  },
} satisfies Example;
