import {
  BUMPS,
  releaseGuard,
  type ApiChangeClassification,
  type ApiSnapshot,
} from '../../../../scripts/api-surface/compare.mjs';
import snapshot from '../data/image-editor-api.json';
import type { Example } from './examples.js';
import { createNode } from './create-node.js';

const released = snapshot as unknown as ApiSnapshot;

const COMMAND =
  'node scripts/api-surface/guard.mjs image-editor --base <release tag> --bump patch --recipe WarImageEditorState';

const SCENARIOS = {
  none: { label: 'No change', change: () => undefined },
  optional: {
    label: 'Add optional option',
    change: ({ entries }: ApiSnapshot) => {
      entries['type:WarImageEditorExportOptions.dpi'] = {
        kind: 'member',
        type: ['number'],
        optional: true,
        direction: 'input',
      };
    },
  },
  remove: {
    label: 'Remove method',
    change: ({ entries }: ApiSnapshot) => {
      delete entries['method:war-image-editor.reset'];
    },
  },
  narrow: {
    label: 'Narrow type',
    change: ({ entries }: ApiSnapshot) => {
      const entry = entries['type:WarImageEditorExportOptions.type']!;
      entry.type = entry.type.filter((part) => part !== "'image/webp'");
    },
  },
  rename: {
    label: 'Rename event field',
    change: ({ entries }: ApiSnapshot) => {
      const name = 'type:WarImageEditorExportDetail.duration';
      entries[name.replace('duration', 'milliseconds')] = entries[name]!;
      delete entries[name];
    },
  },
} as const;

export type GuardScenario = keyof typeof SCENARIOS;

/** The released snapshot and a copy with one simulated change. */
export function createSimulation(scenario: GuardScenario) {
  const current = structuredClone(released);
  SCENARIOS[scenario].change(current);
  return { previous: released, current };
}

function createSelect(
  doc: Document,
  label: string,
  options: readonly (readonly [string, string])[],
) {
  const select = createNode(
    doc,
    'select',
    {},
    ...options.map(([value, text]) =>
      createNode(doc, 'option', { value }, text),
    ),
  );
  return {
    select,
    element: createNode(doc, 'label', {}, `${label} `, select),
  };
}

function createReport(
  doc: Document,
  scenario: GuardScenario,
  bump: ApiChangeClassification,
): Node[] {
  const { previous, current } = createSimulation(scenario);
  const result = releaseGuard(previous, current, bump);
  const verdict = `Guard ${result.isAllowed ? 'passed' : 'failed'}: ${result.differences.length} differences, required bump ${result.requiredBump}, proposed ${bump}.`;
  const groups = [...BUMPS].reverse().flatMap((severity) => {
    const found = result.differences.filter((d) => d.severity === severity);
    if (!found.length) return [];
    const items = found.map((difference) => {
      const blocked = result.offending.includes(difference)
        ? ' (blocks the release)'
        : '';
      return createNode(
        doc,
        'li',
        {},
        `${difference.name}: ${difference.explanation}${blocked}`,
      );
    });
    return [
      createNode(doc, 'h4', {}, `${severity} changes`),
      createNode(doc, 'ul', {}, ...items),
    ];
  });
  return [createNode(doc, 'p', {}, verdict), ...groups];
}

/** The snapshot of the image editor, a simulated change and the release guard. */
export const apiGuardExample: Example = {
  featureId: 'IMAG-A29-F27',
  title: 'Public API snapshot and semver guard',
  description:
    'Compares the public API of the image editor with a snapshot and says which version bump a change needs.',
  expectedBehavior:
    'With no change the guard passes a patch. Each simulated change is classified and explained, and the guard passes only when the proposed bump is at least the required one.',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'apiSnapshot()',
      description: 'Reads the public API of a component.',
    },
    {
      kind: 'Method',
      name: 'compareApiSnapshots()',
      description: 'Classifies every difference.',
    },
    {
      kind: 'Type',
      name: 'ApiChangeClassification',
      description: 'patch, minor or major.',
    },
    {
      kind: 'Method',
      name: 'releaseGuard()',
      description:
        'Compares the proposed bump with the required one (allowedBump).',
    },
  ],
  render(target) {
    const doc = target.ownerDocument;
    const change = createSelect(
      doc,
      'Simulate change',
      Object.entries(SCENARIOS).map(([key, { label }]) => [key, label]),
    );
    const bump = createSelect(
      doc,
      'Proposed bump',
      BUMPS.map((value) => [value, value]),
    );
    const report = createNode(doc, 'div', {
      role: 'status',
      'data-role': 'report',
    });
    const run = createNode(doc, 'button', { type: 'button' }, 'Run guard');
    run.addEventListener('click', () =>
      report.replaceChildren(
        ...createReport(
          doc,
          change.select.value as GuardScenario,
          bump.select.value as ApiChangeClassification,
        ),
      ),
    );
    const entries = Object.entries(released.entries).map(([name, entry]) =>
      createNode(doc, 'li', {}, `${name}: ${entry.type.join(' | ')}`),
    );
    target.append(
      createNode(
        doc,
        'div',
        { style: 'display:flex;flex-wrap:wrap;gap:0.75rem' },
        change.element,
        bump.element,
        run,
      ),
      report,
      createNode(
        doc,
        'details',
        {},
        createNode(doc, 'summary', {}, `Snapshot (${entries.length} names)`),
        createNode(doc, 'ul', { style: 'overflow-wrap:anywhere' }, ...entries),
      ),
    );
    run.click();
  },
  sources: {
    html: COMMAND,
    react: COMMAND,
    angular: COMMAND,
    vue: COMMAND,
    blazor: COMMAND,
  },
};
