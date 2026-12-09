import {
  buttonGroupExample,
  choice,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Selected', [['value', 'selected']]],
  ['Total', [['value', 'total']]],
];

const polishTemplate = {
  type: 'plural',
  argument: 'count',
  variants: {
    '=0': 'Brak wybranych opcji',
    one: '# wybrana opcja',
    few: '# wybrane opcje',
    many: '# wybranych opcji',
    other: '# wybranej opcji',
  },
};

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A07-F07',
    title: 'Plural-aware messages',
    description:
      'Built-in and custom messageFormat() templates use Intl.PluralRules categories (zero, one, two, few, many, other) and validate templates before rendering.',
    expectedBehavior:
      'Adjust count and language to inspect the plural category and formatted message.',
    controls: [
      { name: 'count', label: 'Count', type: 'number', default: 1, min: 0, max: 25 },
      choice('locale', 'Language', 'pl-PL', ['en-US', 'es-ES', 'pl-PL']),
    ],
    render(target, { count, locale }) {
      const doc = target.ownerDocument;
      const n = Number(count ?? 1);
      const group = richGroup(doc, buttons, [
        ['label', 'Plural rules'],
        ['locale', String(locale)],
      ]) as HTMLElement & {
        messageFormat?: (t: unknown, v: Record<string, number>) => string;
        pluralRules?: (c: number) => string;
      };
      const out = doc.createElement('output');
      out.style.display = 'block';
      out.style.marginBlockStart = '0.5rem';
      target.append(group, out);
      void Promise.resolve().then(() => {
        const category = group.pluralRules?.(n) ?? 'other';
        const formatted =
          String(locale) === 'pl-PL'
            ? group.messageFormat?.(polishTemplate, { count: n })
            : group.messageFormat?.('buttonGroupSelected', { count: n });
        out.textContent = `Category (${category}): ${formatted ?? ''}`;
      });
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Plural rules'],
      ['locale', 'pl-PL'],
    ]),
);
