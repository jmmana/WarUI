import { html } from 'lit';
import {
  treeCatalog,
  treeFlatData,
  treeGenerate,
  treeOrg,
  treeEditColumns,
  treeOrgColumns,
  treePathData,
} from './tree-grid-kit.js';
import { createTreeGrid } from '../../../../packages/components/src/components/tree-grid/tree-core-factory.js';
import {
  TreeAdapterScope,
  treeBindKeys,
  treeZoneBridge,
  warTreeGrid,
} from '../../../../packages/components/src/components/tree-grid/tree-adapters.js';
import { defineTreeGridOptions } from '../../../../packages/components/src/components/tree-grid/tree-types.js';
import { treeEventInspector } from '../../../../packages/components/src/components/tree-grid/tree-events.js';
import {
  createTreeGridLocator,
  TreeGridHarness,
} from '../../../../packages/components/src/components/tree-grid/tree-testing.js';
import {
  registerFeatures,
  resetFeatures,
  SelectionFeature,
  SortFeature,
  treeRegisteredFeatures,
} from '../../../../packages/components/src/components/tree-grid/tree-features.js';
import selectionSource from '../../../../packages/components/src/components/tree-grid/tree-selection.ts?raw';
import querySource from '../../../../packages/components/src/components/tree-grid/tree-query.ts?raw';
import editingSource from '../../../../packages/components/src/components/tree-grid/tree-editing.ts?raw';
import ioSource from '../../../../packages/components/src/components/tree-grid/tree-io.ts?raw';
import sizeBudget from '../../../../packages/components/src/components/tree-grid/size-budget.json';
import {
  treeBudgetReport,
  treeReleaseReport,
} from '../../../../packages/components/src/components/tree-grid/tree-size-budget.js';
import {
  treeHydrate,
  treeRenderToStaticMarkup,
} from '../../../../packages/components/src/components/tree-grid/tree-ssr.js';
import {
  treeFormFromSchema,
  treePlaygroundDefaults,
  treePlaygroundExportZip,
  treePlaygroundRestore,
  treePlaygroundSchema,
  treePlaygroundShare,
} from '../../../../packages/components/src/components/tree-grid/tree-playground.js';
import { migrateTreeGridOptions } from '../../../../packages/components/src/components/tree-grid/tree-migrate.js';
import licenseFile from '../../../../packages/components/src/components/tree-grid/third-party-licenses.json';
import {
  treeLicenseViolations,
  treeNetworkAudit,
  treeSbom,
} from '../../../../packages/components/src/components/tree-grid/tree-compliance.js';
import type { TreeSpec } from './tree-grid-specs.js';

void [
  treeCatalog,
  treeFlatData,
  treeGenerate,
  treeOrg,
  treeOrgColumns,
  treePathData,
  treeEditColumns,
  html,
];

