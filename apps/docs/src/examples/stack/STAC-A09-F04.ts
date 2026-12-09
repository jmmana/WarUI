import {
  action,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A09-F04',
    title: 'Fault-tolerant invalid props',
    description:
      'Invalid, missing and extreme values fall back to defaults and never throw.',
    expectedBehavior:
      'The readout shows the normalized attributes and zero errors.',
    controls: [choice('gap', 'gap', 'md', ['sm', 'md', 'lg'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(doc, [], 3);
      const out = readout(doc, 'Idle');
      const inject = (label: string, values: [string, string | null][]) => {
        let errors = 0;
        for (const [name, value] of values) {
          try {
            if (value === null) el.removeAttribute(name);
            else el.setAttribute(name, value);
          } catch {
            errors += 1;
          }
        }
        void el.updateComplete.then(() => {
          out.textContent = `${label}: errors=${errors}; items=${el.getItemCount()}; axis=${el.axis}; gap=${el.gap}`;
        });
      };
      target.append(
        el,
        action(doc, 'Inject Invalid Props', () =>
          inject('Invalid', [
            ['axis', 'diagonal'],
            ['gap', '-999px'],
            ['align', 'nope'],
            ['padding', 'NaN'],
          ]),
        ),
        action(doc, 'Inject Null/Undefined', () =>
          inject('Null', [
            ['axis', null],
            ['gap', null],
            ['align', 'undefined'],
          ]),
        ),
        action(doc, 'Reset', () =>
          inject('Reset', [
            ['axis', null],
            ['gap', null],
            ['align', null],
            ['padding', null],
          ]),
        ),
        out,
      );
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
