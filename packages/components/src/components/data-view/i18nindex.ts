import { registerDataViewFeatures } from './features.js';
import { getResolvedLocale } from './i18n.js';

type Key = string | number;
type Item = Record<string, unknown>;

export interface WarDataViewIndexBar {
  /** 'locale' (default) uses the locale alphabet, 'data' the initials present, 'custom' the alphabet below. */
  source?: 'locale' | 'data' | 'custom';
  alphabet?: string[];
  /** Field whose first letter buckets an item. Default the item name or title. */
  field?: string;
  /** Reading field for kanji (Japanese). */
  readingField?: string;
  overflowLabel?: string;
}

interface IndexHost extends HTMLElement {
  locale?: string;
  indexBar?: WarDataViewIndexBar;
  keyField: string;
  visibleKeys(): Key[];
  getItemByKey?(key: Key): unknown;
  readonly shadowRoot: ShadowRoot | null;
}

const range = (from: string, to: string): string[] =>
  Array.from(
    { length: to.codePointAt(0)! - from.codePointAt(0)! + 1 },
    (_, i) => String.fromCodePoint(from.codePointAt(0)! + i),
  );
const LATIN = range('A', 'Z');
const ALPHABETS: Record<string, string[]> = {
  sv: [...LATIN, 'Å', 'Ä', 'Ö'],
  da: [...LATIN, 'Æ', 'Ø', 'Å'],
  nb: [...LATIN, 'Æ', 'Ø', 'Å'],
  es: [...range('A', 'N'), 'Ñ', ...range('O', 'Z')],
  tr: [
    ...range('A', 'C'),
    'Ç',
    ...range('D', 'G'),
    'Ğ',
    'H',
    'I',
    'İ',
    ...range('J', 'O'),
    'Ö',
    ...range('P', 'S'),
    'Ş',
    'T',
    'U',
    'Ü',
    ...range('V', 'Z'),
  ],
  ru: range('А', 'Я'),
  el: range('Α', 'Ω').filter((c) => c !== '΢'),
  ja: ['あ', 'か', 'さ', 'た', 'な', 'は', 'ま', 'や', 'ら', 'わ'],
};

/** Alphabet for a locale; Latin when the language has no entry. */
export const alphabetFor = (locale: string): string[] =>
  ALPHABETS[locale.split('-')[0]!] ?? LATIN;

const labelOf = (host: IndexHost, item: Item): string => {
  const options = host.indexBar;
  const reading = options?.readingField
    ? item[options.readingField]
    : undefined;
  const value =
    reading ?? item[options?.field ?? 'name'] ?? item.title ?? item.label ?? '';
  return typeof value === 'string' || typeof value === 'number'
    ? String(value)
    : '';
};

/** Buckets every item into exactly one letter; unmatched ones go to the overflow bucket. */
export function bucketItems(host: IndexHost): {
  letters: string[];
  buckets: Map<string, Key[]>;
  overflow: string;
} {
  const locale = host.locale || getResolvedLocale(host as never);
  const options = host.indexBar ?? {};
  const overflow = options.overflowLabel ?? '#';
  const collator = new Intl.Collator(locale, { sensitivity: 'base' });
  const keys = host.visibleKeys();
  const first = (text: string): string => [...text.trim()][0] ?? '';
  let letters: string[];
  if (options.source === 'custom' && options.alphabet)
    letters = options.alphabet;
  else if (options.source === 'data')
    letters = [
      ...new Set(
        keys
          .map((k) =>
            first(
              labelOf(host, host.getItemByKey?.(k) as Item),
            ).toLocaleUpperCase(locale),
          )
          .filter(Boolean),
      ),
    ].sort(collator.compare);
  else letters = alphabetFor(locale);
  const buckets = new Map<string, Key[]>(letters.map((l) => [l, []]));
  buckets.set(overflow, []);
  for (const key of keys) {
    const initial = first(labelOf(host, host.getItemByKey?.(key) as Item));
    let chosen = overflow;
    if (initial) {
      for (const letter of letters) {
        if (collator.compare(letter, initial) <= 0) chosen = letter;
        else break;
      }
      if (collator.compare(letters[0] ?? '', initial) > 0) chosen = overflow;
    }
    buckets.get(chosen)!.push(key);
  }
  return { letters, buckets, overflow };
}

export function syncIndex(host: IndexHost): void {
  const root = host.shadowRoot;
  if (!root || !host.indexBar) return;
  root.querySelector('[data-war-index]')?.remove();
  const { letters, buckets, overflow } = bucketItems(host);
  const nav = document.createElement('nav');
  nav.setAttribute('data-war-index', '');
  nav.setAttribute('aria-label', 'Index');
  nav.style.setProperty('position', 'sticky');
  nav.style.setProperty('inset-inline-end', '0');
  for (const letter of [...letters, overflow]) {
    const keys = buckets.get(letter) ?? [];
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = letter;
    button.disabled = keys.length === 0;
    button.addEventListener('click', () => {
      const target = keys[0];
      if (target === undefined) return;
      root
        .querySelector<HTMLElement>(
          `[data-war-row][data-key="${String(target)}"]`,
        )
        ?.scrollIntoView?.({ block: 'start' });
      host.dispatchEvent(
        new CustomEvent('war-index-jump', {
          detail: { letter, key: target, count: keys.length },
          bubbles: true,
          composed: true,
        }),
      );
    });
    nav.append(button);
  }
  root.append(nav);
}

registerDataViewFeatures({ syncIndex: syncIndex });
