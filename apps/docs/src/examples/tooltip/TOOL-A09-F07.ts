import { choice, demo, numeric } from '../../lib/tooltip-example.js';
import { contentExample } from '../../lib/tooltip-content-example.js';

export default contentExample({
  featureId: 'TOOL-A09-F07',
  title: 'Plural-aware messages',
  description:
    'A `messageFormat` template picks the plural form of the count in each language and is validated before use.',
  expectedBehavior:
    'Move the count and change the language: the word changes form with the count.',
  controls: [
    numeric('count', 'Count', 5, 0, 30),
    choice('language', 'Language', 'pl', ['en', 'pl', 'ru']),
  ],
  render(target, { count, language }) {
    const plural = (one: string, few: string, many: string, other: string) =>
      ({
        type: 'plural',
        argument: 'count',
        variants: { '=0': '—', one, few, many, other },
      }) as const;
    const templates = {
      en: plural(
        '{count} file',
        '{count} files',
        '{count} files',
        '{count} files',
      ),
      pl: plural(
        '{count} plik',
        '{count} pliki',
        '{count} plików',
        '{count} pliku',
      ),
      ru: plural(
        '{count} файл',
        '{count} файла',
        '{count} файлов',
        '{count} файла',
      ),
    };
    const { button, tip } = demo(target);
    tip(button('Files'), {
      value: Number(count),
      locale: String(language),
      messageFormat: templates[String(language)] ?? templates.en,
      open: true,
    });
  },
  source: '<button>Files</button>',
  attributes: [
    ['value', '5'],
    ['locale', 'pl'],
  ],
  api: [
    {
      kind: 'attribute',
      name: 'messageFormat',
      type: "string | { type: 'plural' | 'select'; argument: string; variants: Record<string, unknown> }",
      description:
        'Plural or select template rendered with count taken from value.',
    },
  ],
});
