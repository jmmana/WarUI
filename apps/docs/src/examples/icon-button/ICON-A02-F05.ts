import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A02-F05',
    title: 'Hover, active and focus states',
    description:
      'Buttons show distinct hover, pressed and focus-visible states; icon colours have hover/active tokens and reduced motion disables animation.',
    expectedBehavior:
      'Hover, press and Tab to focus the button to see each state.',
    controls: [
      choice('animation', 'Animation', 'none', ['none', 'pulse', 'spin']),
    ],
    render(target, { animation }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          ...['heart', 'star', 'search'].map((icon) =>
            iconButton(doc, `Icon ${icon}`, [
              ['icon', icon],
              ['animation', String(animation)],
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
      ['animation', 'none'],
    ]),
);
