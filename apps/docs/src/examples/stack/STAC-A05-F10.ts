import {
  frame as box,
  num,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A05-F10',
    title: 'Scrollable stack container keyboard accessibility',
    description:
      'Scrollable stacks (scrollable="true" with maxHeight/maxWidth) expose tabindex="0" on the scrollport, scroll focused children cleanly into view, and never trap Tab.',
    expectedBehavior:
      'Focused child items scroll cleanly into view and Tab continues past the stack.',
    controls: [num('max-height', 'Max height (px)', 140, 80, 260)],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(
        doc,
        [
          ['scrollable', true],
          ['bordered', true],
          ['gap', 'xs'],
          ['max-height', `${Number(values['max-height'])}px`],
        ],
        0,
      );
      for (let i = 1; i <= 8; i++) {
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.textContent = `Option ${i}`;
        element.append(btn);
      }
      const log = readout(doc, 'Tab through the 8 buttons to scroll into view.');
      element.addEventListener('focusin', (e) => {
        const item = e.target as HTMLElement;
        log.textContent = `Scrolled to: ${item.textContent ?? 'container'}`;
      });
      target.append(box(doc, 'inline-size:20rem;padding:0.5rem', element, log));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['scrollable', true],
      ['max-height', '140px'],
      ['bordered', true],
    ]),
);
