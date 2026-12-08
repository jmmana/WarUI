import {
  apply,
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
  text,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F01',
    title: 'Non-intrusive layout semantics and optional ARIA roles',
    description:
      'Without a role the stack adds no semantics; group, list and region are opt-in.',
    expectedBehavior:
      'The inner container role and name follow the controls and nothing else is injected.',
    controls: [
      choice('aria-role', 'aria-role', 'none', [
        'none',
        'group',
        'list',
        'region',
      ]),
      text('aria-label', 'aria-label', 'Actions'),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(doc, [], 3);
      apply(el, values, ['aria-role', 'aria-label']);
      const out = readout(doc);
      target.append(el, out);
      void el.updateComplete.then(() => {
        const inner = el.shadowRoot?.querySelector('[role]');
        out.textContent = `role=${inner?.getAttribute('role') ?? 'none'} label=${inner?.getAttribute('aria-label') ?? '-'}`;
      });
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['aria-role', 'group'],
      ['aria-label', 'Actions'],
    ]),
);
