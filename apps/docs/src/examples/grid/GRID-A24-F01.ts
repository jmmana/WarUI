import { createGridLocale } from '@warlockcode/warui-core';
import { createGrid } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { mountGridDemo } from './_demo/index.js';

const source = `const locale = createGridLocale({ locale: 'de-DE' });
locale.registerLocale('de-DE', { 'pager.next': 'Weiter' });
locale.t('pager.next');`;

const catalogs: Record<string, Record<string, string>> = {
  'de-DE': {
    'column.name': 'Produkt',
    'column.price': 'Preis',
    'sort.aria': 'Sortieren nach {column}',
    'menu.open': 'Spaltenmenü',
    'filter.placeholder': 'Produkte filtern',
    'filter.aria': 'Produkte filtern',
    'pager.next': 'Weiter',
    'pager.previous': 'Zurück',
    'pager.status': 'Seite {page} von {pages}',
  },
  'fr-FR': {
    'column.name': 'Produit',
    'column.price': 'Prix',
    'sort.aria': 'Trier par {column}',
    'menu.open': 'Menu de colonne',
    'filter.placeholder': 'Filtrer les produits',
    'filter.aria': 'Filtrer les produits',
    'pager.next': 'Suivant',
    'pager.previous': 'Précédent',
    'pager.status': 'Page {page} sur {pages}',
  },
  'ja-JP': {
    'column.name': '商品',
    'column.price': '価格',
    'sort.aria': '{column}で並べ替え',
    'menu.open': '列メニュー',
    'filter.placeholder': '商品を絞り込む',
    'filter.aria': '商品を絞り込む',
    'pager.next': '次へ',
    'pager.previous': '前へ',
    'pager.status': '{pages}ページ中{page}ページ',
  },
  'ar-EG': {
    'column.name': 'المنتج',
    'column.price': 'السعر',
    'sort.aria': 'ترتيب حسب {column}',
    'menu.open': 'قائمة العمود',
    'filter.placeholder': 'تصفية المنتجات',
    'filter.aria': 'تصفية المنتجات',
    'pager.next': 'التالي',
    'pager.previous': 'السابق',
    'pager.status': 'صفحة {page} من {pages}',
  },
};

export default {
  featureId: 'GRID-A24-F01',
  title: 'Locale selection and built-in catalog',
  description:
    'Every built-in grid string resolves through a catalog for the active BCP 47 locale.',
  expectedBehavior:
    'Choosing a locale re-renders the grid chrome in that language. With raw keys on, each string shows its catalog key.',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createGridLocale',
      description: 'Creates the locale controller.',
    },
    {
      kind: 'Method',
      name: 'registerLocale',
      description: 'Registers a catalog for a tag.',
    },
    { kind: 'Method', name: 't', description: 'Resolves a message key.' },
    {
      kind: 'Event',
      name: 'localeChanged',
      description: 'Fires with the previous and next tag.',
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
    const locale = createGridLocale({ rawKeys: false });
    for (const [tag, catalog] of Object.entries(catalogs))
      locale.registerLocale(tag, catalog);
    locale.setLocale('en-US');
    const t = (key: string, params?: Record<string, string | number>) =>
      locale.t(key, params);

    const pageSize = 10;
    const pages = 5;
    let page = 1;
    let query = '';
    const products = Array.from({ length: pageSize * pages }, (_, i) => ({
      id: i + 1,
      name: `Product ${i + 1}`,
      price: 5 + ((i + 1) % 25),
    }));
    const build = () =>
      createGrid<(typeof products)[number]>({
        batching: 'sync',
        getRowId: (row) => String(row.id),
        defaultColDef: { sortable: true },
        rows: products
          .filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
          .slice((page - 1) * pageSize, page * pageSize),
        columns: [
          { id: 'name', field: 'name', header: t('column.name') },
          { id: 'price', field: 'price', header: t('column.price') },
        ],
      });

    const demo = mountGridDemo(target, {
      grid: build(),
      label: 'Products',
      height: 300,
      selection: 'single',
      editable: [],
      hideStatus: true,
    });
    demo.root.setAttribute('data-war-grid-root', '');
    locale.bindRoot(demo.root);

    demo.select(
      'Locale',
      Object.keys(catalogs)
        .concat('en-US')
        .sort()
        .map((tag) => [tag, tag] as const),
      (tag) => {
        locale.setLocale(tag);
        update();
      },
      'en-US',
    );
    demo.toggle('Show raw string keys', false, (on) => {
      locale.setRawKeys(on);
      update();
    });
    const filter = demo.input('Filter', { type: 'text' }, (text) => {
      query = text;
      page = 1;
      update();
    });
    const menu = demo.button('', () => undefined);
    const previous = demo.button('', () => {
      page = Math.max(1, page - 1);
      update();
    });
    const status = demo.output('Page status', '', 'Pager');
    const next = demo.button('', () => {
      page = Math.min(pages, page + 1);
      update();
    });

    function update() {
      const tag = locale.getLocale();
      demo.root.dir = tag.startsWith('ar') ? 'rtl' : 'ltr';
      filter.placeholder = t('filter.placeholder');
      filter.setAttribute('aria-label', t('filter.aria'));
      menu.textContent = t('menu.open');
      previous.textContent = t('pager.previous');
      next.textContent = t('pager.next');
      status.value = t('pager.status', { page, pages });
      demo.setGrid(build());
    }
    update();
  },
} satisfies Example;
