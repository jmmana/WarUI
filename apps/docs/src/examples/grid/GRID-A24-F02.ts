import { createGridLocale } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

const source = `const locale = createGridLocale({ locale: 'fr-CA', fallbackLocales: ['fr'],
  onMissingTranslation: (e) => console.warn(e.key) });
locale.getResolvedLocaleChain();`;

const keys = [
  'sort.ascending',
  'sort.descending',
  'sort.clear',
  'pager.next',
  'pager.previous',
];
const fr = {
  'sort.ascending': 'Trier par ordre croissant',
  'sort.descending': 'Trier par ordre décroissant',
  'sort.clear': 'Effacer le tri',
  'pager.next': 'Suivant',
  'pager.previous': 'Précédent',
};
const frCa = {
  'sort.ascending': 'Tri croissant (CA)',
  'sort.descending': 'Tri décroissant (CA)',
  'sort.clear': 'Annuler le tri (CA)',
  'pager.next': 'Suivant (CA)',
  'pager.previous': 'Précédent (CA)',
};

export default {
  featureId: 'GRID-A24-F02',
  title: 'Catalog fallback chain and missing-key reporting',
  description:
    'Lookup falls back from fr-CA to fr to English, and reports missing keys.',
  expectedBehavior:
    'Overridden keys show fr-CA text and others show French. Without the fr catalog they show English and are logged. Strict mode shows markers.',
  controls: [
    { name: 'fr', label: 'Enable fr catalog', type: 'checkbox', default: true },
    {
      name: 'order',
      label: 'Custom fallback order',
      type: 'text',
      default: '',
    },
    { name: 'strict', label: 'Strict mode', type: 'checkbox', default: false },
  ],
  api: [
    {
      kind: 'Property',
      name: 'fallbackLocales',
      description: 'Extra fallback tags.',
    },
    {
      kind: 'Property',
      name: 'onMissingTranslation',
      description: 'Called once per missing key and locale.',
    },
    {
      kind: 'Method',
      name: 'getResolvedLocaleChain',
      description: 'The ordered tags used.',
    },
    {
      kind: 'Property',
      name: 'strictTranslations',
      description: 'Render visible markers for missing keys.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const log = doc.createElement('ul');
    log.setAttribute('aria-label', 'Missing-key log');
    const locale = createGridLocale({
      locale: 'fr-CA',
      strictTranslations: values.strict === true,
      fallbackLocales: String(values.order)
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean),
      onMissingTranslation: (e) => {
        const item = doc.createElement('li');
        item.textContent = `${e.key} (${e.locale})`;
        log.append(item);
      },
    });
    locale.registerLocale('fr-CA', frCa);
    if (values.fr === true) locale.registerLocale('fr', fr);
    // Keep only 3 keys overridden in fr-CA by dropping two.
    locale.registerLocale('fr-CA', {
      'sort.ascending': frCa['sort.ascending'],
      'pager.next': frCa['pager.next'],
      'pager.previous': frCa['pager.previous'],
    });
    const chain = doc.createElement('p');
    chain.setAttribute('role', 'status');
    chain.textContent = `Chain: ${locale.getResolvedLocaleChain().join(' > ')}`;
    const list = doc.createElement('ul');
    list.setAttribute('aria-label', 'Translated strings');
    list.lang = 'fr-CA';
    for (const key of keys) {
      const item = doc.createElement('li');
      item.textContent = locale.t(key);
      const lang = locale.getStringLang(key);
      if (lang) item.lang = lang;
      list.append(item);
    }
    target.append(chain, list, log);
  },
} satisfies Example;
