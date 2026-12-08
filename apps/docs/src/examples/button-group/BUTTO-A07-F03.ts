import {
  buttonGroupExample,
  check,
  choice,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Inbox', [['badge', '12500'], ['badge-label', 'unread'], ['value', 'inbox']]],
  ['Updates', [['data-number', '4280'], ['value', 'updates']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A07-F03',
    title: 'Locale number formatting',
    description:
      'Badges and numeric button values format according to the group locale and numberFormat options (including compact notation) independently of the surrounding page language.',
    expectedBehavior:
      'Change locale or toggle compact notation to see localised grouping separators and compact suffixes.',
    controls: [
      choice('locale', 'Locale', 'de-DE', ['en-US', 'de-DE', 'fr-FR', 'ja-JP']),
      check('compact', 'Compact notation', false),
    ],
    render(target, { locale, compact }) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Counters'],
        ['locale', String(locale)],
        ['badge-max', '999999'],
      ]) as HTMLElement & { numberFormat?: Intl.NumberFormatOptions };
      if (compact) group.numberFormat = { notation: 'compact' };
      target.append(group);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Counters'],
      ['locale', 'de-DE'],
      ['badge-max', '999999'],
    ]),
);
