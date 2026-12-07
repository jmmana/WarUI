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
import {
  createIconButtonFeed,
  summarizeIconButtonModels,
  type WarIconButton,
} from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A09-F02',
    title: 'Large data sets',
    description:
      'Only a window of buttons is drawn; the rest are summarised and marked.',
    expectedBehavior: 'The view stays smooth and reports what is summarised.',
    controls: [number('size', 'Items', 100000, 0, 1000000)],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['toggle', true],
      ]) as HTMLElement & WarIconButton;
      const log = readout(doc, '');
      const total = Number(v.size);
      const all = Array.from({ length: total }, (_, i) => ({
        label: `Item ${i}`,
      }));
      const s = summarizeIconButtonModels(all, 20);
      const box = doc.createElement('div');
      createIconButtonFeed(box).update(s.shown);
      target.append(box);
      log.textContent = `shown=${s.shown.length} summarised=${s.summarised} exact=${String(s.exact)}`;
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['toggle', true],
    ]),
);
