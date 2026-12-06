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
    featureId: 'STAC-A05-F02',
    title: 'Logical DOM & keyboard Tab order matching visual flow',
    description:
      'Preserves natural DOM order and predictable Tab progression across stacked items, with focusFirst() and focusLast() helpers that skip disabled or hidden items.',
    expectedBehavior:
      'Tab moves sequentially across items and Focus First / Focus Last move focus to the boundary items.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['axis', 'row'], ['gap', 'sm']], 0);
      for (const label of ['First', 'Second', 'Third', 'Fourth']) {
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.textContent = label;
        element.append(btn);
      }
      const log = readout(doc, 'Focus Order: click Focus First/Last or press Tab.');
      element.addEventListener('focusin', (e) => {
        const item = e.target as HTMLElement;
        log.textContent = `Focused: ${item.textContent ?? item.tagName}`;
      });
      const actions = stack(doc, [['axis', 'row'], ['gap', 'xs']], 0);
      actions.append(
        action(doc, 'Focus First', () => element.focusFirst()),
        action(doc, 'Focus Last', () => element.focusLast()),
      );
      target.append(
        box(doc, 'inline-size:24rem;padding:0.5rem', element, actions, log),
      );
    },
  },
  (frame) => stackSource(frame, '', [['axis', 'row'], ['gap', 'sm']]),
);
