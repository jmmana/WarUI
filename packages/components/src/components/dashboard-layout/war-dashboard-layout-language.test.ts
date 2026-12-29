import { afterEach, expect, it, vi } from 'vitest';
import { es } from '@warlockcode/warui-core/i18n/messages/dashboard-layout';
import {
  makeDashboard,
  settleDashboard,
} from './__fixtures__/dashboard-layout-test-kit.js';
import { registerMessages } from '../../base/messages.js';
import {
  createDashboardLanguage,
  DEFAULT_MESSAGES,
  parsePhysicalLayout,
  getDashboardHandles,
  type DashboardLanguageOptions,
} from './dashboard-language.js';

afterEach(() => document.body.replaceChildren());

async function makeLanguage(options: DashboardLanguageOptions = {}) {
  const el = await makeDashboard({
    editable: true,
    items: [{ id: 'a', title: 'Sales', x: 0, y: 0, w: 3, h: 2 }],
  });
  const language = createDashboardLanguage(el, options);
  await settleDashboard(el);
  const query = (selector: string) => el.shadowRoot!.querySelector(selector)!;
  return { el, language, query };
}

it('has a text for every key of the catalog', async () => {
  const { language } = await makeLanguage();
  const messages = language.getMessages();
  expect(Object.keys(messages)).toEqual(Object.keys(DEFAULT_MESSAGES));
  expect(Object.values(messages).every(Boolean)).toBe(true);
});

it('replaces and overrides texts, once per change', async () => {
  const { el, language, query } = await makeLanguage();
  const changed = vi.fn();
  el.addEventListener('war-messages-change', changed);
  language.setMessages({ dashGrip: 'Déplacer {title}' });
  await settleDashboard(el);
  expect(query('.grip').getAttribute('aria-label')).toBe(
    'Déplacer \u2068Sales\u2069',
  );
  expect(language.getMessageSource('dashGrip')).toBe('override');
  expect(language.getMessageSource('dashRole')).toBe('base');
  expect(changed).toHaveBeenCalledTimes(1);
  language.setMessages({});
  await settleDashboard(el);
  expect(query('.grip').getAttribute('aria-label')).toBe(
    'Move \u2068Sales\u2069',
  );
});

it('walks the fallback chain and reports each gap once', async () => {
  registerMessages('dashboard-layout', 'es', es);
  const missing = vi.fn();
  const { el, language } = await makeLanguage({
    catalogs: { 'pt-BR': { dashRole: 'painel' }, pt: { dashLabel: 'Painel' } },
    fallbackLocales: { 'pt-BR': 'es', es: 'pt-BR' },
    onMissingMessage: missing,
    missingMessageStrategy: 'marker',
  });
  language.setLocale('pt-BR');
  await settleDashboard(el);
  const text = (key: string) =>
    (el as unknown as { text(k: string): string }).text(key);
  expect([text('dashRole'), text('dashLabel')]).toEqual(['painel', 'Painel']);
  expect(text('dashEmpty')).toBe('⟦Sin paneles⟧');
  expect(text('dashMovable')).toBe('panel movible');
  text('dashEmpty');
  expect(missing.mock.calls.filter(([key]) => key === 'dashEmpty')).toEqual([
    ['dashEmpty', 'pt-BR'],
  ]);
});

it('fills plurals, braces and unknown names', async () => {
  const { el, language } = await makeLanguage({
    catalogs: {
      pl: { dashCount: { '=0': 'nic', few: '# panele', other: '# paneli' } },
      en: { dashMoved: '{{x}} {nope} {title} {title}' },
    },
    bidiIsolateParams: false,
  });
  const text = (key: string, values: Record<string, unknown>) =>
    (el as unknown as { text(k: string, v: unknown): string }).text(
      key,
      values,
    );
  expect(text('dashMoved', { title: '{y}' })).toBe('{x} {nope} {y} {y}');
  language.setLocale('pl');
  expect([0, 2, 5].map((count) => text('dashCount', { count }))).toEqual([
    'nic',
    '2 panele',
    '5 paneli',
  ]);
});

it('sends every string through the adapter and survives its errors', async () => {
  const translate = vi.fn((key: string) => {
    if (key === 'dashRole') throw new Error('down');
    return key === 'dashLabel' ? 'Mine' : undefined;
  });
  const { query } = await makeLanguage({ translate });
  const grid = query('.grid');
  expect(grid.getAttribute('aria-label')).toBe('Mine');
  expect(grid.getAttribute('aria-roledescription')).toBe('dashboard');
});

