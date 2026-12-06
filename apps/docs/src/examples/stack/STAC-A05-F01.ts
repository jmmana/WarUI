import {
  apply,
  choice,
  frame as box,
  readout,
  stack,
  stackExample,
  stackSource,
  text,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F01',
    title: 'Non-intrusive layout semantics & optional ARIA group/list roles',
    description:
      'Renders WarStack as a clean layout container by default without spurious ARIA roles, while supporting explicit aria-role="group | list | region | none" and aria-label when semantic grouping is needed.',
    expectedBehavior:
      'Updates role and aria-label cleanly without injecting extra roles when set to "none".',
    controls: [
      choice('aria-role', 'ARIA role', 'group', [
        'none',
        'group',
        'list',
        'region',
      ]),
      text('aria-label', 'ARIA label', 'Notification channels'),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['gap', 'sm']], 3, ['Email', 'SMS', 'Push']);
      apply(element, values, ['aria-role', 'aria-label']);
      const info = readout(doc);
      target.append(box(doc, 'inline-size:24rem;padding:0.5rem', element, info));
      void element.updateComplete.then(() => {
        const { role, label } = element.getAccessibility();
        const itemRoles = [...element.children].map(
          (c) => c.getAttribute('role') ?? 'none',
        );
        info.textContent = `role=${role ?? 'none'} aria-label="${label ?? ''}" children=[${itemRoles.join(', ')}]`;
      });
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['aria-role', 'group'],
      ['aria-label', 'Notification channels'],
    ]),
);
