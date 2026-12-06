import {
  apply,
  check,
  frame as box,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F11',
    title: 'Screen-reader-safe decorative dividers (aria-hidden="true")',
    description:
      'Visual divider lines between stack items carry aria-hidden="true" and zero tab stops so screen readers announce only the content items.',
    expectedBehavior:
      'Visual dividers render cleanly between items with aria-hidden="true".',
    controls: [check('divider', 'Divider', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['gap', 'sm']], 3, [
        'Personal details',
        'Billing address',
        'Payment method',
      ]);
      apply(element, values, ['divider']);
      const info = readout(doc);
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element, info));
      void element.updateComplete.then(() => {
        const rules = [
          ...(element.shadowRoot?.querySelectorAll('[part=divider]') ?? []),
        ];
        const hiddenCount = rules.filter(
          (r) => r.getAttribute('aria-hidden') === 'true',
        ).length;
        info.textContent = `dividers=${rules.length} aria-hidden="true" count=${hiddenCount}`;
      });
    },
  },
  (frame) => stackSource(frame, '', [['divider', true]]),
);
