import {
  check,
  choice,
  toggleButton,
  toggleButtonExample,
  toggleButtonSource,
} from '../../lib/toggle-button-example.js';

export default toggleButtonExample(
  {
    featureId: 'TOGG-A06-F07',
    title: 'Full-width layout (fullWidth)',
    description:
      'full-width stretches the button to its container and align places the content.',
    expectedBehavior: 'The button fills the container and aligns content.',
    controls: [
      check('full-width', 'fullWidth', true),
      choice('align', 'align', 'center', ['center', 'start', 'space-between']),
      check('narrow', 'Narrow container'),
    ],
    render(target, v) {
      const doc = target.ownerDocument;
      const box = doc.createElement('div');
      box.style.inlineSize = v.narrow ? '12rem' : '24rem';
      box.style.maxInlineSize = '100%';
      const t = toggleButton(doc, 'Wide', [['align', String(v.align)]]);
      if (v['full-width']) t.setAttribute('full-width', '');
      box.append(t);
      target.append(box);
    },
  },
  (frame) =>
    toggleButtonSource(frame, 'Wide', [
      ['full-width', true],
      ['align', 'start'],
    ]),
);
