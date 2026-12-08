import {
  apply,
  check,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F11',
    title: 'Decorative dividers hidden from screen readers',
    description:
      'Divider lines are aria-hidden so assistive technology never reads them as content.',
    expectedBehavior: 'Every divider element reports aria-hidden=true.',
    controls: [check('divider', 'divider', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(doc, [], 4);
      apply(el, values, ['divider']);
      const out = readout(doc);
      target.append(el, out);
      void el.updateComplete.then(() => {
        const lines = Array.from(
          el.shadowRoot?.querySelectorAll('[aria-hidden]') ?? [],
        );
        out.textContent = `${lines.length} separator(s), aria-hidden=${lines.every((l) => l.getAttribute('aria-hidden') === 'true')}`;
      });
    },
  },
  (frame) => stackSource(frame, '', [['divider', true]]),
);
