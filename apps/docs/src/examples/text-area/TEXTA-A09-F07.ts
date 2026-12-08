import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A09-F07',
    title: 'Plural-aware messages',
    description:
      'Formats validated plural and select message templates (`messageFormat`) using `Intl.PluralRules` (`pluralRules`) so multi-form languages render accurate counts.',
    expectedBehavior:
      'Adjusting count or language selects the proper plural category (`one`, `few`, `many`, `other`, `=0`).',
    controls: [
      {
        name: 'count',
        label: 'Count',
        type: 'number',
        default: 5,
        min: 0,
        max: 30,
      },
      choice('locale', 'Language', 'pl', ['pl', 'en', 'es']),
    ],
    render(target, { count, locale }) {
      const doc = target.ownerDocument;
      const n = Math.max(0, Math.min(30, Number(count) || 0));
      const el = textArea(doc, '', [
        ['label', 'Plural count'],
        ['locale', String(locale)],
        ['value', 'a'.repeat(n)],
      ]) as HTMLElement & {
        messageFormat?: unknown;
        pluralCategory?: (c: number) => string;
      };
      el.messageFormat =
        locale === 'pl'
          ? {
              type: 'plural',
              argument: 'count',
              variants: {
                '=0': 'brak znaków',
                one: '# znak',
                few: '# znaki',
                many: '# znaków',
                other: '# znaku',
              },
            }
          : locale === 'es'
            ? {
                type: 'plural',
                argument: 'count',
                variants: {
                  '=0': 'sin caracteres',
                  one: '# carácter',
                  other: '# caracteres',
                },
              }
            : {
                type: 'plural',
                argument: 'count',
                variants: {
                  '=0': 'no characters',
                  one: '# character',
                  other: '# characters',
                },
              };
      const status = readout(doc);
      queueMicrotask(() => {
        status.textContent = `pluralCategory(${n}): ${el.pluralCategory?.(n) ?? ''}`;
      });
      target.append(stack(doc, el, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Plural count'],
      ['locale', 'pl'],
    ]),
);
