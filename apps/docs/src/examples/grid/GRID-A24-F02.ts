import {
  createGrid,
  createGridLocale,
  type GridLocale,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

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
  controls: [],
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
  render(target) {
    const doc = target.ownerDocument;
    let useFr = true;
    let order = '';
    let strict = false;
    let locale: GridLocale | undefined;

    const demo = mountGridDemo<{ id: string }>(target, {
      grid: createGrid<{ id: string }>({
        batching: 'sync',
        getRowId: (row) => row.id,
        defaultColDef: { sortable: true },
        rows: keys.map((id) => ({ id })),
        columns: [
          {
            id: 'key',
            header: 'Message key',
            width: 180,
            valueGetter: (r) => r.id,
          },
          {
            id: 'text',
            header: 'Translation (fr-CA)',
            width: 280,
            valueGetter: (r) => locale?.t(r.id) ?? '',
          },
          {
            id: 'lang',
            header: 'Language used',
            valueGetter: (r) => locale?.getStringLang(r.id) ?? 'fr-CA',
          },
        ],
      }),
      label: 'Translated strings',
      height: 220,
      hideStatus: true,
      renderCell(host, row, columnId) {
        if (columnId !== 'text') return false;
        host.lang = locale?.getStringLang(row.id) ?? 'fr-CA';
        return false;
      },
    });
    demo.toggle('Enable fr catalog', useFr, (on) => {
      useFr = on;
      update();
    });
    demo.input('Custom fallback order', {}, (value) => {
      order = value;
      update();
    });
    demo.toggle('Strict mode', strict, (on) => {
      strict = on;
      update();
    });
    const chain = demo.output('Fallback chain', '', 'Locale chain');
    const box = demo.box('Missing keys');
    const log = doc.createElement('ul');
    log.setAttribute('aria-label', 'Missing-key log');
    box.append(log);

    function update() {
      log.replaceChildren();
      locale = createGridLocale({
        locale: 'fr-CA',
        strictTranslations: strict,
        fallbackLocales: order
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
      if (useFr) locale.registerLocale('fr', fr);
      // Keep only 3 keys overridden in fr-CA by dropping two.
      locale.registerLocale('fr-CA', {
        'sort.ascending': frCa['sort.ascending'],
        'pager.next': frCa['pager.next'],
        'pager.previous': frCa['pager.previous'],
      });
      chain.value = `Chain: ${locale.getResolvedLocaleChain().join(' > ')}`;
      demo.refresh();
    }
    update();
  },
} satisfies Example;
