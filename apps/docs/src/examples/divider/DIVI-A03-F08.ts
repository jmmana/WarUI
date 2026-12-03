import {
  check,
  divider,
  dividerExample,
  dividerSource,
  host,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A03-F08',
    title: 'Draggable divider handle',
    description:
      'Turns the divider into a splitter handle: drag it or use the arrow, Page, Home and End keys.',
    expectedBehavior:
      'The left pane resizes within the limits and the value is announced; Limit narrows the range to 20-80.',
    controls: [check('limited', 'Limit to 20-80', false)],
    render(target, { limited }) {
      const doc = target.ownerDocument;
      const left = host(doc, 'div', {}, text(doc, 'Left pane'));
      const right = host(doc, 'div', {}, text(doc, 'Right pane'));
      const handle = divider(doc, '', [
        ['resizable', true],
        ['orientation', 'vertical'],
        ['aria-label', 'Resize panes'],
        ...(limited
          ? ([
              ['min', '20'],
              ['max', '80'],
            ] as const)
          : []),
      ]);
      const row = host(doc, 'div', {}, left, handle, right);
      row.style.display = 'flex';
      row.style.minBlockSize = '4rem';
      const apply = (value: number) => {
        left.style.flex = `0 0 ${value}%`;
        right.style.flex = '1 1 0';
      };
      apply(50);
      handle.addEventListener('war-resize', (event) =>
        apply((event as CustomEvent<{ value: number }>).detail.value),
      );
      target.append(row);
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['resizable', true],
      ['orientation', 'vertical'],
      ['min', '20'],
      ['max', '80'],
    ]),
);
