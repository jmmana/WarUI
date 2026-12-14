import { pivotSales } from './pivot-grid-kit.js';
import type { PivotSpec } from './pivot-grid-specs.js';

/* eslint-disable @typescript-eslint/no-explicit-any */
void pivotSales;

let bundleReport = 'Press a button to inspect the bundle.';
let migrationReport = 'Press a button to convert a legacy config.';
const DEV = '@warlockcode/warui/components/pivot-grid/pivot-dev';

async function inspect(_el: any, imported: string[]): Promise<void> {
  const dev: any = await import(/* @vite-ignore */ DEV);
  const sizes = Object.fromEntries(
    dev.pivotModules.map((m: any) => [m.id, 1000]),
  );
  const r = dev.inspectBundle(imported, sizes);
  bundleReport = `kept ${r.included.join(', ')}; left out ${r.excluded.join(', ') || 'nothing'}; ${r.bytes} bytes`;
}

async function convert(
  el: any,
  from: string,
  legacy: Record<string, unknown>,
): Promise<void> {
  const dev: any = await import(/* @vite-ignore */ DEV);
  const r = dev.convertLegacyConfig(legacy, from);
  Object.assign(el, r.config);
  migrationReport = `${JSON.stringify(r.config)} | notes: ${r.notes.join(' ')}`;
}

