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
import { mountManyIconButtons, type WarIconButton } from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A09-F05',
    title: 'Many instances on one page',
    description:
      'Buttons are created in one fragment; observers are shared so heavy parts wait until visible.',
    expectedBehavior: 'Metrics show cost per instance.',
    controls: [number('count', 'Instances', 200, 1, 2000)],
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
      const io =
        typeof IntersectionObserver === 'undefined'
          ? undefined
          : new IntersectionObserver(() => undefined);
      const r = mountManyIconButtons(box, Number(v.count), io);
      target.append(box);
      log.textContent = `mounted=${r.mounted} total=${r.ms.toFixed(1)}ms per instance=${r.perInstance.toFixed(3)}ms`;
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
