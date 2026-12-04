import {
  apply,
  check,
  choice,
  frame as box,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A07-F09',
    title: 'Keyboard navigation in RTL stacks',
    description:
      'Tab follows the DOM order in ltr and rtl; with roving-focus the arrow keys follow the visual direction, skip disabled items and never trap focus.',
    expectedBehavior:
      'In rtl ArrowLeft moves to the next button; the focus outline stays clear and every key press is logged.',
    controls: [
      choice('dir', 'Dir', 'rtl', ['ltr', 'rtl']),
      check('roving-focus', 'Roving focus', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [['axis', 'row'], ['gap', 'sm'], ['wrap', true]], 0);
      for (const label of ['One', 'Two', 'Three', 'Four']) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.disabled = label === 'Three';
        element.append(button);
      }
      apply(element, values, ['dir', 'roving-focus']);
      const log = readout(doc, 'Focus a button and press keys.');
      element.addEventListener('keydown', (event) => {
        const target = event.target as HTMLElement;
        queueMicrotask(() => {
          log.textContent = `${event.key} on ${target.textContent} → ${doc.activeElement?.textContent ?? ''}`;
        });
      });
      target.append(box(doc, 'inline-size:22rem;padding:0.5rem', element, log));
    },
  },
  (frame) =>
    stackSource(frame, '', [
      ['axis', 'row'],
      ['dir', 'rtl'],
      ['roving-focus', true],
    ]),
);
