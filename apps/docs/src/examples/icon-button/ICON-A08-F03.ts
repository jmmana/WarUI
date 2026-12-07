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
import { bindIconButton, type WarIconButton } from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A08-F03',
    title: 'Angular integration',
    description:
      'Inputs and outputs map to the same binding, with no dependency on zones.',
    expectedBehavior: 'State follows the component.',
    controls: [choice('binding', 'Binding', 'two-way', ['one-way', 'two-way'])],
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
      const b = bindIconButton(btn, {
        onChange: (a) => {
          log.textContent = `${String(v.binding)}: output emitted active=${String(a)}`;
        },
      });
      b.set({ label: 'Pin (input)' });
      log.textContent = 'input applied; click to emit the output';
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
