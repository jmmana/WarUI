import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A02-F12',
    title: 'Active and selected indicator',
    description:
      'On a toggle button, indicator shows a bar or fill while it is active, such as the current tool.',
    expectedBehavior: 'Click a button to select it and see the indicator.',
    controls: [choice('indicator', 'Indicator', 'bar', ['bar', 'fill'])],
    render(target, { indicator }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          ...['heart', 'star', 'search'].map((icon) =>
            iconButton(doc, `Icon ${icon}`, [
              ['icon', icon],
              ['toggle', true],
              ['indicator', String(indicator)],
            ]),
          ),
        ),
      );
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Favourite'],
      ['icon', 'heart'],
      ['toggle', true],
      ['indicator', 'bar'],
    ]),
);
