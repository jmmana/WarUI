import {
  check,
  iconButton,
  iconButtonExample as example,
  iconButtonSource as source,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default example(
  {
    featureId: 'ICON-A04-F04',
    title: 'Row and card actions',
    description:
      'reveal="hover" shows the action on row hover or focus; touch devices always show it.',
    expectedBehavior: 'Hover the row to reveal the button.',
    controls: [check('reveal', 'Reveal on hover', true)],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      const rowEl = doc.createElement('div');
      rowEl.textContent = 'Invoice 1042 ';
      rowEl.style.cssText =
        'display:flex;align-items:center;gap:1rem;padding:0.5rem;border:1px solid currentColor';
      rowEl.addEventListener('mouseenter', () =>
        rowEl.style.setProperty('--war-icon-button-reveal', '1'),
      );
      rowEl.addEventListener('mouseleave', () =>
        rowEl.style.removeProperty('--war-icon-button-reveal'),
      );
      rowEl.append(
        iconButton(doc, 'Delete', [
          ['icon', 'close'],
          ...(v.reveal ? ([['reveal', 'hover']] as const) : []),
        ]),
      );
      target.append(rowEl);
    },
  },
  (frame) =>
    source(frame, '', [
      ['label', 'Delete'],
      ['icon', 'close'],
      ['reveal', 'hover'],
    ]),
);
