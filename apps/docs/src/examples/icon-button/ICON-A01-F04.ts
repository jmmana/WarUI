import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A01-F04',
    title: 'Icon sizing and scaling',
    description:
      'size uses the shared scale (xs to xl) in rem so the icon follows text zoom; icon-size sets a custom size (8-128 px, or 0.5-8 rem) and is clamped.',
    expectedBehavior:
      'The slider resizes only the icon; the button grows with it. Values outside the range are clamped.',
    controls: [
      choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
      number('iconSize', 'Custom icon size (px, 0 = off)', 0, 0, 200),
    ],
    render(target, { size, iconSize }) {
      const doc = target.ownerDocument;
      const attrs: [string, string][] = [
        ['icon', 'star'],
        ['size', String(size)],
      ];
      if (Number(iconSize) > 0) attrs.push(['icon-size', String(iconSize)]);
      target.append(row(doc, iconButton(doc, 'Rate', attrs)));
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Rate'],
      ['icon', 'star'],
      ['size', 'lg'],
    ]),
);
