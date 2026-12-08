import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';

export default buttonExample(
  {
    featureId: 'BUTT-A02-F10',
    title: 'Fixed min-width and max-width',
    description:
      'Constrain inline size with minWidth and maxWidth to align button pairs and trigger overflow rules on long labels.',
    expectedBehavior:
      'Short labels expand to minWidth; labels wider than maxWidth apply the chosen overflow mode. When minWidth > maxWidth, minWidth wins per CSS rules.',
    controls: [
      { name: 'minWidth', label: 'minWidth', type: 'text', default: '6rem' },
      { name: 'maxWidth', label: 'maxWidth', type: 'text', default: '12rem' },
      {
        name: 'labelText',
        label: 'Second label',
        type: 'text',
        default: 'Cancel changes and exit',
      },
      choice('overflow', 'Overflow mode', 'ellipsis', [
        'ellipsis',
        'wrap',
        'clip',
      ]),
    ],
    render(target, { minWidth, maxWidth, labelText, overflow }) {
      const doc = target.ownerDocument;
      const row = doc.createElement('div');
      row.style.display = 'flex';
      row.style.flexWrap = 'wrap';
      row.style.gap = 'var(--war-space-sm)';

      row.append(
        button(doc, 'OK', [
          ['min-width', String(minWidth)],
          ['max-width', String(maxWidth)],
          ['overflow', String(overflow)],
        ]),
        button(doc, String(labelText || 'Cancel'), [
          ['variant', 'outlined'],
          ['min-width', String(minWidth)],
          ['max-width', String(maxWidth)],
          ['overflow', String(overflow)],
        ]),
      );

      target.append(row);
    },
  },
  (frame) =>
    buttonSource(frame, 'OK', [
      ['min-width', '6rem'],
      ['max-width', '12rem'],
      ['overflow', 'ellipsis'],
    ]),
);
