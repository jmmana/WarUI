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
import { runMountCycles, type WarIconButton } from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A09-F04',
    title: 'Memory and cleanup',
    description:
      'Repeated mount and unmount leaves no nodes or listeners behind.',
    expectedBehavior: 'Memory returns to its baseline.',
    controls: [number('cycles', 'Cycles', 200, 1, 2000)],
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
      const r = runMountCycles(box, Number(v.cycles));
      log.textContent = `cycles=${r.cycles} leftover nodes=${r.leftoverNodes} listeners=${r.leftoverListeners}`;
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
