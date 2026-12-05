import {
  action,
  card,
  check,
  eventLog,
  liveSpinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A05-F12',
    title: 'Dev-mode accessibility diagnostics',
    description:
      'Logs actionable development-mode warnings when a standalone informative spinner lacks an explicit `label`, `aria-label`, `aria-labelledby`, or `decorative` flag.',
    expectedBehavior:
      'Simulating an unlabeled standalone spinner logs guidance when `decorative` is off, and stays silent when `decorative` is on.',
    controls: [check('decorative', 'Decorative', false)],
    render(target, { decorative }) {
      const doc = target.ownerDocument;
      const log = eventLog(doc);
      const mount = doc.createElement('div');

      const simulate = action(doc, 'Simulate Unlabeled Standalone Spinner', () => {
        mount.replaceChildren();
        const el = liveSpinner(
          doc,
          decorative ? ([['decorative', true]] as const) : [],
        );
        const ctor = el.constructor as { development?: boolean };
        const prevDev = ctor.development;
        const origWarn = console.warn;
        const captured: string[] = [];
        console.warn = (...args: unknown[]) => {
          captured.push(args.map(String).join(' '));
        };
        ctor.development = true;
        try {
          mount.append(el);
          void el.updateComplete.then(() => {
            if (captured.length === 0) {
              log.add('No warning (spinner marked decorative)');
            } else {
              for (const line of captured) log.add(line);
            }
            ctor.development = prevDev;
            console.warn = origWarn;
          });
        } catch (error) {
          ctor.development = prevDev;
          console.warn = origWarn;
          throw error;
        }
      });

      const clear = action(doc, 'Clear Log', () => {
        log.element.replaceChildren();
      });

      target.append(card(doc, simulate, clear, mount, log.element));
    },
  },
  (frame) => spinnerSource(frame, '', [['label', 'Loading account']]),
);
