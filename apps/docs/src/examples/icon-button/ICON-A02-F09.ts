import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A02-F09',
    title: 'Gradient and custom backgrounds',
    description:
      'The background attribute accepts gradients and colours; values with URLs or scripts are rejected and ignored.',
    expectedBehavior:
      'Valid values paint behind the icon; the unsafe value is ignored.',
    controls: [
      choice(
        'background',
        'Background',
        'linear-gradient(135deg, #7c3aed, #ec4899)',
        [
          'linear-gradient(135deg, #7c3aed, #ec4899)',
          'radial-gradient(circle, #fde047, #f97316)',
          '#0ea5e9',
          'url(javascript:alert(1))',
        ],
      ),
    ],
    render(target, { background }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          ...['heart', 'star', 'search'].map((icon) =>
            iconButton(doc, `Icon ${icon}`, [
              ['icon', icon],
              ['background', String(background)],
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
      ['background', 'linear-gradient(135deg, #7c3aed, #ec4899)'],
    ]),
);
