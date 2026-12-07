import {
  check,
  choice,
  iconButtonGroup,
  iconButtonGroupExample as example,
  iconButtonGroupSource as source,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default example(
  {
    featureId: 'ICON-A04-F01',
    title: 'Icon button group',
    description:
      'war-icon-button-group groups buttons with spacing or shared borders (attached) in a row or column.',
    expectedBehavior:
      'Choosing attached joins the buttons; orientation stacks them.',
    controls: [
      choice('orientation', 'Orientation', 'horizontal', [
        'horizontal',
        'vertical',
      ]),
      check('attached', 'Attached', true),
    ],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      target.append(
        iconButtonGroup(doc, [
          ['orientation', String(v.orientation)],
          ...(v.attached ? ([['attached', true]] as const) : []),
        ]),
      );
    },
  },
  (frame) => source(frame, [['attached', true]]),
);
