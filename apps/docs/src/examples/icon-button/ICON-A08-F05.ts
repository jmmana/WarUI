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
  bindIconButton,
  readIconButtonModel,
  type WarIconButton,
} from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A08-F05',
    title: 'Blazor integration',
    description:
      'A model object is applied as properties and read back, matching @bind.',
    expectedBehavior: 'The model follows the component.',
    controls: [choice('binding', 'Binding', 'bind', ['bind', 'one-way'])],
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
        onChange: () => {
          log.textContent = `model=${JSON.stringify(b.get())}`;
        },
      });
      b.set({ label: v.binding === 'bind' ? 'Pin (bound)' : 'Pin (one-way)' });
      log.textContent = `model=${JSON.stringify(readIconButtonModel(btn))}`;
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
