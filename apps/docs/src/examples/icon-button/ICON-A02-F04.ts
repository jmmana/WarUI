import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A02-F04',
    title: 'Colour roles and statuses',
    description:
      'The tone attribute selects a colour role. The accessible label carries the meaning, not colour alone.',
    expectedBehavior: 'Choosing a tone recolours the buttons.',
    controls: [
      choice('tone', 'Tone', 'primary', [
        'primary',
        'neutral',
        'success',
        'warning',
        'danger',
      ]),
    ],
    render(target, { tone }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          ...['heart', 'star', 'search'].map((icon) =>
            iconButton(doc, `Icon ${icon}`, [
              ['icon', icon],
              ['tone', String(tone)],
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
      ['tone', 'primary'],
    ]),
);
