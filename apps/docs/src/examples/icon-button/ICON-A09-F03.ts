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
import { createIconButtonFeed, type WarIconButton } from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A09-F03',
    title: 'Incremental updates and animation',
    description:
      'Existing elements are updated in place; only changed ones are touched, and pausing stops work.',
    expectedBehavior: 'Only changed parts update.',
    controls: [check('paused', 'Paused', false)],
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
      const box = doc.createElement('div');
      const feed = createIconButtonFeed(box);
      feed.paused = Boolean(v.paused);
      const first = feed.update([
        { label: 'A', icon: 'star' },
        { label: 'B', icon: 'star' },
      ]);
      const second = feed.update([
        { label: 'A', icon: 'star' },
        { label: 'C', icon: 'star' },
      ]);
      target.append(box);
      log.textContent = `first touched=${first}, second touched=${second}`;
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
