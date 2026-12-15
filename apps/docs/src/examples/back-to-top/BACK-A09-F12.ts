import {
  WarBackToTop,
  seededBackToTopReferenceStates,
} from '@warlockcode/warui';
import {
  backToTop,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A09-F12',
    title: 'Visual regression and diagnostics',
    description:
      'Provides a reference-state gallery with deterministic seed replay and a local-only diagnostics() panel that is off by default in production.',
    expectedBehavior:
      'Change seed or theme to inspect reference states and view the local diagnostics readout.',
    controls: [
      {
        name: 'seed',
        label: 'Replay seed',
        type: 'number',
        default: 42,
        min: 1,
        max: 999,
      },
      choice('theme', 'Theme', 'auto', ['auto', 'light', 'dark', 'high-contrast']),
    ],
    async render(target, { seed, theme }) {
      const doc = target.ownerDocument;
      const sample = seededBackToTopReferenceStates(Number(seed) || 42, 4);
      const gallery = doc.createElement('div');
      gallery.style.cssText = 'display:flex;flex-wrap:wrap;gap:0.5rem;align-items:center;';
      let primary: WarBackToTop | undefined;
      for (const ref of sample) {
        const el = backToTop(doc, '', [
          ['mode', 'inline'],
          ['visible', 'true'],
          ['theme', String(theme)],
          ['diagnostics-enabled', ''],
        ]) as WarBackToTop;
        for (const [k, v] of Object.entries(ref.props)) {
          (el as unknown as Record<string, unknown>)[k] = v;
        }
        if (!primary) primary = el;
        gallery.append(el);
      }
      const panel = doc.createElement('pre');
      panel.setAttribute('role', 'status');
      target.append(gallery, panel);
      if (primary) {
        await primary.updateComplete;
        const diag = primary.diagnostics();
        panel.textContent = `states: ${sample.map((s) => s.id).join(', ')} (total ${(await WarBackToTop.getReferenceStates()).length}) · localOnly: ${diag.localOnly} · renders: ${diag.perf.renders}`;
      }
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['mode', 'inline'],
      ['visible', 'true'],
      ['diagnostics-enabled', ''],
    ]),
);
