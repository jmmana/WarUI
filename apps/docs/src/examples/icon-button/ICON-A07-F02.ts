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
import { setIconButtonMessages } from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A07-F02',
    title: 'Translatable strings',
    description:
      'setIconButtonMessages() replaces any built-in text per language, with placeholders and plurals; Spanish ships by default.',
    expectedBehavior: 'All texts change.',
    controls: [choice('language', 'Language', 'es', ['en', 'es', 'fr'])],
    render(target, v) {
      void check;
      void choice;
      void number;
      void readout;
      const doc = target.ownerDocument;
      setIconButtonMessages('fr', {
        iconButtonStatePressed: 'active',
        iconButtonStateNotPressed: 'inactif',
      });
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['toggle', true],
        ['locale', String(v.language)],
      ]) as HTMLElement & { describe(): string };
      const log = readout(doc, '');
      btn.addEventListener('war-icon-button-click', () => {
        log.textContent = btn.describe();
      });
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['toggle', true],
      ['locale', 'es'],
    ]),
);
