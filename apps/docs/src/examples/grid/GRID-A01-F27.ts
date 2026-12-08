import {
  gridConformanceProps,
  runGridAdapterConformance,
  type GridAdapterProps,
  type GridAdapterView,
  type GridConformanceRow,
  type MountedGridAdapter,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import {
  ensureDemoStyles,
  mountGridView,
  type GridView,
} from './_demo/index.js';

const shared = `const columns = [
  { id: 'name', field: 'name', header: 'Name', sortable: true },
  { id: 'age', field: 'age', header: 'Age', sortable: true },
];
const props = { rows, columns, getRowId: (row) => row.id, sort, pageSize, selectionMode, label: 'People' };`;

const sources = {
  html: `<war-grid-view label="People" page-size="3" selection-mode="single"></war-grid-view>
<script type="module">
  import { defineWarGridView } from '@warlockcode/warui-core';
  defineWarGridView();
  const grid = document.querySelector('war-grid-view');
  Object.assign(grid, { rows, columns, getRowId: (row) => row.id });
  grid.sort = [{ columnId: 'age', direction: 'desc' }]; // one minimal patch
  console.log(grid.adapter.getApi().getState());
</script>`,
  react: `import { useWarGrid } from '@warlockcode/warui-react';

${shared}

function People({ sort, pageSize, selectionMode }) {
  const grid = useWarGrid({ rows, columns, getRowId: (row) => row.id, sort, pageSize, selectionMode, label: 'People' });
  return <div ref={grid.ref} />;   // grid.adapter.getApi() reaches the core
}`,
  vue: `<script setup>
import { WarGrid } from '@warlockcode/warui-vue';
${shared}
</script>

<template>
  <!-- A wrapper of <war-grid>: its properties are props, its events emits. -->
  <WarGrid :columns="columns" :row-data="rows" :page-size="pageSize"
    :selection-mode="selectionMode" label="People" @sort-change="onSort" />
</template>`,
  angular: `import { Component, signal } from '@angular/core';
import { WarGridModule } from '@warlockcode/warui-angular';

// A wrapper of <war-grid>: its properties are inputs, its events outputs.
@Component({
  imports: [WarGridModule],
  template: \`<war-grid-angular [columns]="columns" [rowData]="rows"
    [pageSize]="pageSize()" selectionMode="single" label="People" />\`,
})
export class People {
  pageSize = signal(3);
}`,
  blazor: `@using WarUI.Blazor.Generated

<WarGrid Columns="columns" RowData="rows" PageSize="3" SelectionMode="single"
    Label="People" OnSelectionChange="Selected" />`,
};

const FRAMEWORKS = [
  ['web-component', 'Web Component'],
  ['react', 'React'],
] as const;

type Props = GridAdapterProps<GridConformanceRow>;

const summary = (view: GridAdapterView) =>
  `rows ${view.rows.map((row) => row.id).join(' ')}; sort ${
    view.sort.map((s) => `${s.columnId} ${s.direction}`).join(', ') || 'none'
  }; selected ${view.selection.join(' ') || 'none'}`;

export default {
  featureId: 'GRID-A01-F27',
  title: 'Thin framework adapters over one core',
  description:
    'The <war-grid-view> element and the React useWarGrid hook only map props to one shared kernel, which owns the core, the option diffing and the ARIA grid view. The Vue, Angular, React and Blazor WarGrid components wrap <war-grid> itself.',
  expectedBehavior:
    'All tabs show identical state for identical inputs. The conformance scenario reports pass per adapter. Changing a prop updates the core with one minimal patch.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridAdapter',
      type: '(props) => adapter',
      description:
        'The kernel every adapter uses: prop diffing, core lifecycle, deferred disposal and the reference view.',
    },
    {
      kind: 'Hook',
      name: 'useWarGrid',
      type: 'hook',
      description: 'React binding: returns ref, adapter and view.',
    },
    {
      kind: 'Component',
      name: 'WarGrid',
      type: 'component',
      description:
        'Vue wrapper of <war-grid>: keep-alive keeps sorting and selection.',
    },
    {
      kind: 'Module',
      name: 'WarGridModule',
      type: 'NgModule',
      description:
        'Angular wrapper of <war-grid> (war-grid-angular): works with zone-less change detection.',
    },
    {
      kind: 'Element',
      name: '<war-grid-view>',
      type: 'custom element',
      description:
        'Web Component binding: moving the element keeps the same core.',
    },
    {
      kind: 'Method',
      name: 'adapter.getApi',
      type: '() => GridApi',
      description: 'The headless core behind any adapter.',
    },
  ],
  sources,
  async render(target) {
    const doc = target.ownerDocument;
    ensureDemoStyles(doc);
    const { harnesses } = await import('../../lib/grid-adapters-demo.js');
    // Matches the control defaults, so changing one control patches one key.
    let props: Props = {
      ...gridConformanceProps(),
      pageSize: 5,
      selectionMode: 'single',
    };

    const root = doc.createElement('div');
    root.className = 'wgd';
    const toolbar = doc.createElement('div');
    toolbar.className = 'wgd-toolbar';
    toolbar.setAttribute('role', 'group');
    toolbar.setAttribute('aria-label', 'Shared options');
    const select = (label: string, options: readonly [string, string][]) => {
      const wrapper = doc.createElement('label');
      wrapper.className = 'wgd-field';
      const element = doc.createElement('select');
      element.setAttribute('aria-label', label);
      for (const [value, text] of options) element.add(new Option(text, value));
      wrapper.append(label, element);
      toolbar.append(wrapper);
      return { wrapper, element };
    };
    const sort = select('Sort', [
      ['', 'None'],
      ['name:asc', 'Name ascending'],
      ['age:desc', 'Age descending'],
    ]);
    const pageSize = select('Page size', [
      ['5', '5'],
      ['3', '3'],
      ['2', '2'],
    ]);
    const mode = select('Selection mode', [
      ['single', 'Single'],
      ['multi', 'Multiple'],
      ['none', 'None'],
    ]);

    const parity = doc.createElement('p');
    const tablist = doc.createElement('div');
    tablist.setAttribute('role', 'tablist');
    tablist.setAttribute('aria-label', 'Live adapter');
    tablist.className = 'wgd-toolbar';
    const panels = doc.createElement('div');
    const results = doc.createElement('div');
    results.className = 'wgd-panel';
    const resultsBox = doc.createElement('div');
    resultsBox.className = 'wgd-box';
    const heading = doc.createElement('h3');
    heading.textContent = 'Conformance';
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Adapter status');
    const report = doc.createElement('ul');
    report.setAttribute('aria-label', 'Conformance results');
    resultsBox.append(heading, status, report);
    results.append(resultsBox);

    const mounted = new Map<string, MountedGridAdapter>();
    const lines = new Map<string, HTMLElement>();
    const views: GridView<GridConformanceRow>[] = [];
    const tabs: HTMLButtonElement[] = [];
    const tabPanels: HTMLElement[] = [];

    const refresh = () => {
      const seen = new Set<string>();
      for (const [key, line] of lines) {
        const adapter = mounted.get(key)?.adapter;
        if (!adapter) continue;
        const view = adapter.getView();
        seen.add(summary(view));
        const patch = Object.keys(adapter.getLastPatch() ?? {}).join(', ');
        line.textContent = `State: ${summary(view)}. Last patch: ${patch || 'none'}.`;
      }
      parity.textContent =
        mounted.size === FRAMEWORKS.length
          ? `All adapters show identical state: ${seen.size === 1 ? 'yes' : 'no'}.`
          : 'Loading adapters…';
    };

    const choose = (index: number, focus: boolean) => {
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.className = selected ? 'wgd-btn primary' : 'wgd-btn';
        // The portal styles selected tabs itself: state the colors explicitly.
        tab.style.cssText = selected
          ? 'background:var(--wgd-accent);border-color:var(--wgd-accent);color:var(--wgd-on-accent)'
          : '';
        tab.tabIndex = selected ? 0 : -1;
        const panel = tabPanels[i];
        if (panel) panel.hidden = !selected;
      });
      if (focus) tabs[index]?.focus();
      // Panels are laid out only while visible: let the grid measure again.
      views[index]?.refresh();
    };

    FRAMEWORKS.forEach(([key, label], index) => {
      const tab = doc.createElement('button');
      tab.type = 'button';
      tab.setAttribute('role', 'tab');
      tab.id = `grid-a01-f27-tab-${key}`;
      tab.setAttribute('aria-controls', `grid-a01-f27-panel-${key}`);
      tab.textContent = label;
      tab.addEventListener('click', () => choose(index, false));
      tab.addEventListener('keydown', (event) => {
        const next = (
          {
            ArrowRight: index + 1,
            ArrowLeft: index - 1,
            Home: 0,
            End: FRAMEWORKS.length - 1,
          } as Record<string, number>
        )[event.key];
        if (next === undefined) return;
        event.preventDefault();
        choose((next + FRAMEWORKS.length) % FRAMEWORKS.length, true);
      });
      tabs.push(tab);
      tablist.append(tab);
      const panel = doc.createElement('div');
      panel.setAttribute('role', 'tabpanel');
      panel.id = `grid-a01-f27-panel-${key}`;
      panel.setAttribute('aria-labelledby', tab.id);
      // The adapter keeps its own reference view here; the styled grid below shows the same core.
      const host = doc.createElement('div');
      host.hidden = true;
      const gridHost = doc.createElement('div');
      const line = doc.createElement('p');
      lines.set(key, line);
      panel.append(host, gridHost, line);
      panels.append(panel);
      tabPanels.push(panel);
      void harnesses[key](host)
        .mount({ ...props, label: `People (${label})` })
        .then(async (adapter) => {
          mounted.set(key, adapter);
          const view = mountGridView<GridConformanceRow>(
            gridHost,
            adapter.adapter.getApi() as never,
            {
              label: `People (${label})`,
              height: 230,
              selection: 'single',
              editable: false,
            },
          );
          views[index] = view;
          adapter.adapter.subscribe(refresh);
          await adapter.adapter.settled();
          view.refresh();
          refresh();
        })
        .catch((error: unknown) => {
          line.textContent = `The ${label} adapter could not load: ${String(error)}`;
        });
    });

    const apply = async () => {
      const [column, direction] = sort.element.value.split(':');
      props = {
        ...gridConformanceProps(),
        ...(column && {
          sort: [
            {
              columnId: column,
              direction: direction === 'desc' ? 'desc' : 'asc',
            },
          ],
        }),
        pageSize: Number(pageSize.element.value),
        selectionMode: mode.element.value as 'single' | 'multi' | 'none',
      };
      await Promise.all(
        FRAMEWORKS.map(async ([key, label]) => {
          const adapter = mounted.get(key);
          if (!adapter) return;
          await adapter.update({ ...props, label: `People (${label})` });
          await adapter.adapter.settled();
        }),
      );
      for (const view of views) view?.refresh();
      refresh();
      status.value = 'Shared options applied to every adapter.';
    };
    for (const control of [sort, pageSize, mode])
      control.element.addEventListener('change', () => void apply());

    const scratch = doc.createElement('div');
    scratch.hidden = true;
    const run = doc.createElement('button');
    run.type = 'button';
    run.className = 'wgd-btn';
    run.textContent = 'Run conformance scenario';
    run.addEventListener('click', () => {
      run.disabled = true;
      status.value = 'Running the conformance scenario…';
      report.replaceChildren();
      void (async () => {
        let passed = 0;
        for (const [key, label] of FRAMEWORKS) {
          const result = await runGridAdapterConformance({
            ...harnesses[key](scratch),
            name: label,
          });
          const total = result.results.length;
          const ok = result.results.filter((r) => r.passed).length;
          if (result.passed) passed++;
          const item = doc.createElement('li');
          const failed = result.results.find((r) => !r.passed);
          item.textContent = `${label}: ${result.passed ? 'pass' : 'fail'} (${ok}/${total})${failed ? ` — ${failed.title}: ${failed.error}` : ''}`;
          report.append(item);
        }
        status.value = `Conformance: ${passed} of ${FRAMEWORKS.length} adapters pass.`;
        run.disabled = false;
      })();
    });
    toolbar.append(run);

    root.append(toolbar, tablist, panels, parity, results, scratch);
    target.append(root);
    choose(0, false);
    refresh();
  },
} satisfies Example;
