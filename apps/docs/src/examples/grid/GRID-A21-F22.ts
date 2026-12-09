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

const source = `const views = createViews({ kit, adapter, canEditView: (v, owner) => v.owner === owner });`;

export default {
  featureId: 'GRID-A21-F22',
  title: 'Shared and scoped views with permissions metadata',
  description:
    'Views carry scope, owner and read-only flags; read-only views cannot be changed and copying yields a personal view.',
  expectedBehavior:
    'Updating a read-only shared view is rejected with VIEW_READ_ONLY; a copy is personal with a provenance reference.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createViews',
      description:
        'Supports scope, owner, readOnly, publish, copy and canEditView.',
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
    const views = createViews({
      kit,
      adapter: createMemoryStorageAdapter(),
      privacy: { sensitiveColumns: ['balance'], redactFilterValues: 'remove' },
    });
    const list = demo.output('Views by scope', 'No views', 'Scoped views');
    const error = demo.output('Scope error', '', 'Scoped views');
    const refresh = () => {
      list.value =
        views
          .list()
          .map((v) => `${v.scope}:${v.name}${v.copiedFrom ? ' (copy)' : ''}`)
          .join(' | ') || 'No views';
    };
    const guard = (work: () => Promise<unknown>) => {
      error.value = '';
      work().then(refresh, (e: unknown) => {
        error.value = e instanceof ViewError ? e.code : 'error';
      });
    };
    demo.button('Create read-only team view', () =>
      guard(() =>
        views.create('Team overview', {
          scope: 'team',
          readOnly: true,
          include: ['sort'],
        }),
      ),
    );
    demo.button('Create personal view', () =>
      guard(() => views.create('My view', { include: ['sort'] })),
    );
    demo.button('Update team view', () =>
      guard(async () => {
        const v = views.list().find((x) => x.scope === 'team');
        if (v) await views.update(v.id);
      }),
    );
    demo.button('Copy team view', () =>
      guard(async () => {
        const v = views.list().find((x) => x.scope === 'team');
        if (v) await views.copy(v.id);
      }),
    );
    demo.button('Publish personal view globally', () =>
      guard(async () => {
        const v = views
          .list()
          .find((x) => x.scope === 'personal' && !x.copiedFrom);
        if (v) await views.publish(v.id, 'global');
      }),
    );
  },
} satisfies Example;
