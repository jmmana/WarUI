import {
  action,
  check,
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
      'In development mode a role without a name logs a warning; production builds stay silent.',
    expectedBehavior:
      'Trigger the warning, then add the label and the warning stops.',
    controls: [check('labelled', 'aria-label present', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const out = readout(doc, 'Log: empty');
      const el = stack(doc, [], 2);
      target.append(
        el,
        action(doc, 'Trigger Unlabelled Region Warning', () => {
          const warn = console.warn;
          const lines: string[] = [];
          console.warn = (...args: unknown[]) => {
            lines.push(args.join(' '));
          };
          void import('@warlockcode/warui').then(({ setDevMode }) => {
            setDevMode(true);
            const probe = stack(doc, [['aria-role', 'region']], 1);
            if (values['labelled'] === true)
              probe.setAttribute('aria-label', 'Filters');
            target.append(probe);
            void probe.updateComplete.then(() => {
              console.warn = warn;
              setDevMode(false);
              probe.remove();
              out.textContent = lines.length
                ? `Log: ${lines.join(' | ')}`
                : 'Log: no warnings';
            });
          });
        }),
        out,
      );
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
