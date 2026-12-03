import { avatar, avatarExample, avatarSource } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A04-F08',
    title: 'Avatar with name and subtitle',
    description:
      'Pairs the avatar with a name and a subtitle in a list-row layout. Long text truncates with an ellipsis, a missing subtitle is simply omitted, and the row follows the text direction.',
    expectedBehavior:
      'The label and subtitle appear beside the avatar; long values are cut with an ellipsis and the full text is available as a tooltip; clearing the subtitle removes its line.',
    controls: [
      { name: 'label', label: 'Label', type: 'text', default: 'Ada Lovelace' },
      { name: 'subtitle', label: 'Subtitle', type: 'text', default: 'Mathematician' },
      { name: 'long', label: 'Constrain width', type: 'checkbox', default: false },
    ],
    render(target, { label, subtitle, long }) {
      const doc = target.ownerDocument;
      const element = avatar(doc, '', [
        ['name', String(label)],
        ['label', String(label)],
        ['subtitle', String(subtitle)],
      ]);
      const box = doc.createElement('div');
      box.style.maxInlineSize = long ? '10rem' : '100%';
      box.append(element);
      target.append(box);
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ada Lovelace'],
      ['label', 'Ada Lovelace'],
      ['subtitle', 'Mathematician'],
    ]),
);
