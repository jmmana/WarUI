import {
  iconButtonGroup,
  iconButtonGroupExample as example,
  iconButtonGroupSource as source,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default example(
  {
    featureId: 'ICON-A04-F03',
    title: 'Overflow into a more menu',
    description:
      'overflow="menu" moves the lowest-priority buttons that do not fit into a More menu, keeping order; overflow-limit forces a count.',
    expectedBehavior: 'Fewer visible buttons move the rest into the menu.',
    controls: [
      {
        name: 'limit',
        label: 'Visible buttons',
        type: 'number',
        default: 2,
        min: 1,
        max: 4,
      },
    ],
    render(target, v) {
      void v;
      void row;
      const doc = target.ownerDocument;
      const log = readout(doc, 'Ready');
      target.append(
        iconButtonGroup(doc, [
          ['overflow', 'menu'],
          ['overflow-limit', String(v.limit)],
        ]),
      );
    },
  },
  (frame) =>
    source(frame, [
      ['overflow', 'menu'],
      ['overflow-limit', '2'],
    ]),
);