it('switches locale and direction without losing the layout or focus', async () => {
  const { el, language, query } = await makeLanguage({ coupleDirection: true });
  const locale = vi.fn();
  const dir = vi.fn();
  el.addEventListener('war-locale-change', locale);
  el.addEventListener('war-dir-change', dir);
  const tile = query('.tile') as HTMLElement;
  tile.focus();
  const before = language.getLayoutDocument();
  language.setLocale('ar');
  // jsdom takes the direction from the style, not from `dir`.
  el.style.direction = 'rtl';
  el.requestUpdate();
  await settleDashboard(el);
  expect(language.getResolvedDir()).toBe('rtl');
  expect(el.getAttribute('dir')).toBe('rtl');
  expect(locale).toHaveBeenCalledTimes(1);
  expect(dir).toHaveBeenCalledTimes(1);
  expect(language.getLayoutDocument()).toEqual(before);
  expect(el.shadowRoot!.activeElement).toBe(tile);
  expect(query('.kit').getAttribute('lang')).toBe('ar');
  expect(tile.getAttribute('aria-description')).toContain('from the right');
  // The logical start of column 0 stays 0: the start edge is the right one.
  expect(tile.style.getPropertyValue('--_x')).toBe('0px');
});

it('changes, mutes and delivers announcements', async () => {
  const said: string[] = [];
  const { el, language } = await makeLanguage({
    onAnnounce: (text) => `[custom] ${text}`,
  });
  el.addEventListener('war-announcement', (event) =>
    said.push((event as CustomEvent<{ message: string }>).detail.message),
  );
  language.applyLayoutReset();
  language.setOptions({ muteAnnouncements: true });
  language.applyLayoutReset();
  expect(said).toEqual(['[custom] Layout reset']);
});

it('keeps titles apart and names tooltips with their keys', async () => {
  const { language, query } = await makeLanguage();
  expect(query('.title').getAttribute('dir')).toBe('auto');
  expect(query('.title').hasAttribute('title')).toBe(false);
  language.openTooltip('.grip');
  expect(query('[role=tooltip]').textContent).toBe(
    'Move \u2068Sales\u2069 (Space, Ctrl+Arrow keys)',
  );
  language.closeTooltip();
  language.close();
  expect(query('.title').getAttribute('title')).toBe('Sales');
});

it('converts physical layouts and handle names', async () => {
  const physical = [{ id: 'a', left: 0, top: 0, width: 3, height: 2 }];
  expect(parsePhysicalLayout(physical, { dir: 'rtl', columns: 12 })[0]!.x).toBe(
    9,
  );
  expect(() => parsePhysicalLayout(physical, {} as never)).toThrow(TypeError);
  expect(getDashboardHandles(['inline-end', 'left'], 'rtl')).toEqual([
    'e',
    'e',
  ]);
  const { language } = await makeLanguage();
  expect(language.setLayoutDocument('{bad')).toBe(0);
  language.setResizeHandles(['inline-end'], 'a');
  const saved = language.getLayoutDocument();
  expect(language.setLayoutDocument(saved)).toBe(1);
});

it('collapses header actions that do not fit, keeping their names', async () => {
  const { el, language, query } = await makeLanguage();
  const actions = [{ id: 'x', label: 'Export', icon: '⇩' }];
  el.items = el.items.map((p) => ({ ...p, actions }));
  await settleDashboard(el);
  Object.defineProperty(query('header'), 'scrollWidth', { get: () => 400 });
  language.setOptions({});
  await settleDashboard(el);
  expect(query('.action').getAttribute('aria-label')).toBe('Export');
  const more = query('.war-more') as HTMLButtonElement;
  more.click();
  expect(more.getAttribute('aria-expanded')).toBe('true');
  expect(query('.war-more-menu').textContent).toBe('Export');
});

it('writes the size mark and the text version in the digits of the locale', async () => {
  const { el, language, query } = await makeLanguage({
    sizeIndicator: { unit: 'percent' },
    numberingSystem: 'arab',
  });
  language.setLocale('ar-EG');
  Object.assign(el, {
    drag: {
      id: 'a',
      mode: 'resize',
      preview: el.getLayout(),
      target: { x: 0, y: 0, w: 3, h: 2 },
    },
  });
  el.requestUpdate();
  await settleDashboard(el);
  expect(query('.war-size').textContent).toContain('٢٥');
  expect(el.asText()[0]).toContain('١');
});