export const treeSpecsA14: Record<string, TreeSpec> = {
  'TREE-A14-F01': [
    'Framework-Agnostic Core Instantiation',
    'createTreeGrid(host, options) mounts the grid into a plain div with no framework. Destroy removes every node and listener and the log confirms teardown, Mount creates it again, and changing the columns through setOptions keeps the expanded rows.',
    {
      data: treeOrg,
      props: { columns: treeOrgColumns, defaultExpandDepth: 1 },
      actions: {
        'Mount in a plain div': (el) => {
          const host = document.createElement('div');
          const h = createTreeGrid(host, {
            data: treeOrg,
            columns: treeOrgColumns,
            defaultExpandDepth: 0,
          });
          h.element!.expandRow('r1');
          h.setOptions({ columns: [{ field: 'name' }] });
          el.dataset.out = JSON.stringify({
            mounted: h.mounted,
            expanded: h.element!.getExpansionState().expanded,
          });
          h.destroy();
          h.destroy();
          el.dataset.out2 = String(host.children.length);
        },
      },
      events: ['war-ready', 'war-destroy'],
      state: (el) =>
        JSON.stringify({
          out: el.dataset.out,
          hostEmptyAfterDestroy: el.dataset.out2,
        }),
    },
  ],
  'TREE-A14-F02': [
    'Web Components Adapter (<war-tree-grid>)',
    'The grid is a standards-based custom element configured through attributes, properties, events and shadow parts. Changing the density or selection-mode attribute updates the grid at once and the inspector shows the reflected values. Events bubble and are composed, so a listener on the document receives them, and ::part(row) styling from the page changes the rows.',
    {
      data: treeCatalog,
      attributes: [
        ['density', 'comfortable'],
        ['selection-mode', 'single'],
      ],
      props: {
        columns: [{ field: 'name' }, { field: 'id' }],
        defaultExpandDepth: 1,
      },
      actions: {
        'Call expandAll()': (el) => {
          el.expandAll?.();
        },
        'Toggle part styling': (el) => {
          el.classList.toggle('part-demo');
        },
      },
      events: ['war-ready', 'war-row-expand', 'war-selection-changed'],
      state: (el) =>
        JSON.stringify({
          density: el.getAttribute('density'),
          selectionMode: el.getAttribute('selection-mode'),
          partDemo: el.classList.contains('part-demo'),
        }),
    },
  ],
  'TREE-A14-F03': [
    'React Adapter',
    'The adapter scope creates one core instance per component lifetime. A StrictMode style unmount and immediate remount reuses it, a real unmount destroys it, inline arrow callbacks keep one stable identity so the core is never re-created, and the typed API is null before mount.',
    {
      data: treeCatalog,
      props: {
        columns: [{ field: 'name' }, { field: 'id' }],
        defaultExpandDepth: 1,
      },
      actions: {
        'Simulate StrictMode remount': (el) => {
          const scope = new TreeAdapterScope({ data: treeCatalog });
          const host = document.createElement('div');
          scope.attach(host);
          scope.detach();
          scope.attach(host);
          el.dataset.out = JSON.stringify({ created: scope.created });
          queueMicrotask(() => {
            scope.detach();
          });
        },
        'Expand all via ref': (el) => {
          el.expandAll?.();
        },
      },
      state: (el) => JSON.stringify({ out: el.dataset.out }),
    },
  ],
  'TREE-A14-F04': [
    'Angular Adapter',
    'The zone bridge attaches grid listeners outside the Angular zone and re-enters it only for outputs the host subscribed to. Scroll and pointer events leave the change-detection counter at 0; expanding a node emits one output and one pass. Zoneless mode calls handlers directly.',
    {
      data: treeOrg,
      props: { columns: treeOrgColumns, defaultExpandDepth: 1 },
      actions: {
        'Bridge nodeToggle': (el) => {
          let cd = 0;
          const out: string[] = [];
          const zone = {
            runOutsideAngular: <T>(fn: () => T) => fn(),
            run: <T>(fn: () => T) => {
              cd++;
              return fn();
            },
          };
          treeZoneBridge(
            el,
            { 'row-expand': (d) => out.push(JSON.stringify(d)) },
            zone,
          );
          el.dispatchEvent(new CustomEvent('war-scroll'));
          el.expandAll?.();
          el.dataset.out = JSON.stringify({
            cdPasses: cd,
            outputs: out.length,
          });
        },
      },
      state: (el) => JSON.stringify({ out: el.dataset.out }),
    },
  ],
  'TREE-A14-F05': [
    'Vue Adapter',
    'Expanding in the grid updates the bound expanded-keys array, and editing the array expands or collapses the matching rows (v-model:expandedKeys). Reactive proxies are unwrapped with toRaw before they reach the core, so pushing a row renders it without a rebuild.',
    {
      data: treeCatalog,
      props: {
        columns: [{ field: 'name' }, { field: 'id' }],
        defaultExpandDepth: 0,
      },
      actions: {
        'Bind v-model keys': (el) => {
          let model: string[] = ['hw'];
          const b = treeBindKeys(el as never, {
            expandedKeys: { get: () => model, set: (k) => (model = k) },
          });
          el.expandRow('sw');
          model = ['hw', 'hw-cpu'];
          b.sync();
          el.dataset.out = JSON.stringify(model);
        },
      },
      state: (el) => JSON.stringify({ out: el.dataset.out }),
    },
  ],
  'TREE-A14-F06': [
    'Svelte Adapter',
    'The warTreeGrid action and the component produce the same grid. Changed options are applied with setOptions and no remount, bound keys stay in sync in both directions, and destroy runs when the node is removed.',
    {
      data: treeCatalog,
      props: { columns: [{ field: 'name' }], defaultExpandDepth: 1 },
      actions: {
        'Run the action': (el) => {
          const node = document.createElement('div');
          const a = warTreeGrid(node, {
            data: treeCatalog,
            defaultExpandDepth: 1,
          });
          a.update({ columns: [{ field: 'name' }] });
          const kept = node.children.length;
          a.destroy();
          el.dataset.out = JSON.stringify({
            mountedChildren: kept,
            afterDestroy: node.children.length,
          });
        },
      },
      state: (el) => JSON.stringify({ out: el.dataset.out }),
    },
  ],
  'TREE-A14-F07': [
    'TypeScript Generics for Row and Node Types',
    'WarTreeGridOptions<TRow> checks every column field against the row type, infers renderer value types from the field and types event details with the row. A typo in a field name is a compile-time error. The probe below reports the typed paths the Employee type exposes.',
    {
      data: treeOrg,
      props: { columns: treeOrgColumns, defaultExpandDepth: 1 },
      actions: {
        'Check field paths': (el) => {
          const options = defineTreeGridOptions<{
            id: string;
            name: string;
            salary: number;
          }>({
            data: [{ id: 'e1', name: 'Amy', salary: 10 }],
            columns: [{ field: 'name' }, { field: 'salary' }],
          });
          el.dataset.out = JSON.stringify(options.columns.map((c) => c.field));
        },
      },
      state: (el) => JSON.stringify({ fields: el.dataset.out }),
    },
  ],
  'TREE-A14-F08': [
    'Framework-Native Cell Renderers',
    'Columns accept a renderer with mount, update and unmount, so a framework component lives in each visible cell. The mounted count stays close to the number of drawn rows while scrolling. With recycling on, components are updated and reused instead of remounted, and nothing stays mounted after the grid is destroyed.',
    {
      data: treeGenerate(300, 1),
      props: {
        viewportRows: 14,
        rendererRecycling: true,
        columns: [
          { field: 'name' },
          {
            field: 'id',
            cellRenderer: {
              mount: (host: HTMLElement, ctx: { value: unknown }) => {
                host.textContent = String(ctx.value);
                return host;
              },
              update: (host: HTMLElement, ctx: { value: unknown }) => {
                host.textContent = String(ctx.value);
              },
              unmount: () => undefined,
            },
          },
        ],
      },
      actions: {
        'Fast scroll': (el) => {
          const nodes = el.getRootNodes();
          el.scrollToNode?.(nodes[nodes.length - 1]!.id);
        },
        'Toggle recycling': (el) => {
          el.rendererRecycling = !el.rendererRecycling;
        },
      },
      state: (el) =>
        JSON.stringify({
          mounted: (el as never as { renderers: { mountedCount: number } })
            .renderers.mountedCount,
          recycled: (el as never as { renderers: { recycled: number } })
            .renderers.recycled,
        }),
    },
  ],
  'TREE-A14-F09': [
    'Controlled and Uncontrolled State',
    'Expansion is controlled by the hash-like keys array while selection stays uncontrolled. A toggle in the grid reports the next keys through onExpandedKeysChange and the row only opens when the parent applies them. Rejecting the change keeps the row collapsed. The same behaviour holds on every adapter surface.',
    {
      data: treeCatalog,
      props: {
        columns: [{ field: 'name' }, { field: 'id' }],
        expandedKeys: ['hw'],
        defaultSelectedKeys: ['misc'],
        selectionMode: 'multiple',
      },
      actions: {
        'Toggle Software (change is reported, not applied)': (el) => {
          el.expandRow('sw');
        },
        'Apply the change': (el) => {
          el.expandedKeys = [...(el.expandedKeys as string[]), 'sw'];
        },
        'Reject the change': (el) => {
          el.expandedKeys = ['hw'];
        },
      },
      events: ['war-before-row-expand', 'war-row-expand'],
      state: (el) =>
        JSON.stringify({
          controlled: el.expandedKeys,
          expanded: (el.getExpansionState() as { expanded: string[] }).expanded,
        }),
    },
  ],
  'TREE-A14-F10': [
    'Unified Event and Lifecycle Contract',
    'Every interaction logs its canonical event name, the adapter-specific binding name for the selected framework and a payload with a normalised user or api source. The payload is identical on every framework tab and the order of events for one interaction is fixed.',
    {
      data: treeCatalog,
      props: {
        columns: [{ field: 'name' }, { field: 'id' }],
        defaultExpandDepth: 0,
        selectionMode: 'multiple',
      },
      actions: {
        'Interact and read the inspector': (el) => {
          const insp = treeEventInspector(el, 'react');
          el.expandRow('hw');
          el.selectRows(['sw']);
          el.dataset.out = JSON.stringify(
            insp.log.map((r) => [r.canonical, r.adapterName, r.source]),
          );
          insp.dispose();
        },
      },
      events: ['war-ready', 'war-row-expand', 'war-selection-changed'],
      state: (el) => JSON.stringify({ log: el.dataset.out }),
    },
  ],
  'TREE-A14-F11': [
    'Stable Test IDs',
    'With test ids on, rows, cells and toggles carry data-testid values built only from the node id and column id, so they survive sorting and reordering. Ids with special characters are escaped consistently, a prefix changes every id, and turning the option off removes every attribute.',
    {
      data: treeOrg,
      props: {
        columns: treeOrgColumns,
        defaultExpandDepth: 1,
        testIds: true,
        testIdPrefix: 'org',
      },
      actions: {
        'Turn test ids off': (el) => {
          el.testIds = false;
        },
        'Turn test ids on': (el) => {
          el.testIds = true;
        },
        'Prefix: demo': (el) => {
          el.testIdPrefix = 'demo';
        },
        'Copy selector for r1': (el) => {
          const t = (
            el as never as {
              platform: {
                testId: {
                  row(id: string): string;
                  selector(id: string): string;
                };
              };
            }
          ).platform.testId;
          el.dataset.out = t.selector(t.row('r1'));
        },
      },
      state: (el) =>
        JSON.stringify({
          stamped: el.shadowRoot?.querySelectorAll('[data-testid]').length ?? 0,
          selector: el.dataset.out,
        }),
    },
  ],
  'TREE-A14-F12': [
    'Unit Test Harness',
    'TreeGridHarness drives a live grid through ARIA, test ids and the public API: expand, select, read cells and wait for stability. Run the sample tests to see them pass. Injecting a bug makes an assertion fail with a message that names the row.',
    {
      data: treeOrg,
      props: { columns: treeOrgColumns, defaultExpandDepth: 0 },
      actions: {
        'Run tests': (el) => {
          void (async () => {
            const h = TreeGridHarness.attach(el as never);
            const out: string[] = [];
            await h.expand('r1');
            out.push(`rows after expand: ${h.getVisibleRows().length}`);
            out.push(`cell: ${await h.getCellText('e1', 'name')}`);
            h.detach();
            el.dataset.out = out.join(' | ');
          })();
        },
        'Inject a bug': (el) => {
          void (async () => {
            const h = TreeGridHarness.attach(el as never);
            try {
              await h.getRow('missing-row');
            } catch (e) {
              el.dataset.out = (e as Error).message;
            }
            h.detach();
          })();
        },
      },
      state: (el) => JSON.stringify({ out: el.dataset.out }),
    },
  ],
  'TREE-A14-F13': [
    'Tree-Shaking and Modular Features',
    'Features are separate modules. Registering only some of them removes the others from the composition below and their options are ignored with one development warning each. The sizes shown are the source sizes of each feature module, so the bar reflects what a bundler can drop.',
    {
      data: treeOrg,
      props: { columns: treeOrgColumns, defaultExpandDepth: 1 },
      actions: {
        'Register Sort only': () => {
          resetFeatures();
          registerFeatures(SortFeature);
        },
        'Register Sort and Selection': () => {
          resetFeatures();
          registerFeatures(SortFeature, SelectionFeature);
        },
        'Use selection without registering': (el) => {
          el.selectionMode = 'multiple';
        },
        'Reset to all features': () => {
          resetFeatures();
        },
      },
      state: (el) => {
        const sizes: Record<string, number> = {
          selection: selectionSource.length,
          sort: querySource.length,
          filter: 0,
          edit: editingSource.length,
          export: ioSource.length,
        };
        const on = treeRegisteredFeatures();
        return JSON.stringify({
          registered: on,
          selectionMode: el.selectionMode ?? null,
          sourceBytes: on.reduce((n, f) => n + (sizes[f] ?? 0), 0),
        });
      },
    },
  ],
  'TREE-A14-F14': [
    'Bundle Size Budgets',
    'A table of the budget entries with the measured gzip size, the budget and the change from the previous release. Selecting a release shows its sizes and flags any entry over budget. The data is generated by tools/tree-size-report.mjs, and the same check fails CI when a budget is exceeded.',
    {
      data: treeOrg,
      props: { columns: treeOrgColumns, defaultExpandDepth: 1 },
      actions: {
        'Show latest release': (el) => {
          const latest = sizeBudget.releases.at(-1)!.version;
          el.dataset.out = JSON.stringify(
            treeReleaseReport(sizeBudget as never, latest),
          );
        },
        'Simulate an over-budget entry': (el) => {
          const rows = treeBudgetReport(sizeBudget as never, {
            ...sizeBudget.releases.at(-1)!.sizes,
            'feature.sort': 10 ** 6,
          });
          el.dataset.out = JSON.stringify(rows.filter((r) => r.overBudget));
        },
      },
      state: (el) => JSON.stringify({ rows: el.dataset.out }),
    },
  ],
  'TREE-A14-F15': [
    'SSR and Hydration Safety',
    'treeRenderToStaticMarkup writes the first ssrRowCount rows as plain HTML with deterministic ids, so rows are visible before JavaScript loads. Hydration mounts the live grid over that markup, keeps the server rows until the first render is ready and reports a mismatch counter that should stay at 0.',
    {
      data: treeOrg,
      props: { columns: treeOrgColumns, defaultExpandDepth: 1 },
      actions: {
        'Render on the server and hydrate': (el) => {
          const options = {
            data: treeOrg,
            columns: [{ field: 'name' }, { field: 'salary' }],
            defaultExpandDepth: 1,
            ssrRowCount: 5,
            idSeed: 'demo',
          };
          const host = document.createElement('div');
          host.innerHTML = treeRenderToStaticMarkup(options);
          const serverRows = host.querySelectorAll('[data-key]').length;
          const result = treeHydrate(host, options);
          void result.hydrated.then((mismatches) => {
            el.dataset.out = JSON.stringify({
              serverRows,
              mismatches,
              serverMarkupRemoved: !host.querySelector('[data-war-ssr]'),
            });
            result.handle.destroy();
          });
        },
      },
      events: ['war-hydrated'],
      state: (el) => JSON.stringify({ out: el.dataset.out }),
    },
  ],
  'TREE-A14-F16': [
    'End-to-End Test Locators',
    'createTreeGridLocator finds rows by test id and ARIA, scrolls rows that are outside the DOM into view through the scroll API, and fails with an error that names the node id. Play the recorded steps to see each target scrolled to and read, including rows that start off-screen.',
    {
      data: treeGenerate(200, 1),
      props: {
        viewportRows: 10,
        columns: [{ field: 'name' }, { field: 'id' }],
      },
      actions: {
        'Play steps': (el) => {
          void (async () => {
            const loc = createTreeGridLocator(el as never, { timeout: 300 });
            const last = el.getRootNodes().at(-1)!.id;
            const log: string[] = [];
            log.push(`last row: ${await loc.row(last).cell('name').text()}`);
            try {
              await loc.row('missing-node').element();
            } catch (e) {
              log.push((e as Error).message);
            }
            el.dataset.out = JSON.stringify(log);
          })();
        },
      },
      state: (el) => JSON.stringify({ out: el.dataset.out }),
    },
  ],
  'TREE-A14-F17': [
    'Visual Regression Deterministic Mode',
    'Deterministic mode sets data-war-deterministic, which freezes animations and transitions, hides the caret and replaces the clock with a fixed date. Repeated captures of the rows are identical, and relative dates are computed from options.now so they never drift.',
    {
      data: treeOrg,
      props: {
        columns: treeOrgColumns,
        defaultExpandDepth: 1,
        deterministic: true,
      },
      actions: {
        'Deterministic on': (el) => {
          el.deterministic = true;
        },
        'Deterministic off': (el) => {
          el.deterministic = false;
        },
        'Capture twice': (el) => {
          const shot = () =>
            el.shadowRoot!.querySelector('.rg')!.innerHTML.length;
          const a = shot();
          el.collapseRow('r1');
          el.expandRow('r1');
          el.dataset.out = JSON.stringify({ same: shot() === a });
        },
      },
      state: (el) =>
        JSON.stringify({
          attribute: el.hasAttribute('data-war-deterministic'),
          now: (el as never as { platform: { currentTime: number } }).platform
            .currentTime,
          capture: el.dataset.out,
        }),
    },
  ],
  'TREE-A14-F18': [
    'Interactive Playground with Shareable Config',
    'The options form is generated from the options JSON schema. Share URL encodes the complete state into a URL fragment and restoring it gives the identical state back. Export project builds a runnable project as a zip with standard install and start commands. The playground makes no network requests.',
    {
      data: treeCatalog,
      props: {
        columns: [{ field: 'name' }, { field: 'id' }],
        defaultExpandDepth: 1,
      },
      actions: {
        'Apply options and share': (el) => {
          const state = {
            ...treePlaygroundDefaults(),
            options: {
              ...treePlaygroundDefaults().options,
              selectionMode: 'multiple',
              defaultExpandDepth: 2,
            },
          };
          Object.assign(el, state.options);
          const hash = treePlaygroundShare(state);
          const back = treePlaygroundRestore(hash);
          el.dataset.out = JSON.stringify({
            hashLength: hash.length,
            roundTrip: JSON.stringify(back) === JSON.stringify(state),
            formFields: treeFormFromSchema(treePlaygroundSchema()).length,
            zipBytes: treePlaygroundExportZip(state).length,
          });
        },
      },
      state: (el) => JSON.stringify({ out: el.dataset.out }),
    },
  ],
  'TREE-A14-F19': [
    'Devtools Debug Overlay',
    "Turn the devtools option on and press Ctrl+Alt+D to show an overlay with the rendered row range and frames per second. It flashes rows that re-render, shows a node's state when inspected and never changes grid layout, focus order or sends data. The code is loaded on demand, so a build that never enables it ships none of it.",
    {
      data: treeGenerate(2000, 2),
      props: {
        columns: [{ field: 'name' }, { field: 'id' }],
        defaultExpandDepth: 1,
        viewportRows: 30,
      },
      actions: {
        'Enable devtools': (el) => {
          el.devtools = true;
        },
        'Toggle overlay': () => {
          document.dispatchEvent(
            new KeyboardEvent('keydown', {
              key: 'd',
              ctrlKey: true,
              altKey: true,
              bubbles: true,
            }),
          );
        },
        'Inspect first node': (el) => {
          const dt = (
            el as never as {
              platform: {
                devtoolsHandle?: { inspectNode(id: string): unknown };
              };
            }
          ).platform.devtoolsHandle;
          el.dataset.out = JSON.stringify(
            dt?.inspectNode(el.getRootNodes()[0]!.id) ??
              'enable devtools first',
          );
        },
        'Disable devtools': (el) => {
          el.devtools = false;
        },
      },
      state: (el) =>
        JSON.stringify({
          inspected: el.dataset.out,
          overlay: !!document.querySelector('[data-war-devtools]'),
        }),
    },
  ],
  'TREE-A14-F20': [
    'Migration Guide and Compatibility Shim',
    'migrateTreeGridOptions converts a pasted configuration and returns the new options with a report of mapped, renamed, unsupported and unknown items. Unsupported items come with guidance, unknown keys are never dropped silently, strict mode throws, and the converted options drive the grid shown here.',
    {
      data: treeCatalog,
      props: { columns: [{ field: 'name' }], defaultExpandDepth: 0 },
      actions: {
        'Convert sample config': (el) => {
          const result = migrateTreeGridOptions({
            rowData: treeCatalog,
            columnDefs: [
              { field: 'name', headerName: 'Product' },
              { field: 'id' },
            ],
            groupDefaultExpanded: 1,
            treeData: true,
            licenseKey: 'x',
            mystery: true,
          });
          Object.assign(el, result.options);
          el.dataset.out = JSON.stringify(
            result.report.map((r) => `${r.key}:${r.status}`),
          );
        },
        'Strict mode': (el) => {
          try {
            migrateTreeGridOptions({ mystery: true }, { strict: true });
          } catch (e) {
            el.dataset.out = (e as Error).message;
          }
        },
      },
      state: (el) => JSON.stringify({ report: el.dataset.out }),
    },
  ],
  'TREE-A14-F21': [
    'Apache-2.0 Compliance and Zero-Telemetry Verification',
    'Exercise all features while a network audit wraps fetch, XMLHttpRequest, sendBeacon, WebSocket and EventSource: the request counter stays at 0. The license table lists only allowed licenses, a source scan finds no license-key or gating code, and the SBOM is generated for the release.',
    {
      data: treeOrg,
      props: {
        columns: treeOrgColumns,
        defaultExpandDepth: 1,
        selectionMode: 'multiple',
      },
      actions: {
        'Exercise all features': (el) => {
          void (async () => {
            const requests = await treeNetworkAudit(async () => {
              el.expandAll?.();
              (el as never as { selectRows(k: string[]): void }).selectRows([
                'r1',
              ]);
              el.sortModel = [{ colId: 'name', direction: 'desc' }];
              await (
                el as never as { io: { export(f: string): Promise<unknown> } }
              ).io
                .export('csv')
                .catch(() => undefined);
              await Promise.resolve();
            });
            el.dataset.out = JSON.stringify({ requests: requests.length });
          })();
        },
        'Show license table': (el) => {
          el.dataset.out = JSON.stringify({
            violations: treeLicenseViolations(licenseFile as never).length,
            licenses: [
              ...new Set(licenseFile.dependencies.map((d) => d.license)),
            ],
          });
        },
        'Download SBOM': (el) => {
          const sbom = treeSbom(licenseFile as never, '0.1.0') as {
            components: unknown[];
          };
          el.dataset.out = JSON.stringify({
            sbomComponents: sbom.components.length,
          });
        },
      },
      state: (el) => JSON.stringify({ out: el.dataset.out }),
    },
  ],
};
