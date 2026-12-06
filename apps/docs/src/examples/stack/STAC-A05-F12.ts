import {
  action,
  frame as box,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F12',
    title: 'Dev-mode accessibility diagnostics',
    description:
      'Logs development-mode warnings when ariaRole="region" lacks an ariaLabel/ariaLabelledby or when rovingFocus has no focusable children; stripped in production builds.',
    expectedBehavior:
      'Logs a clear warning in dev mode when unlabelled and resets once ariaLabel is added.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['aria-role', 'region'],
          ['aria-label', 'Filters'],
          ['bordered', true],
          ['gap', 'xs'],
        ],
        2,
      );
      const log = readout(doc, 'Diagnostics log ready.');
      const runWithCapture = (fn: () => void) => {
        void import('@warlockcode/warui').then(async ({ setDevMode }) => {
          const origWarn = console.warn;
          const captured: string[] = [];
          console.warn = (...args: unknown[]) => {
            captured.push(args.map(String).join(' '));
            origWarn.apply(console, args);
          };
          setDevMode(true);
          try {
            fn();
            await element.updateComplete;
          } finally {
            console.warn = origWarn;
          }
          log.textContent = captured.length
            ? captured.join(' | ')
            : 'No warnings (region properly labelled).';
        });
      };
      const controls = stack(doc, [['axis', 'row'], ['gap', 'xs']], 0);
      controls.append(
        action(doc, 'Trigger Unlabelled Region Warning', () =>
          runWithCapture(() => {
            element.ariaLabel = null;
          }),
        ),
        action(doc, 'Add ariaLabel', () =>
          runWithCapture(() => {
            element.ariaLabel = 'Filters';
          }),
        ),
        action(doc, 'Clear Log', () => {
          log.textContent = '';
        }),
      );
      target.append(
        box(doc, 'inline-size:26rem;padding:0.5rem', element, controls, log),
      );
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['aria-role', 'region'],
      ['aria-label', 'Filters'],
    ]),
);
