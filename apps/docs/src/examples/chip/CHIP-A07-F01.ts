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
    featureId: 'CHIP-A07-F01',
    title: 'Right-to-left mirroring',
    description:
      'Setting dir="rtl" or dir="auto" mirrors chip layout, logical spacing, icon placement and arrow-key navigation automatically.',
    expectedBehavior:
      'Switch between ltr, rtl and auto to see leading/trailing slots and text alignment mirror cleanly.',
    controls: [choice('dir', 'Direction', 'rtl', ['ltr', 'rtl', 'auto'])],
    render(target, { dir }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', dir === 'ltr' ? 'Design review' : 'مراجعة التصميم'],
        ['dir', String(dir)],
        ['variant', 'input'],
        ['count', '4'],
      ]);
      el.append(slotted(doc, 'icon', '★'));
      target.append(row(doc, el));
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'مراجعة التصميم'],
      ['dir', 'rtl'],
      ['variant', 'input'],
      ['count', '4'],
    ]),
);
