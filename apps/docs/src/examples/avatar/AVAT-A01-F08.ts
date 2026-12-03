import {
  avatar,
  avatarExample,
  avatarSource,
  row,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A01-F08',
    title: 'Colour from name',
    description:
      'The fallback background is picked from the name, so the same person always gets the same readable colour. The palette is data.',
    expectedBehavior:
      'The same name keeps the same colour (also with different case); different names spread over the palette.',
    controls: [
      { name: 'name', label: 'Name', type: 'text', default: 'Ada Lovelace' },
    ],
    render(target, { name }) {
      const doc = target.ownerDocument;
      const make = (value: string) =>
        avatar(doc, '', [
          ['name', value],
          ['color-from-name', true],
        ]);
      target.append(
        row(
          doc,
          make(String(name)),
          make(String(name).toUpperCase()),
          make('Grace Hopper'),
          make('Alan Turing'),
        ),
      );
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ada Lovelace'],
      ['color-from-name', true],
    ]),
);
