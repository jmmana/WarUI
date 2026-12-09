import {
  apply,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A08-F08',
    title: 'Strict CSP compliance',
    description:
      'The stack styles itself without inline scripts or unsafe style attributes; the log counts securitypolicyviolation events.',
    expectedBehavior:
      'The violation counter stays at 0 while layout and theme change.',
    controls: [
      choice('gap', 'gap', 'md', ['sm', 'md', 'lg']),
      choice('axis', 'axis', 'column', ['column', 'row']),
      choice('theme', 'theme', 'light', ['light', 'dark']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      let violations = 0;
      const out = readout(doc, 'CSP violations: 0');
      doc.addEventListener('securitypolicyviolation', () => {
        violations += 1;
        out.textContent = `CSP violations: ${violations}`;
      });
      const el = stack(doc, [], 3);
      apply(el, values, ['gap', 'axis', 'theme']);
      target.append(el, out);
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
