import {
  check,
  iconButtonGroup,
  iconButtonGroupExample as example,
  iconButtonGroupSource as source,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default example(
  {
    featureId: 'ICON-A04-F02',
    title: 'Toolbar with roving focus',
    description:
      'toolbar makes the group one tab stop; arrows, Home and End move focus and wrap enables wrapping at the ends.',
    expectedBehavior: 'Tab once into the toolbar, then use the arrow keys.',
    controls: [check('wrap', 'Wrap at the ends', false)],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      target.append(
        iconButtonGroup(doc, [
          ['toolbar', true],
          ['label', 'Formatting'],
          ...(v.wrap ? ([['wrap', true]] as const) : []),
        ]),
      );
    },
  },
  (frame) =>
    source(frame, [
      ['toolbar', true],
      ['label', 'Formatting'],
    ]),
);
