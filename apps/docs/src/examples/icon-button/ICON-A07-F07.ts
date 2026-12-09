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
  formatIconButtonMessage,
  iconButtonPluralCategory,
  iconButtonMessages,
  validateIconButtonMessage,
} from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A07-F07',
    title: 'Plural-aware messages',
    description:
      'Message templates with plural categories read correctly for each language; templates are validated before use.',
    expectedBehavior: 'The message changes form with the count.',
    controls: [
      number('count', 'Count', 1, 0, 100),
      choice('language', 'Language', 'en', ['en', 'es', 'ar']),
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      void readout;
      const doc = target.ownerDocument;
      const locale = String(v.language);
      const count = Number(v.count);
      const template = {
        type: 'plural',
        argument: 'count',
        variants: { one: '# notification', other: '# notifications' },
      } as const;
      const btn = iconButton(doc, 'Inbox', [
        ['icon', 'bell'],
        ['badge', String(count)],
        ['locale', locale],
      ]);
      const log = readout(
        doc,
        `${formatIconButtonMessage(template, locale, { count })} (${iconButtonPluralCategory(count, locale)}; valid: ${validateIconButtonMessage(template).length === 0})`,
      );
      void iconButtonMessages;
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Inbox'],
      ['icon', 'bell'],
      ['badge', '3'],
    ]),
);
