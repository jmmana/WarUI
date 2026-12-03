import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
} from '../../lib/chip-example.js';

const parts = [
  'base',
  'control',
  'status',
  'icon',
  'avatar',
  'content',
  'label',
  'secondary',
  'trailing',
  'count',
  'remove',
];

export default chipExample(
  {
    featureId: 'CHIP-A06-F05',
    title: 'Exposed parts',
    description:
      'The pieces of the chip are the stable parts base, control, check, status, avatar, icon, content, label, secondary, trailing, count and remove. Page styles reach them with ::part() without touching internals; behaviour is unchanged.',
    expectedBehavior:
      'Applying a style to the chosen part changes only that piece; the chip still toggles and can be removed.',
    controls: [
      choice('part', 'Part', 'label', parts),
      {
        name: 'style',
        label: 'Style',
        type: 'text',
        default: 'color: crimson; font-weight: 700;',
      },
    ],
    render(target, { part, style }) {
      const doc = target.ownerDocument;
      const element = chip(doc, '', [
        ['label', 'Styled part'],
        ['variant', 'input'],
        ['status', 'info'],
        ['count', '4'],
      ]);
      element.classList.add('part-demo');
      if (parts.includes(String(part))) {
        const sheet = doc.createElement('style');
        sheet.textContent = `.part-demo::part(${String(part)}) { ${String(style).replace(/[{}<]/g, '')} }`;
        target.append(sheet);
      }
      target.append(row(doc, element));
    },
  },
  (frame) =>
    chipSource(frame, '', [['label', 'Styled part']]) +
    '\n\n/* war-chip::part(label) { color: crimson; } */',
);
