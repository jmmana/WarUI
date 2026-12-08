import {
  createMemoryStorageAdapter,
  createViews,
  ViewError,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';
import {
  createDemoKit,
  createStateGrid,
  createDemoBridges,
  type FilterModelHolder,
} from './_demo/state-demo.js';

const source = `const views = createViews({ kit, adapter });
await views.create("Mine", { include: ["sort"] });
views.apply(id);`;

export default {
  featureId: 'GRID-A21-F18',
  title: 'Named saved views',
  description:
    'Create, rename, duplicate and apply named views, each covering chosen slices, with a single default.',
  expectedBehavior:
    'Names are unique case-insensitively, ids stay stable on rename, and applying a view restores only its slices.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createViews',
      description:
        'Named views store with create, update, rename, duplicate, remove, apply and default.',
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
    const views = createViews({ kit, adapter: createMemoryStorageAdapter() });
    const list = demo.output('Saved views', 'No views', 'Views');
    const error = demo.output('View error', '', 'Views');
    const refresh = () => {
      list.value =
        views
          .list()
          .map((v) => `${v.name}${v.isDefault ? '*' : ''}`)
          .join(', ') || 'No views';
    };
    const guard = (work: () => Promise<unknown> | void) => {
      error.value = '';
      Promise.resolve(work()).then(refresh, (e: unknown) => {
        error.value = e instanceof ViewError ? e.code : 'error';
      });
    };
    let n = 0;
    demo.button('Save current as view', () =>
      guard(() => views.create(`View ${++n}`, { include: ['sort'] })),
    );
    demo.button('Save duplicate name', () =>
      guard(() => views.create('view 1', { include: ['sort'] })),
    );
    demo.button('Rename last view', () =>
      guard(async () => {
        const last = views.list().at(-1);
        if (last) await views.rename(last.id, `${last.name} renamed`);
      }),
    );
    demo.button('Duplicate last view', () =>
      guard(async () => {
        const last = views.list().at(-1);
        if (last) await views.duplicate(last.id);
      }),
    );
    demo.button('Make first view default', () =>
      guard(async () => {
        const first = views.list()[0];
        if (first) await views.setDefault(first.id);
      }),
    );
    demo.button('Clear sort then apply default', () => {
      grid.setSort([]);
      views.applyDefault();
    });
  },
} satisfies Example;
