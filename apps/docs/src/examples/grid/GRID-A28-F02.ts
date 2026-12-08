import {
  collectEnvironment,
  createBenchRunner,
  createScenarioRegistry,
  environmentFieldKeys,
  type ColumnDef,
  type EnvironmentFieldKey,
  type EnvironmentInfo,
  type EnvironmentOverrides,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

interface EnvRow {
  key: string;
  field: string;
  value: string;
  source: string;
}

const labels: Record<EnvironmentFieldKey, string> = {
  browserName: 'Browser name',
  browserVersion: 'Browser version',
  userAgent: 'User agent',
  os: 'Operating system',
  logicalCores: 'Logical cores',
  deviceMemoryGb: 'Device memory (GB)',
  devicePixelRatio: 'Device pixel ratio',
  viewport: 'Viewport',
  pageZoom: 'Page zoom (%)',
  timerResolutionMs: 'Timer resolution (ms)',
  powerSaving: 'Data saver',
  warGridVersion: 'WarGrid version',
  harnessVersion: 'Harness version',
  timestamp: 'Timestamp (UTC)',
  cpuModel: 'CPU model',
  machineLabel: 'Machine label',
};

const optional: EnvironmentFieldKey[] = [
  'deviceMemoryGb',
  'pageZoom',
  'timerResolutionMs',
  'powerSaving',
];

const columns: ColumnDef<EnvRow>[] = [
  { id: 'field', header: 'Field', field: 'field' },
  { id: 'value', header: 'Value', field: 'value', width: 260 },
  { id: 'source', header: 'Source', field: 'source' },
];

const source = `const info = collectEnvironment({ overrides: { cpuModel: 'M2 Pro' } });
info.fields.browserName; // { value: 'Chrome', source: 'detected' }
const runner = createBenchRunner({ environmentOverrides: { machineLabel: 'Laptop A' } });
const result = await runner.run('standard-10k-x-20');
result.environment; // stamped when the run started`;

function describe(info: EnvironmentInfo): EnvRow[] {
  return environmentFieldKeys.flatMap((key) => {
    const field = info.fields[key];
    if (!field) return [];
    return [
      {
        key,
        field: labels[key],
        value: field.value === null ? 'Unavailable' : String(field.value),
        source: field.source,
      },
    ];
  });
}

export default {
  featureId: 'GRID-A28-F02',
  title: 'Environment metadata capture',
  description:
    'Records browser, OS, hardware hints and versions with a provenance label for every field.',
  expectedBehavior:
    'The panel lists detected values with a source label. Running a benchmark stamps the current metadata on the result; editing overrides affects subsequent runs only.',
  controls: [
    {
      name: 'optional',
      label: 'Include optional fields',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'collectEnvironment',
      description: 'Collects environment metadata. Never throws.',
    },
    {
      kind: 'Type',
      name: 'EnvironmentInfo',
      description: 'Fields with provenance, plus warnings.',
    },
    {
      kind: 'Property',
      name: 'runResult.environment',
      description: 'Environment stamped on every run result.',
    },
    {
      kind: 'Property',
      name: 'environmentOverrides',
      description: 'User-entered values, marked user-entered in exports.',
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
    const exclude = values.optional ? [] : optional;
    let overrides: EnvironmentOverrides = {};
    const demo = mountGridDemo<EnvRow>(target, {
      label: 'Environment metadata',
      data: [],
      columns,
      gridOptions: { getRowId: (row: EnvRow) => row.key },
      hideStatus: true,
      selection: 'none',
    });
    const registry = createScenarioRegistry();
    registry.register({
      id: 'env-probe',
      label: 'Environment probe',
      operation: 'probe',
      rows: 0,
      columns: 0,
      mount() {},
    });
    const runner = createBenchRunner({ registry, iterations: 1 });

    const box = demo.box('Metadata list');
    const list = target.ownerDocument.createElement('dl');
    box.append(list);
    const warnings = demo.output(
      'Metadata warnings',
      'No warnings',
      'Warnings',
    );
    const stamped = demo.output('Run environment', 'No run yet', 'Run stamp');

    const refresh = () => {
      const info = collectEnvironment({ overrides, exclude });
      demo.grid.setRows(describe(info));
      demo.refresh();
      list.replaceChildren();
      for (const row of describe(info)) {
        const dt = target.ownerDocument.createElement('dt');
        dt.textContent = row.field;
        const dd = target.ownerDocument.createElement('dd');
        dd.textContent = `${row.value} (${row.source})`;
        list.append(dt, dd);
      }
      warnings.value = info.warnings.length
        ? info.warnings.join(' ')
        : 'No warnings';
    };

    demo.input('CPU model', { placeholder: 'e.g. Apple M2' }, (value) => {
      overrides = { ...overrides, cpuModel: value };
      runner.setEnvironmentOverrides(overrides);
    });
    demo.input('Machine label', { placeholder: 'e.g. Laptop A' }, (value) => {
      overrides = { ...overrides, machineLabel: value };
      runner.setEnvironmentOverrides(overrides);
    });
    demo.button('Refresh metadata', refresh);
    const run = demo.button(
      'Run benchmark',
      () => {
        run.disabled = true;
        runner
          .run('env-probe', { iterations: 1 })
          .then((result) => {
            const f = result.environment.fields;
            const part = (key: EnvironmentFieldKey) =>
              `${labels[key]}: ${f[key]?.value ?? 'Unavailable'} (${f[key]?.source ?? 'unavailable'})`;
            stamped.value = `Run stamped. ${part('machineLabel')}; ${part('cpuModel')}; ${part('browserName')}`;
          })
          .finally(() => {
            run.disabled = false;
          });
      },
      { primary: true },
    );
    refresh();
  },
} satisfies Example;
