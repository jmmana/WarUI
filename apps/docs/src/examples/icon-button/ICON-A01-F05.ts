import {
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A01-F05',
    title: 'Icon colour and currentColor',
    description:
      'By default the icon inherits the text colour of the tone. color overrides it with a safe CSS colour or a tone name; --war-icon-button-icon-color-hover|active|disabled set per-state colours. Forced-colors mode uses system colours.',
    expectedBehavior:
      'The icon changes colour while the label colour and contrast stay the same; unsafe values are ignored.',
    controls: [
      { name: 'color', label: 'Colour', type: 'text', default: 'danger' },
    ],
    render(target, { color }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          iconButton(doc, 'Favourite', [
            ['icon', 'heart-filled'],
            ['appearance', 'soft'],
            ['color', String(color)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Favourite'],
      ['icon', 'heart-filled'],
      ['color', 'danger'],
    ]),
);
