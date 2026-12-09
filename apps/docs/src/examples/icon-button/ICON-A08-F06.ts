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
import { createIconButtonField, type WarIconButton } from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A08-F06',
    title: 'Forms and state integration',
    description:
      'A form field with initial value, dirty flag and external updates that do not conflict.',
    expectedBehavior: 'The library shows the right state.',
    controls: [
      choice('library', 'Library', 'generic', ['generic', 'formik', 'signals']),
    ],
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
      const field = createIconButtonField(btn, false, (value, dirty) => {
        log.textContent = `${String(v.library)}: value=${String(value)} dirty=${String(dirty)}`;
      });
      const reset = iconButton(doc, 'Reset', [['icon', 'close']]);
      reset.addEventListener('war-icon-button-click', () => {
        field.reset();
        log.textContent = `reset: value=${String(field.value)} dirty=${String(field.dirty)}`;
      });
      target.append(reset);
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
