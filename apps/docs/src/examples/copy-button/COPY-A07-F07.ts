import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A07-F07',
    title: 'Plural-aware messages',
    description:
      'Supports validated ICU-style plural templates using Intl.PluralRules categories (one, few, many, other) for accurate counts across languages.',
    expectedBehavior:
      'Adjust the count and language to inspect the pluralized message and tooltip.',
    controls: [
      { name: 'count', label: 'Count', type: 'number', default: 5, min: 0, max: 25 },
      choice('language', 'Language', 'pl-PL', ['en-US', 'es-ES', 'pl-PL']),
    ],
    render(target, { count, language }) {
      const loc = String(language);
      const n = Number(count) || 0;
      const el = copyButton(target, '', [
        ['locale', loc],
        ['value', `${n} items`],
      ]) as HTMLElement & {
        setMessages?: (catalog: Record<string, unknown>) => void;
      };
      if (loc === 'pl-PL') {
        el.setMessages?.({
          copyButtonItems: {
            type: 'plural',
            argument: 'count',
            variants: {
              one: 'Kopiuj # element',
              few: 'Kopiuj # elementy',
              many: 'Kopiuj # elementów',
              other: 'Kopiuj # elementów',
            },
          },
        });
      }
      void import('@warlockcode/warui').then(({ formatCopyMessage }) => {
        const msg =
          loc === 'pl-PL'
            ? {
                type: 'plural' as const,
                argument: 'count',
                variants: {
                  one: 'Kopiuj # element',
                  few: 'Kopiuj # elementy',
                  many: 'Kopiuj # elementów',
                  other: 'Kopiuj # elementów',
                },
              }
            : loc === 'es-ES'
              ? {
                  type: 'plural' as const,
                  argument: 'count',
                  variants: {
                    one: 'Copiar # elemento',
                    other: 'Copiar # elementos',
                  },
                }
              : {
                  type: 'plural' as const,
                  argument: 'count',
                  variants: {
                    one: 'Copy # item',
                    other: 'Copy # items',
                  },
                };
        el.setAttribute('label', formatCopyMessage(msg, loc, { count: n }));
      });
    },
  },
  (frame) =>
    copyButtonSource(frame, '', [
      ['locale', 'pl-PL'],
      ['label', 'Kopiuj 5 elementów'],
      ['value', '5 items'],
    ]),
);
