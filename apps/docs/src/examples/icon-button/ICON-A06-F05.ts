import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A06-F05',
    title: 'Exposed parts',
    description:
      'Named parts (base, icon, label, badge, tip, ring, indicator, state, caret, menu, status) can be styled from outside with ::part().',
    expectedBehavior: 'The chosen part changes.',
    controls: [
      choice('part', 'Part', 'base', ['base', 'icon', 'badge']),
      choice('style', 'Style', 'outline', ['outline', 'shadow', 'none']),
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Inbox', [
        ['icon', 'bell'],
        ['badge', '3'],
      ]);
      const sheet = doc.createElement('style');
      const rule =
        v.style === 'outline'
          ? 'outline: 2px dashed currentColor'
          : v.style === 'shadow'
            ? 'box-shadow: 0 2px 6px color-mix(in srgb, currentColor 40%, transparent)'
            : 'outline: none';
      sheet.textContent = `.f05 war-icon-button::part(${String(v.part)}) { ${rule}; }`;
      const box = doc.createElement('div');
      box.className = 'f05';
      box.append(btn);
      target.append(sheet, box);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Inbox'],
      ['icon', 'bell'],
      ['badge', '3'],
    ]),
);
