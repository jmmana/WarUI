import type { WarButtonGroup } from '@warlockcode/warui';
import {
  buttonGroupExample,
  choice,
  groupOf,
  groupSource,
} from '../../lib/button-group-example.js';

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A09-F12',
    title: 'Visual regression and diagnostics',
    description:
      'Ships WarButtonGroup.referenceStates for screenshot and accessibility checks, deterministic seed replay (seededButtonGroupReferenceStates), and a local-only diagnostics() report that is off by default in production.',
    expectedBehavior:
      'Selecting a reference state previews the combination and displays local timings and diagnostics.',
    controls: [
      choice('state', 'Reference state', 'single-selected', [
        'default',
        'single-selected',
        'multiple-selected',
        'vertical',
        'spaced',
        'block',
        'summarised',
        'disabled',
        'readonly',
        'loading',
        'empty',
        'partial',
        'invalid',
      ]),
    ],
    async render(target, { state }) {
      const {
        WarButtonGroup: GroupCtor,
        seededButtonGroupReferenceStates,
      } = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const ref = GroupCtor.referenceStates.find((item) => item.id === state);
      const group = groupOf(doc, ref?.buttons ?? ['Cut', 'Copy', 'Paste']) as WarButtonGroup;
      Object.assign(group, ref?.props ?? {});
      const panel = doc.createElement('output');
      panel.style.display = 'block';
      panel.style.marginBlockStart = '0.5rem';
      panel.setAttribute('tabindex', '0');
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-label', 'Local button group diagnostics');
      target.append(group, panel);
      await group.updateComplete;
      const diag = group.diagnostics();
      const replay = seededButtonGroupReferenceStates(42, 3)
        .map((s) => s.id)
        .join(', ');
      panel.textContent = `state: ${String(state)} (${group.health}) · renders: ${diag.perf.renders} · budget: ${diag.perf.budgetMs} ms · warnings: ${diag.warnings.length} · localOnly: ${String(diag.localOnly)} · seed(42): [${replay}]`;
    },
  },
  (frame) =>
    groupSource(
      frame,
      ['Left', 'Center', 'Right'],
      [
        ['label', 'Alignment'],
        ['mode', 'single'],
        ['value', 'Center'],
      ],
    ),
);
