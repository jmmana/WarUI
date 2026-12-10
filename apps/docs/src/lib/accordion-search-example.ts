import type { WarAccordion } from '@warlockcode/warui';
import { item } from './accordion-example.js';

const topics: ReadonlyArray<readonly [string, string]> = [
  [
    'Refund policy',
    'You can request a refund within 30 days. Refund requests are answered in two days.',
  ],
  [
    'Shipping times',
    'Standard shipping takes five days. Express shipping takes two days.',
  ],
  [
    'Warranty',
    'Every product has a two year warranty. The warranty covers defects, not damage.',
  ],
  ['Billing documents', 'Download each invoice PDF from your account page.'],
  [
    'Café partners',
    'Our café partners offer pickup points. Résumé of the terms is online.',
  ],
  [
    'Account security',
    'Use an API key for scripts. Rotate the API key every quarter.',
  ],
  ['Getting started', 'Create an account, then create your first API key.'],
  [
    'Data privacy',
    'We store data in the EU. Data export is available on request.',
  ],
];

/** Searchable FAQ markup with `count` items (the eight topics repeat). */
export function searchFaq(
  count = 8,
  attributes: Record<string, string> = {},
): string {
  return Array.from({ length: count }, (_, index) => {
    const [header, body] = topics[index % topics.length]!;
    const value = `item-${index + 1}`;
    const label =
      index >= topics.length
        ? `${header} ${Math.floor(index / topics.length) + 1}`
        : header;
    return item(value, label, attributes[value] ?? '').replace(
      `<p slot="panel">${label} details.</p>`,
      `<p slot="panel">${body}</p>`,
    );
  }).join('');
}

/** Adds a button per preset query and a clear button to the example. */
export function queryButtons(
  accordion: WarAccordion,
  button: (label: string, run: () => void) => void,
  presets: readonly string[],
): void {
  for (const query of presets)
    button(`"${query}"`, () => accordion.setSearchQuery(query));
  button('Clear search', () => accordion.clearSearch());
}

/** Writes the visible and match counts after every filter pass. */
export function reportFilter(
  accordion: WarAccordion,
  log: (message: string) => void,
): void {
  accordion.addEventListener('war-filter-change', () =>
    log(
      `visible: ${accordion.visibleCount}, matches: ${accordion.matchCount}, query: "${accordion.searchQuery}"`,
    ),
  );
}
