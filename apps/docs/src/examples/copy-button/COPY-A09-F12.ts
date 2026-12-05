import {
  choice,
  copyButtonExample,
  copyButtonSource,
  plainButton,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A09-F12',
    title: 'Visual regression and diagnostics',
    description:
      'Ships a curated gallery of reference states and an optional local-only diagnostics panel that is off by default in production.',
    expectedBehavior:
      'Toggle the local diagnostics panel or replay a reference state seed: timings and warnings stay local and keyboard operable.',
    controls: [
      toggle('diagnosticsEnabled', 'Enable diagnostics panel', true),
      choice('seed', 'Reference state seed', '101', [
        '101',
        '102',
        '103',
        '106',
        '107',
        '112',
      ]),
    ],
    async render(target, state) {
      const { COPY_BUTTON_REFERENCE_STATES } = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const active = plainButton(target, 'Diagnostics target', [
        ['value', 'visual-regression-check'],
      ]) as HTMLElement & {
        diagnosticsEnabled: boolean;
        replaySeed: (seed: number) => unknown;
      };
      active.diagnosticsEnabled = Boolean(state.diagnosticsEnabled);
      const report = active.replaySeed(Number(state.seed) || 101);

      const summary = doc.createElement('pre');
      summary.textContent = `Reference states available: ${COPY_BUTTON_REFERENCE_STATES.length}\nReplayed seed ${state.seed}:\n${JSON.stringify(report, null, 2)}`;

      const gallery = doc.createElement('div');
      gallery.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:0.5rem;';
      for (const ref of COPY_BUTTON_REFERENCE_STATES.slice(0, 6)) {
        const attrs = Object.entries(ref.attributes) as [string, string | true][];
        plainButton(gallery, ref.label, attrs);
      }

      target.append(doc.createElement('br'), gallery, summary);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Diagnostics target', [
      ['value', 'visual-regression-check'],
      ['diagnostics-enabled', true],
    ]),
);
