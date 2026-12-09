import {
  action,
  apply,
  choice,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F10',
    title: 'Scrollable stack keyboard access',
    description:
      'A height-limited stack with overflow auto scrolls the focused item into view on Tab.',
    expectedBehavior:
      'Tab through the buttons: each one scrolls into view and Tab continues past the stack.',
    controls: [
      choice('max-height', 'max-height', '8rem', ['6rem', '8rem', '12rem']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = stack(doc, [['overflow', 'auto']], 0);
      apply(el, values, ['max-height']);
      for (let i = 1; i <= 8; i++)
        el.append(action(doc, `Button ${i}`, () => {}));
      target.append(el);
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['overflow', 'auto'],
      ['max-height', '8rem'],
    ]),
);
