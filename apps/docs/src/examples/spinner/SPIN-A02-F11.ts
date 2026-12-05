import {
  attrs,
  choice,
  num,
  panel,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A02-F11',
    title: 'Centering and alignment',
    description:
      'Centres the spinner inside its parent or aligns it to any edge (`center`, `start`, `end`, `top`, `bottom`) without wrapper markup.',
    expectedBehavior:
      'The spinner stays centred or edge-aligned inside the card as its height changes.',
    controls: [
      choice('align', 'Alignment', 'center', [
        'center',
        'start',
        'end',
        'top',
        'bottom',
      ]),
      num('height', 'Card height (px)', 160, 80, 320),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const box = panel(
        doc,
        spinner(doc, [
          ['label', 'Loading panel'],
          ...attrs(values, { align: 'align' }),
        ]),
      );
      box.style.inlineSize = '20rem';
      box.style.blockSize = `${Number(values.height)}px`;
      target.append(box);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['align', 'center'],
      ['label', 'Loading panel'],
    ]),
);
