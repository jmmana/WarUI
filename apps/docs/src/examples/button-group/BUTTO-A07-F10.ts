import {
  buttonGroupExample,
  check,
  choice,
  richGroup,
  richSource,
  when,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Zebra', [['value', 'zebra']]],
  ['Ångström', [['value', 'angstrom']]],
  ['Alpha', [['value', 'alpha']]],
  ['Äpfel', [['value', 'apfel']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A07-F10',
    title: 'Locale-aware sorting and labels',
    description:
      'sortByLocale() reorders buttons using Intl.Collator rules per locale while abbreviate shortens visible labels at grapheme boundaries without losing tooltips or underlying values.',
    expectedBehavior:
      'Pick a locale and click Sort to reorder buttons by alphabet rules, or toggle abbreviate.',
    controls: [
      choice('locale', 'Locale', 'sv-SE', ['en-US', 'de-DE', 'sv-SE']),
      check('abbreviate', 'Abbreviate (6)', false),
    ],
    render(target, { locale, abbreviate }) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Categories'],
        ['locale', String(locale)],
        ...when('abbreviate', abbreviate ? 6 : undefined),
      ]) as HTMLElement & { sortByLocale?: (loc?: string) => unknown };
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.textContent = `Sort (${String(locale)})`;
      btn.style.marginBlockStart = 'var(--war-space-sm)';
      btn.addEventListener('click', () => group.sortByLocale?.(String(locale)));
      target.append(group, btn);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Categories'],
      ['locale', 'sv-SE'],
      ['abbreviate', '6'],
    ]),
);
