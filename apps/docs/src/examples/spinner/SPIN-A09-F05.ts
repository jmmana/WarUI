import { WarUITestMode } from '@warlockcode/warui';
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
    featureId: 'SPIN-A09-F05',
    title:
      'Deterministic testing hooks (data-war-* attributes & WarUITestMode)',
    description:
      'Reflects stable `data-war-spinning`, `data-war-mode`, `data-war-variant`, and `data-war-determinate` attributes on the host element and honors `WarUITestMode.instantTransitions` for flake-free tests.',
    expectedBehavior:
      'State attributes update synchronously on every change and transitions collapse to `0ms` when test mode is enabled.',
    controls: [
      check('spinning', 'Spinning', true),
      check('determinate', 'Determinate', false),
      check('testMode', 'WarUITestMode.instantTransitions', false),
    ],
    render(target, { spinning, determinate, testMode }) {
      const doc = target.ownerDocument;
      WarUITestMode.instantTransitions = Boolean(testMode);
      const spinner = liveSpinner(doc, [
        ['label', 'Test-mode spinner'],
        ...(spinning ? [] : ([['spinning', 'false']] as const)),
        ...(determinate
          ? ([
              ['determinate', true],
              ['value', '60'],
              ['show-value', true],
            ] as const)
          : []),
      ]);
      const inspector = doc.createElement('pre');
      inspector.style.margin = '0';
      inspector.style.fontSize = 'var(--war-font-size-xs)';

      void spinner.updateComplete.then(() => {
        const attrs = {
          'data-war-spinning': spinner.getAttribute('data-war-spinning'),
          'data-war-mode': spinner.getAttribute('data-war-mode'),
          'data-war-variant': spinner.getAttribute('data-war-variant'),
          'data-war-determinate': spinner.getAttribute('data-war-determinate'),
          role: spinner.getAttribute('role'),
          instantTransitions: WarUITestMode.instantTransitions,
        };
        inspector.textContent = JSON.stringify(attrs, null, 2);
      });

      target.append(
        panel(
          doc,
          card(doc, spinner),
          paragraph(doc, 'Live host attributes:'),
          inspector,
        ),
      );
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['determinate', true],
      ['value', '60'],
      ['label', 'Syncing'],
    ]),
);
