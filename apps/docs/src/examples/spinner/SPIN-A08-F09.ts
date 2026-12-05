import {
  card,
  check,
  liveSpinner,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A08-F09',
    title: 'Tree-shakeable modular variants (ring core vs. dots, bars, orbit, pulse)',
    description:
      'Structures @warlockcode/warui-core with "sideEffects": false and modular subpath exports (@warlockcode/warui-core/spinner, @warlockcode/warui-core/spinner/variants) so apps using only ring eliminate secondary animation variants.',
    expectedBehavior:
      'Unchecking optional secondary variant modules removes them cleanly via dead-code elimination while keeping ring, determinate progress, and ARIA support.',
    controls: [
      check('ringCore', 'ring-core (always included)', true),
      check('dotsBars', 'dots-bars module', false),
      check('orbitPulse', 'orbit-pulse module', false),
    ],
    api: [
      {
        kind: 'module',
        name: '@warlockcode/warui-core/spinner, @warlockcode/warui-core/spinner/variants',
        description:
          'Side-effect-free ESM entrypoints isolating core ring logic from decorative secondary variants.',
      },
    ],
    async render(target, { dotsBars, orbitPulse }) {
      const doc = target.ownerDocument;
      const modules = ['@warlockcode/warui-core/spinner (ring)'];
      let approxGz = 1.4;
      if (dotsBars) {
        modules.push('dots', 'bars');
        approxGz += 0.9;
      }
      if (orbitPulse) {
        modules.push('orbit', 'pulse');
        approxGz += 0.8;
      }
      const activeType = orbitPulse ? 'orbit' : dotsBars ? 'dots' : 'ring';
      const el = liveSpinner(doc, [
        ['type', activeType],
        ['label', `Active bundle: ${activeType}`],
        ['label-placement', 'end'],
      ]);
      const readout = paragraph(
        doc,
        `Estimated gzipped core+variants: ${approxGz.toFixed(1)} kB · Included: ${modules.join(', ')}`,
      );
      target.append(panel(doc, card(doc, el), readout));
      await el.updateComplete;
    },
  },
  (frame) =>
    frame === 'html'
      ? `import { computeRingProgress, resolveSpinnerAriaRole } from '@warlockcode/warui-core/spinner';\n${spinnerSource(frame, '', [['type', 'ring']])}`
      : spinnerSource(frame, '', [['type', 'ring']]),
);
