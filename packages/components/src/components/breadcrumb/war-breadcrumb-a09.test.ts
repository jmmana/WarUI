import { afterEach, expect, test } from 'vitest';
import { WarBreadcrumb, type WarBreadcrumbItem } from './war-breadcrumb.js';
import { detectDir, formatMessage } from './breadcrumb-extras.js';

const trail: WarBreadcrumbItem[] = [
  { label: 'Home', href: '/', id: 'home' },
  { label: 'Shop', href: '/shop', id: 'shop' },
  { label: 'Shoes' },
];

async function mount(setup: (el: WarBreadcrumb) => void = () => undefined) {
  const el = new WarBreadcrumb();
  el.items = trail;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const part = (el: WarBreadcrumb, selector: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(selector);

afterEach(() => document.body.replaceChildren());

test('BREA-A09-F01 mirrors directional separators in right-to-left layouts', async () => {
  const el = await mount((e) => {
    e.separator = '>';
    e.dir = 'rtl';
    e.style.direction = 'rtl';
  });
  expect(part(el, '[part="separator"]')!.textContent).toBe('<');
  el.mirrorSeparators = false;
  await el.updateComplete;
  expect(part(el, '[part="separator"]')!.textContent).toBe('>');
});

test('BREA-A09-F02 key direction follows the reading direction unless physical', async () => {
  const move = async (keyDirection: 'logical' | 'physical', key: string) => {
    const el = await mount((e) => {
      e.keyDirection = keyDirection;
      e.keyboard = 'roving';
      e.style.direction = 'rtl';
    });
    const links = el.shadowRoot!.querySelectorAll<HTMLElement>('ol a');
    links[0]!.focus();
    links[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
    );
    return el.shadowRoot!.activeElement === links[1];
  };
  expect(await move('logical', 'ArrowLeft')).toBe(true);
  expect(await move('physical', 'ArrowRight')).toBe(true);
});

test('BREA-A09-F03 replaces built-in strings with a message table', async () => {
  const el = await mount();
  el.setMessages({ breadcrumbNavigation: 'Chemin' });
  await el.updateComplete;
  expect(part(el, 'nav')!.getAttribute('aria-label')).toBe('Chemin');
  el.setMessages({ other: 'x' });
  expect(part(el, 'nav')!.getAttribute('aria-label')).toBe('Chemin');
});

test('BREA-A09-F04 resolves per-locale labels with fallbacks', async () => {
  const el = await mount((e) => {
    e.labels = { shop: { es: 'Tienda', en: 'Shop' } };
    e.locale = 'es-MX';
  });
  expect(el.shadowRoot!.textContent).toContain('Tienda');
  el.locale = 'de';
  el.fallbackLocales = ['en'];
  await el.updateComplete;
  expect(el.shadowRoot!.textContent).toContain('Shop');
});

test('BREA-A09-F05 sets label direction explicitly or from the text', async () => {
  const el = await mount((e) => {
    e.items = [{ label: 'Home', href: '/' }, { label: 'שלום' }];
    e.autoDetectDir = true;
  });
  expect(part(el, '[part="label"]')!.getAttribute('dir')).toBe('rtl');
  expect(part(el, 'a[part="link"]')!.getAttribute('dir')).toBe('ltr');
  expect(detectDir('123')).toBeUndefined();
  el.labelDir = 'ltr';
  await el.updateComplete;
  expect(part(el, '[part="label"]')!.getAttribute('dir')).toBe('ltr');
});

test('BREA-A09-F06 makes URL segments readable', async () => {
  const el = await mount((e) => {
    e.items = [];
    e.fromUrl = '/gu%C3%ADas/primeros-pasos';
    e.decodeSegments = true;
    e.titleCase = true;
  });
  expect(el.getItems().map((i) => i.label)).toEqual([
    'Guías',
    'Primeros Pasos',
  ]);
});

test('BREA-A09-F07 sorts menu entries by locale and number', async () => {
  const { sortEntries } = await import('./breadcrumb-extras.js');
  const entries = [
    { label: 'item 10' },
    { label: 'item 2' },
    { label: 'Item 1' },
  ];
  expect(sortEntries(entries, 'en', true, '').map((e) => e.label)).toEqual(
    ['Item 1', 'item 2', 'item 10'].sort((a, b) =>
      a.localeCompare(b, 'en', { numeric: true }),
    ),
  );
  expect(sortEntries(entries, 'en', false, '')).toBe(entries);
});

test('BREA-A09-F08 formats numbers with a numbering system', async () => {
  const el = await mount((e) => {
    e.items = [{ label: 'Inbox', badge: 12 }];
    e.numberingSystem = 'arab';
    e.locale = 'ar';
  });
  expect(part(el, '[part="badge"]')!.textContent.trim()).toBe(
    new Intl.NumberFormat('ar', { numberingSystem: 'arab' }).format(12),
  );
});

test('BREA-A09-F09 formats plural-aware messages', async () => {
  const text = '{n, plural, one {# step} other {# steps}}';
  expect(formatMessage(text, { n: 1 }, 'en')).toBe('1 step');
  expect(formatMessage(text, { n: 3 }, 'en')).toBe('3 steps');
  const el = await mount((e) => (e.messageFormat = 'icu'));
  expect(el.plural(text, 2)).toBe('2 steps');
});

test('BREA-A09-F10 separators follow the locale', async () => {
  const el = await mount((e) => {
    e.separator = '/';
    e.localeSeparators = { ja: '›' };
    e.locale = 'ja';
  });
  expect(part(el, '[part="separator"]')!.textContent).toBe('›');
});

test('BREA-A09-F11 label wrapping is selectable', async () => {
  const el = await mount((e) => {
    e.labelWrap = 'wrap';
    e.itemMaxWidth = '4em';
  });
  expect(el.getAttribute('label-wrap')).toBe('wrap');
});

test('BREA-A09-F12 switching locale keeps the path and fires localechange', async () => {
  const el = await mount((e) => {
    e.locale = 'en';
    e.localeRoutes = { en: '', es: '/es' };
  });
  const seen: string[] = [];
  el.addEventListener('localechange', (e) =>
    seen.push((e as CustomEvent<{ locale: string }>).detail.locale),
  );
  el.switchLocale('es');
  await el.updateComplete;
  expect(el.getItems().map((i) => i.href)).toEqual([
    '/es/',
    '/es/shop',
    undefined,
  ]);
  expect(seen).toEqual(['es']);
});
