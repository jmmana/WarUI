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

export default iconButtonExample(
  {
    featureId: 'ICON-A07-F08',
    title: 'Locale switching at run time',
    description:
      'Changing locale re-renders texts, direction and formats in place, keeps the pressed state and focus, and fires war-icon-button-localechange.',
    expectedBehavior: 'Texts, direction and formats change and state stays.',
    controls: [
      choice('locale', 'Locale', 'ar-EG', ['en-US', 'es-MX', 'ar-EG', 'he-IL']),
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      void readout;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['toggle', true],
        ['active', true],
        ['badge', '1234'],
        ['locale', String(v.locale)],
      ]);
      const log = readout(doc, '');
      btn.addEventListener('war-icon-button-localechange', (e) => {
        const d = (e as CustomEvent<{ locale: string; dir: string }>).detail;
        log.textContent = `locale ${d.locale}, direction ${d.dir}`;
      });
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['toggle', true],
      ['locale', 'ar-EG'],
    ]),
);
