import { createGridLocale } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';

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
  controls: [
    {
      name: 'locale',
      label: 'Locale',
      type: 'select',
      default: 'en-US',
      options: [
        { value: 'en-US', label: 'en-US' },
        { value: 'de-DE', label: 'de-DE' },
        { value: 'fr-FR', label: 'fr-FR' },
        { value: 'ja-JP', label: 'ja-JP' },
        { value: 'ar-EG', label: 'ar-EG' },
      ],
    },
    {
      name: 'rawKeys',
      label: 'Show raw string keys',
      type: 'checkbox',
      default: false,
    },
  ],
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
  render(target, values) {
    const doc = target.ownerDocument;
    const locale = createGridLocale({
      rawKeys: values.rawKeys === true,
    });
    for (const [tag, catalog] of Object.entries(catalogs))
      locale.registerLocale(tag, catalog);
    locale.setLocale(String(values.locale));
    const t = (key: string, params?: Record<string, string | number>) =>
      locale.t(key, params);

    const root = doc.createElement('div');
    root.setAttribute('data-war-grid-root', '');
    root.setAttribute('role', 'group');
    locale.bindRoot(root);
    if (String(values.locale).startsWith('ar')) root.dir = 'rtl';

    const filter = doc.createElement('input');
    filter.type = 'text';
    filter.placeholder = t('filter.placeholder');
    filter.setAttribute('aria-label', t('filter.aria'));

    const menu = doc.createElement('button');
    menu.type = 'button';
    menu.textContent = t('menu.open');

    const table = doc.createElement('table');
    const head = table.createTHead().insertRow();
    for (const col of ['name', 'price']) {
      const th = doc.createElement('th');
      th.scope = 'col';
      const sort = doc.createElement('button');
      sort.type = 'button';
      sort.textContent = t(`column.${col}`);
      sort.setAttribute('aria-label', t('sort.aria', { column: t(`column.${col}`) }));
      th.append(sort);
      head.append(th);
    }
    const body = table.createTBody();

    const pageSize = 10;
    const pages = 5;
    let page = 1;
    const status = doc.createElement('span');
    status.setAttribute('role', 'status');
    const previous = doc.createElement('button');
    previous.type = 'button';
    previous.textContent = t('pager.previous');
    const next = doc.createElement('button');
    next.type = 'button';
    next.textContent = t('pager.next');
    const draw = () => {
      body.replaceChildren();
      for (let i = 0; i < pageSize; i++) {
        const n = (page - 1) * pageSize + i + 1;
        const row = body.insertRow();
        row.insertCell().textContent = `Product ${n}`;
        row.insertCell().textContent = String(5 + (n % 25));
      }
      status.textContent = t('pager.status', { page, pages });
    };
    previous.addEventListener('click', () => {
      page = Math.max(1, page - 1);
      draw();
    });
    next.addEventListener('click', () => {
      page = Math.min(pages, page + 1);
      draw();
    });
    draw();
    root.append(filter, menu, table, previous, status, next);
    target.append(root);
  },
} satisfies Example;