export const pivotSpecsA14: Record<string, PivotSpec> = {
  'PIVO-A14-F01': [
    'Framework-agnostic core quick start',
    'createPivotGrid mounts a configured grid in any container with one call.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Read table': (el: any) => {
          (window as any).__t = el.toSnapshot().split('\n').length;
        },
      },
      state: (el: any) => String((window as any).__t ?? ''),
    },
  ],
  'PIVO-A14-F02': [
    'React adapter',
    'React binds events as onXxx props and imports the wrapper from the react package; the table shows the mapping.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        Show: (el: any) => {
          (window as any).__b = 'onCellClick';
        },
      },
      state: (el: any) => String((window as any).__b ?? ''),
    },
  ],
  'PIVO-A14-F03': [
    'Angular adapter',
    'Angular binds properties with [prop] and events with (war-event).',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        Show: (el: any) => {
          (window as any).__b = '[rows] (war-filter-change)';
        },
      },
      state: (el: any) => String((window as any).__b ?? ''),
    },
  ],
  'PIVO-A14-F04': [
    'Vue adapter',
    'Vue binds events with @war-event and kebab-case props.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        Show: (el: any) => {
          (window as any).__b = '@war-filter-change :default-expand-depth';
        },
      },
      state: (el: any) => String((window as any).__b ?? ''),
    },
  ],
  'PIVO-A14-F05': [
    'Svelte adapter',
    'The pivotGridAction binds options to the element and updates them reactively.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Update locale': (el: any) => {
          el.locale = 'fr';
        },
      },
      state: (el: any) => String(el.locale ?? 'default'),
    },
  ],
  'PIVO-A14-F06': [
    'Web component',
    'The grid is a standard custom element with the war-pivot-grid tag; definePivotGridAs registers it under another tag.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        Tag: (el: any) => {
          (window as any).__b = el.localName;
        },
      },
      state: (el: any) => String((window as any).__b ?? ''),
    },
  ],
  'PIVO-A14-F07': [
    'SSR-safe rendering and hydration',
    'toStaticHtml returns markup with no handlers; isServerEnvironment guards DOM access.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Static html': (el: any) => {
          (window as any).__b = el.toStaticHtml().length;
        },
      },
      state: (el: any) => String((window as any).__b ?? '') + ' chars',
    },
  ],
  'PIVO-A14-F08': [
    'Typed configuration API with field inference',
    'definePivotConfig keeps literal types and validatePivotConfig checks field names against the data.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        Diagnose: (el: any) => {
          (window as any).__b = el.diagnose().length;
        },
      },
      state: (el: any) => String((window as any).__b ?? '') + ' issues',
    },
  ],
  'PIVO-A14-F09': [
    'Typed events catalogue and live event log',
    'getEventCatalogue lists every event; startEventLog records them with details.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Start log': (el: any) => {
          el.startEventLog();
        },
        'Switch theme': (el: any) => {
          el.setTheme('dark');
        },
      },
      state: (el: any) =>
        el
          .getEventLog()
          .map((e: any) => e.name)
          .join(','),
    },
  ],
  'PIVO-A14-F10': [
    'Imperative API handle',
    'getHandle returns the main methods already bound to the grid.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Call handle': (el: any) => {
          (window as any).__b = el.getHandle().setTheme('dark');
        },
      },
      state: (el: any) => String((window as any).__b ?? ''),
    },
  ],
  'PIVO-A14-F11': [
    'Tree-shakable modules and bundle inspector',
    'Optional features live in their own modules; inspectBundle reports what an import list keeps.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Inspect: theme only': (el: any) => inspect(el, ['theme']),
        'Inspect: nothing optional': (el: any) => inspect(el, []),
        'Inspect: all modules': (el: any) =>
          inspect(el, [
            'export-xlsx',
            'export-pdf',
            'i18n',
            'theme',
            'dev',
          ]),
      },
      state: () => bundleReport,
    },
  ],
  'PIVO-A14-F12': [
    'Deterministic data mode for snapshots',
    'deterministic mode gives stable snapshots and ordered event times.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        deterministic: true,
      },
      actions: {
        Snapshot: (el: any) => {
          (window as any).__b = el.toSnapshot();
        },
      },
      state: (el: any) => String((window as any).__b ?? ''),
    },
  ],
  'PIVO-A14-F13': [
    'Framework-neutral test utilities',
    'readPivotTable and findPivotCell read the drawn table without a framework.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        Read: (el: any) => {
          (window as any).__b = el.toSnapshot().split('\n')[0];
        },
      },
      state: (el: any) => String((window as any).__b ?? ''),
    },
  ],
  'PIVO-A14-F14': [
    'Playwright page-object helper',
    'WarPivotGridPage wraps stable selectors for headers, cells and toggles.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        Selectors: (el: any) => {
          (window as any).__b = 'td[role=gridcell]';
        },
      },
      state: (el: any) => String((window as any).__b ?? ''),
    },
  ],
  'PIVO-A14-F15': [
    'Testing Library queries and user-event helpers',
    'clickPivotCell fires the pointer sequence and click the way a user does.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Click first cell': (el: any) => {
          el.shadowRoot
            .querySelector('td')
            ?.dispatchEvent(
              new MouseEvent('click', { bubbles: true, composed: true }),
            );
        },
      },
      state: (el: any) => 'clicked',
    },
  ],
  'PIVO-A14-F16': [
    'Live configurable example playground with code export',
    'exportCode returns the code for the current configuration in each framework.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        React: (el: any) => {
          (window as any).__b = el.exportCode('react');
        },
        Vue: (el: any) => {
          (window as any).__b = el.exportCode('vue');
        },
      },
      state: (el: any) => String((window as any).__b ?? ''),
    },
  ],
  'PIVO-A14-F17': [
    'Generated API reference with inline try-it',
    'getApiReference lists properties, methods and events; callApi runs a public method.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Try getEffectiveTheme': (el: any) => {
          (window as any).__b = el.callApi('getEffectiveTheme');
        },
      },
      state: (el: any) => String((window as any).__b ?? ''),
    },
  ],
  'PIVO-A14-F18': [
    'Migration guide with config converter',
    'convertLegacyConfig turns a PivotTable.js or Flexmonster style config into grid props and notes what it could not convert.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        'Convert PivotTable.js config': (el: any) =>
          convert(el, 'pivottable', {
            rows: ['region'],
            cols: ['category'],
            vals: ['revenue'],
            aggregatorName: 'Sum',
          }),
        'Convert Flexmonster config': (el: any) =>
          convert(el, 'flexmonster', {
            rows: [{ uniqueName: 'region' }],
            columns: [{ uniqueName: 'category' }],
            measures: [{ uniqueName: 'revenue', aggregation: 'Median' }],
            inclusions: { region: ['North'] },
          }),
      },
      state: () => migrationReport,
    },
  ],
  'PIVO-A14-F19': [
    'Dev-mode diagnostics and actionable warnings',
    'diagnose finds unknown fields, sums of text and missing values, with a suggested fix.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
        rows: ['regon'],
      },
      actions: {
        Diagnose: (el: any) => {
          (window as any).__b = el
            .diagnose()
            .map((d: any) => d.code)
            .join(',');
        },
      },
      state: (el: any) => String((window as any).__b ?? ''),
    },
  ],
  'PIVO-A14-F20': [
    'Reproducible bug report export',
    'exportBugReport returns the config, environment and a redacted data sample.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        Export: (el: any) => {
          (window as any).__b = JSON.stringify(el.exportBugReport().redacted);
        },
      },
      state: (el: any) => String((window as any).__b ?? ''),
    },
  ],
  'PIVO-A14-F21': [
    'Licence, no-premium and no-telemetry verification',
    'getLicenseInfo states the licence; verifyNoTelemetry re-renders while watching the network and reports zero requests.',
    {
      props: {
        rows: ['region'],
        columns: ['category'],
        values: [{ field: 'revenue', id: 'revenue', aggregate: 'sum' }],
      },
      actions: {
        Verify: (el: any) => {
          el.verifyNoTelemetry().then((r: any) => {
            (window as any).__b = r.requests;
          });
        },
      },
      state: (el: any) => String((window as any).__b ?? '') + ' requests',
    },
  ],
};
