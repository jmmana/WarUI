import type { WarChip } from '@warlockcode/warui';
import {
  chip,
  chipExample,
  chipSource,
  choice,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A09-F12',
    title: 'Visual regression and diagnostics',
    description:
      'Ships WarChip.referenceStates for screenshot and accessibility checks, deterministic seed replay (seededChipReferenceStates), and a local-only diagnostics() report that is off by default in production and never sends data anywhere.',
    expectedBehavior:
      'Selecting a reference state and theme previews the combination and displays local timings and diagnostics.',
    controls: [
      choice('state', 'Reference state', 'summarised', [
        'default',
        'filter-selected',
        'choice',
        'input',
        'suggestion',
        'count',
        'summarised',
        'status',
        'loading',
        'empty',
        'partial',
        'invalid',
        'disabled',
        'readonly',
      ]),
      choice('theme', 'Theme', 'light', ['light', 'dark', 'high-contrast']),
    ],
    async render(target, { state, theme }) {
      const { WarChip: ChipCtor, seededChipReferenceStates } = await import(
        '@warlockcode/warui'
      );
      const doc = target.ownerDocument;
      const el = chip(doc, '', [['theme', String(theme)]]) as WarChip;
      const ref = ChipCtor.referenceStates.find((item) => item.id === state);
      Object.assign(el, ref?.props ?? {});
      const panel = readout(doc, '');
      panel.setAttribute('tabindex', '0');
      panel.setAttribute('role', 'region');
      panel.setAttribute('aria-label', 'Local chip diagnostics');
      target.append(row(doc, el), panel);
      await el.updateComplete;
      const diag = el.diagnostics();
      const replay = seededChipReferenceStates(42, 3)
        .map((s) => s.id)
        .join(', ');
      panel.textContent = `state: ${String(state)} (${el.health}) · renders: ${diag.perf.renders} · budget: ${diag.perf.budgetMs} ms · warnings: ${diag.warnings.length} · localOnly: ${String(diag.localOnly)} · seed(42): [${replay}]`;
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Design'],
      ['theme', 'dark'],
    ]),
);
