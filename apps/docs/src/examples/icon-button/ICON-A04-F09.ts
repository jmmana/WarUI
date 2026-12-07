import {
  iconButton,
  iconButtonExample as example,
  iconButtonSource as source,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default example(
  {
    featureId: 'ICON-A04-F09',
    title: 'Responsive size and hiding',
    description:
      'responsive lists "max viewport width : size or hidden" rules, for example 640:sm,360:hidden.',
    expectedBehavior:
      'Resize the window to change the size or hide the button.',
    controls: [
      {
        name: 'responsive',
        label: 'Rules',
        type: 'text',
        default: '900:sm,500:hidden',
      },
    ],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      target.append(
        row(
          doc,
          iconButton(doc, 'Share', [
            ['icon', 'send'],
            ['responsive', String(v.responsive)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    source(frame, '', [
      ['label', 'Share'],
      ['icon', 'send'],
      ['responsive', '900:sm,500:hidden'],
    ]),
);
