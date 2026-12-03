import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
  slotted,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A01-F02',
    title: 'Leading icon and avatar',
    description:
      'An icon or an avatar can precede the label. Both are optional; a missing image falls back to the initial.',
    expectedBehavior:
      'Selecting icon shows the icon slot, avatar shows an image, broken-avatar shows the initial of the label.',
    controls: [
      choice('leading', 'Leading', 'icon', [
        'none',
        'icon',
        'avatar',
        'broken-avatar',
      ]),
    ],
    render(target, { leading }) {
      const doc = target.ownerDocument;
      const attributes: [string, string][] = [['label', 'Ada Lovelace']];
      if (leading === 'broken-avatar')
        attributes.push(['avatar', '/missing-avatar.png']);
      const el = chip(doc, '', attributes);
      if (leading === 'icon') el.append(slotted(doc, 'icon', '★'));
      if (leading === 'avatar') el.append(slotted(doc, 'avatar', 'AL'));
      target.append(row(doc, el));
    },
  },
  (frame) =>
    chipSource(frame, '<span slot="icon">★</span>', [
      ['label', 'Ada Lovelace'],
    ]),
);
