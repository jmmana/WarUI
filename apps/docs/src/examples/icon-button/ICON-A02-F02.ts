import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A02-F02',
    title: 'Sizes and touch targets',
    description:
      'The size attribute scales the icon from extra small to extra large; padding keeps a usable hit area.',
    expectedBehavior: 'Choosing a size scales the icon and the target.',
    controls: [choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg', 'xl'])],
    render(target, { size }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          ...['heart', 'star', 'search'].map((icon) =>
            iconButton(doc, `Icon ${icon}`, [
              ['icon', icon],
              ['size', String(size)],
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
      ['size', 'md'],
    ]),
);
