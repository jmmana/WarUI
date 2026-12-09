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
    featureId: 'ICON-A08-F02',
    title: 'React integration',
    description:
      'A controlled or uncontrolled binding shared with the React wrapper; refs expose the element API.',
    expectedBehavior: 'State follows the component.',
    controls: [check('controlled', 'Controlled mode', false)],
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
      let state = false;
      const b = bindIconButton(btn, {
        value: v.controlled ? state : undefined,
        onChange: (a) => {
          state = a;
          log.textContent = `state=${String(state)} updates=${b.updates}`;
        },
      });
      log.textContent = 'click the button';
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
