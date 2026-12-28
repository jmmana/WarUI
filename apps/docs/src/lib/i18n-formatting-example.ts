import { resolveDirection } from '@warlockcode/warui-core/i18n/locale';
import { check, choice } from './element-example.js';
import type { Control, Example } from './examples.js';

export type Values = Readonly<Record<string, string | boolean | number>>;

const LANGUAGES = ['en', 'es', 'de', 'fr', 'sv', 'ja', 'ar'] as const;

/** The language and direction controls every formatting example has. */
const shared = (language: string): Control[] => [
  choice('language', 'Language', language, LANGUAGES),
  check('rtl', 'Right to left'),
];

/** Creates an element with text and attributes. */
export function make(
  doc: Document,
  name: string,
  text = '',
  attributes: Readonly<Record<string, string>> = {},
): HTMLElement {
  const element = doc.createElement(name);
  element.textContent = text;
  for (const [key, value] of Object.entries(attributes))
    element.setAttribute(key, value);
  return element;
}

/** One line of output per locale, each with the `lang` and `dir` screen readers need. */
export function lines(
  doc: Document,
  locales: readonly string[],
  text: (locale: string) => string,
): HTMLElement {
  const list = make(doc, 'ul');
  for (const locale of new Set(locales)) {
    const item = make(doc, 'li', `${locale}: `);
    const dir = resolveDirection(locale);
    item.append(make(doc, 'bdi', text(locale), { lang: locale, dir }));
    list.append(item);
  }
  return list;
}

/** The same script serves every framework: the helpers are plain functions. */
const sources = (code: string): Example['sources'] => ({
  html: code,
  react: code,
  angular: code,
  vue: code,
  blazor: `// wwwroot/format.js, called through JS interop\n${code}`,
});

/** A live example of one formatting helper. */
export function formattingExample(
  demo: Pick<
    Example,
    'featureId' | 'title' | 'description' | 'expectedBehavior' | 'api'
  > & {
    language?: string;
    controls?: readonly Control[];
    code: string;
    draw(target: HTMLElement, locale: string, values: Values): void;
  },
): Example {
  const { language = 'en', controls = [], code, draw, ...example } = demo;
  return {
    ...example,
    status: 'stable',
    controls: [...shared(language), ...controls],
    sources: sources(code),
    render(target, values) {
      const stage = make(target.ownerDocument, 'div', '', {
        dir: values.rtl ? 'rtl' : 'ltr',
      });
      target.append(stage);
      draw(stage, String(values.language), values);
    },
  };
}
