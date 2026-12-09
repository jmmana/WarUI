import { afterEach, expect, it, vi } from 'vitest';
import { localeWatcherCount } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { WarUITestMode } from '../../base/dev-warn.js';
import { WarStack } from './war-stack.js';
import {
  STACK_DICTIONARIES,
  registerStackLocale,
  resolveStackStrings,
} from './stack-i18n.js';

async function mount(
  props: Partial<WarStack> = {},
  attrs: Record<string, string> = {},
  kids: (string | HTMLElement)[] = ['One', 'Two', 'Three'],
  parent: Element = document.body,
) {
  const el = new WarStack();
  Object.assign(el, props);
  for (const [name, value] of Object.entries(attrs))
    el.setAttribute(name, value);
  for (const kid of kids) {
    if (typeof kid === 'string') {
      const child = document.createElement('button');
      child.textContent = kid;
      el.append(child);
    } else el.append(kid);
  }
  parent.append(el);
  await el.updateComplete;
  return el;
}
const base = (el: WarStack) =>
  el.shadowRoot!.querySelector<HTMLElement>('[part=base]')!;
const style = (el: WarStack, name: string) =>
  base(el).style.getPropertyValue(name);
const sheet = () =>
  WarStack.styles
    .map((s) => String((s as { cssText?: string }).cssText ?? ''))
    .join('\n');
const status = (el: WarStack) =>
  el.shadowRoot!.querySelector('[role=status]')?.textContent?.trim();
const tick = async () => {
  await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
};

afterEach(() => {
  WarUIConfig.reset();
  WarUITestMode.silentWarnings = false;
  document.documentElement.removeAttribute('lang');
  document.documentElement.removeAttribute('dir');
  document.body.replaceChildren();
});

// F01 ---------------------------------------------------------------
it('STAC-A07-F01: a row stack flows from the inline start, so it mirrors in dir="rtl"', async () => {
  const el = await mount({ axis: 'row' }, { dir: 'rtl' });
  expect(style(el, 'flex-direction')).toBe('row');
  expect(el.resolvedDirection).toBe('rtl');
  // DOM order never changes, so reading and Tab order stay predictable.
  expect([...el.children].map((c) => c.textContent)).toEqual([
    'One',
    'Two',
    'Three',
  ]);
  expect(sheet()).not.toMatch(/(?:margin|padding|border)-(?:left|right)/);
  expect(sheet()).not.toMatch(/(?:^|[\s;{])(?:left|right)\s*:/);
});

it('STAC-A07-F01: align start and end use flex-start and flex-end in ltr and rtl', async () => {
  for (const dir of ['ltr', 'rtl']) {
    const el = await mount({ axis: 'row' }, { dir });
    for (const [align, expected] of [
      ['start', 'flex-start'],
      ['end', 'flex-end'],
    ] as const) {
      el.align = align;
      await el.updateComplete;
      expect(style(el, 'align-items')).toBe(expected);
    }
    el.justify = 'start';
    await el.updateComplete;
    expect(style(el, 'justify-content')).toBe('flex-start');
  }
});

it('STAC-A07-F01: supports dir ltr, rtl and auto, and a nested rtl stack in an ltr container', async () => {
  const outer = await mount({ axis: 'row' }, { dir: 'ltr' }, []);
  const inner = await mount({ axis: 'row' }, { dir: 'rtl' }, ['A'], outer);
  const plain = await mount({}, {}, ['A'], outer);
  expect(outer.resolvedDirection).toBe('ltr');
  expect(inner.resolvedDirection).toBe('rtl');
  expect(plain.resolvedDirection).toBe('ltr');
  const auto = await mount({}, { dir: 'auto' }, ['مرحبا']);
  expect(auto.resolvedDirection).toBe('rtl');
  const latin = await mount({}, { dir: 'auto' }, ['Hello']);
  expect(latin.resolvedDirection).toBe('ltr');
});

// F02 ---------------------------------------------------------------
it('STAC-A07-F02: dir="auto" gives every item its own direction and cleans up afterwards', async () => {
  const el = await mount({}, { dir: 'auto' }, [
    'تقرير Q4',
    'Analytics',
    '(v2.4) تحديث',
  ]);
  expect([...el.children].map((c) => c.getAttribute('dir'))).toEqual([
    'auto',
    'auto',
    'auto',
  ]);
  const own = document.createElement('span');
  own.setAttribute('dir', 'ltr');
  el.append(own);
  el.setAttribute('dir', 'auto');
  await tick();
  expect(own.getAttribute('dir')).toBe('ltr');
  el.setAttribute('dir', 'rtl');
  await tick();
  expect(el.children[0]?.hasAttribute('dir')).toBe(false);
  expect(own.getAttribute('dir')).toBe('ltr');
});

it('STAC-A07-F02: items are isolated so mixed scripts cannot distort the layout', async () => {
  const el = await mount();
  expect(el.hasAttribute('data-war-no-isolate')).toBe(false);
  expect(sheet()).toMatch(/::slotted\(\*\)\s*\{\s*unicode-bidi: isolate/);
  el.setAttribute('isolate-bidi', 'false');
  await el.updateComplete;
  expect(el.hasAttribute('data-war-no-isolate')).toBe(true);
  // A child that starts with a bracket and Latin text keeps the strong first letter rule.
  const mixed = await mount({}, { dir: 'auto' }, ['(v2.4) تحديث']);
  expect(mixed.resolvedDirection).toBe('ltr');
});

it('STAC-A07-F02: aria-label is passed through unchanged in ltr and rtl', async () => {
  for (const dir of ['ltr', 'rtl']) {
    const el = await mount(
      { ariaRole: 'group', ariaLabel: 'تقرير Q4' },
      { dir },
    );
    expect(base(el).getAttribute('aria-label')).toBe('تقرير Q4');
    expect(base(el).getAttribute('role')).toBe('group');
  }
});

// F03 ---------------------------------------------------------------
it('STAC-A07-F03: locale order is locale, i18n.locale, WarUIConfig, nearest lang, en', async () => {
  const wrapper = document.createElement('div');
  document.body.append(wrapper);
  const el = await mount({}, {}, ['A'], wrapper);
  expect(el.resolvedLocale).toBe('en');
  wrapper.setAttribute('lang', 'fr');
  expect(el.resolvedLocale).toBe('fr');
  WarUIConfig.set({ locale: 'de' });
  expect(el.resolvedLocale).toBe('de');
  el.i18n = { locale: 'es' };
  expect(el.resolvedLocale).toBe('es');
  el.setAttribute('locale', 'ja');
  expect(el.resolvedLocale).toBe('ja');
});

it('STAC-A07-F03: ships 20 languages and each resolves to its own text', () => {
  expect(Object.keys(STACK_DICTIONARIES)).toHaveLength(20);
  for (const code of [
    'en',
    'es',
    'fr',
    'de',
    'pt',
    'it',
    'nl',
    'pl',
    'ru',
    'uk',
    'ar',
    'he',
    'ja',
    'ko',
    'zh-CN',
    'zh-TW',
    'hi',
    'tr',
    'vi',
    'id',
  ]) {
    const strings = resolveStackStrings(code);
    expect(strings.empty.length).toBeGreaterThan(0);
    expect(strings.countOther).toContain('{count}');
  }
  expect(resolveStackStrings('es').empty).toBe('Sin elementos');
  expect(resolveStackStrings('zh-TW').empty).toBe('沒有項目');
  expect(resolveStackStrings('zh-CN').empty).toBe('没有项目');
});

it('STAC-A07-F03: partial i18n overrides keep the other strings and registerLocale adds languages', async () => {
  const el = await mount(
    { locale: 'es', i18n: { empty: 'Nada aquí' } },
    {},
    [],
  );
  expect(el.getStrings().empty).toBe('Nada aquí');
  expect(el.getStrings().countOther).toBe('{count} elementos');
  const sv = await mount({ locale: 'sv', announceCountChanges: true }, {});
  expect(sv.getCountText()).toBe('3 items');
  WarStack.registerLocale('sv', {
    empty: 'Inga objekt',
    countOther: '{count} objekt',
  });
  await sv.updateComplete;
  expect(sv.getCountText()).toBe('3 objekt');
  expect(status(sv)).toBe('3 objekt');
  registerStackLocale('sv', { countOne: '{count} objekt (ett)' });
  expect(sv.getStrings().countOther).toBe('{count} objekt');
});

it('STAC-A07-F03: regional subtags use the base dictionary and unknown codes fall back to en', async () => {
  for (const [tag, empty] of [
    ['es-MX', 'Sin elementos'],
    ['pt-BR', 'Nenhum item'],
    ['ar-SA', 'لا توجد عناصر'],
  ]) {
    const el = await mount({ locale: tag }, {}, []);
    expect(el.getStrings().empty).toBe(empty);
  }
  const unknown = await mount({ locale: 'xx' }, {}, []);
  expect(unknown.getStrings().empty).toBe('No items');
  const malformed = await mount({ locale: 'not a locale!!' }, {}, []);
  expect(malformed.resolvedLocale).toBe('en');
});

it('STAC-A07-F03: the live status is localized and follows the locale', async () => {
  const el = await mount({ announceCountChanges: true, locale: 'en' });
  expect(status(el)).toBe('3 items');
  el.locale = 'de';
  await el.updateComplete;
  expect(status(el)).toBe('3 Elemente');
  el.locale = 'ar';
  await el.updateComplete;
  expect(status(el)).toBe(el.getCountText());
  expect(
    el.shadowRoot!.querySelector('[role=status]')?.getAttribute('aria-live'),
  ).toBe('polite');
  el.append(document.createElement('button'));
  el.lastElementChild!.textContent = 'x';
  el.locale = 'en';
  el.shadowRoot!.querySelector('slot')!.dispatchEvent(new Event('slotchange'));
  await el.updateComplete;
  expect(status(el)).toBe('4 items');
});

// F04 ---------------------------------------------------------------
it('STAC-A07-F04: reacts to lang and dir changes on html and keeps child state and focus', async () => {
  const input = document.createElement('input');
  input.value = 'draft';
  const el = await mount({ axis: 'row', announceCountChanges: true }, {}, [
    input,
  ]);
  input.focus();
  expect(document.activeElement).toBe(input);
  expect(el.resolvedDirection).toBe('ltr');
  document.documentElement.setAttribute('dir', 'rtl');
  document.documentElement.setAttribute('lang', 'ar');
  await tick();
  await el.updateComplete;
  expect(el.resolvedLocale).toBe('ar');
  expect(status(el)).toBe(el.getCountText());
  expect(el.firstElementChild).toBe(input);
  expect(input.value).toBe('draft');
  expect(document.activeElement).toBe(input);
  document.documentElement.setAttribute('lang', 'es-ES');
  await tick();
  await el.updateComplete;
  expect(el.getStrings().empty).toBe('Sin elementos');
});

it('STAC-A07-F04: reacts to ancestor changes and survives rapid dir toggling', async () => {
  const wrapper = document.createElement('div');
  document.body.append(wrapper);
  const el = await mount({ axis: 'row' }, {}, ['A'], wrapper);
  const button = el.firstElementChild as HTMLElement;
  button.focus();
  for (let i = 0; i < 20; i++) {
    wrapper.setAttribute('dir', i % 2 ? 'ltr' : 'rtl');
    await Promise.resolve();
  }
  await tick();
  expect(wrapper.getAttribute('dir')).toBe('ltr');
  expect(el.resolvedDirection).toBe('ltr');
  expect(document.activeElement).toBe(button);
});

it('STAC-A07-F04: the lang/dir watcher is released on disconnect', async () => {
  const before = localeWatcherCount();
  const el = await mount();
  expect(localeWatcherCount()).toBe(before + 1);
  el.remove();
  expect(localeWatcherCount()).toBe(before);
  const spy = vi.spyOn(el, 'requestUpdate');
  document.documentElement.setAttribute('dir', 'rtl');
  await tick();
  expect(spy).not.toHaveBeenCalled();
});

// F05 ---------------------------------------------------------------
it('STAC-A07-F05: supports column, row, column-reverse and row-reverse in ltr and rtl with one gap', async () => {
  for (const dir of ['ltr', 'rtl']) {
    const el = await mount({ gap: 'lg' }, { dir });
    for (const axis of ['column', 'row', 'column-reverse', 'row-reverse']) {
      el.axis = axis;
      await el.updateComplete;
      expect(el.getAxis()).toBe(axis);
      expect(style(el, 'flex-direction')).toBe(axis);
      expect(style(el, 'row-gap')).toBe(style(el, 'column-gap'));
      expect(style(el, 'row-gap')).toContain('--war-space-lg');
      // The DOM order does not change, so focus never gets trapped.
      expect([...el.children].map((c) => c.textContent)).toEqual([
        'One',
        'Two',
        'Three',
      ]);
    }
  }
});

it('STAC-A07-F05: row-reverse combines with wrap and shrinks long items to the container', async () => {
  const el = await mount({ axis: 'row-reverse', wrap: true }, { dir: 'rtl' });
  expect(style(el, 'flex-wrap')).toBe('wrap');
  expect(base(el).classList.contains('wrap')).toBe(true);
  expect(sheet()).toMatch(
    /\.wrap ::slotted\(\*\)\s*\{[^}]*max-inline-size: 100%/,
  );
});

// F06 ---------------------------------------------------------------
it('STAC-A07-F06: counts use Intl.NumberFormat for the locale and update on change', async () => {
  const el = await mount({ locale: 'en-US' });
  for (const locale of ['en-US', 'de-DE', 'fr-FR', 'ar-SA']) {
    el.locale = locale;
    await el.updateComplete;
    expect(el.getFormattedCount(1200)).toBe(
      new Intl.NumberFormat(locale).format(1200),
    );
  }
  el.locale = 'de-DE';
  expect(el.getFormattedCount(1200)).toBe('1.200');
  expect(el.getCountText(1200)).toBe('1.200 Elemente');
});

it('STAC-A07-F06: zero, one, large and invalid counts never throw and a malformed locale falls back', async () => {
  const el = await mount({ locale: 'en' });
  expect(el.getCountText(0)).toBe('No items');
  expect(el.getCountText(1)).toBe('1 item');
  expect(el.getCountText(1_000_000_000_000)).toBe('1,000,000,000,000 items');
  expect(el.getFormattedCount(Number.NaN)).toBe('0');
  el.locale = 'x';
  expect(() => el.getCountText(5)).not.toThrow();
  el.locale = '!!bad!!';
  expect(el.getCountText(1200)).toBe('1,200 items');
});

// F07 ---------------------------------------------------------------
it('STAC-A07-F07: items keep a line-height of at least 1.4 and dividers sit in the gap', async () => {
  const match =
    /line-height:\s*var\(--war-stack-line-height,\s*([\d.]+)\)/.exec(sheet());
  expect(Number(match?.[1])).toBeGreaterThanOrEqual(1.4);
  const el = await mount({ divider: true, gap: 'xs' }, {}, [
    '日本語のとても長い項目',
    'हिन्दी',
  ]);
  expect(base(el).classList.contains('divider')).toBe(true);
});

it('STAC-A07-F07: spacing and colours come from tokens, so light and dark themes both work', () => {
  const colour = new RegExp(
    ['#[0-9a-f]{3,8}\\b', 'rgba?\\(', 'hsla?\\('].join('|'),
    'i',
  );
  expect(sheet().replace(/--war-color-[\w-]+:[^;]+;/g, '')).not.toMatch(colour);
  expect(sheet()).toContain('--war-color-surface');
  expect(sheet()).toContain('--war-color-border');
});

// F08 ---------------------------------------------------------------
it('STAC-A07-F08: the default font stack covers many scripts with system fonts only and can be overridden', () => {
  const css = sheet();
  expect(css).toContain('--war-stac-font-family');
  for (const family of [
    'Noto Sans Arabic',
    'Noto Sans Hebrew',
    'Noto Sans Devanagari',
    'Hiragino Sans',
    'Malgun Gothic',
    'Segoe UI',
  ])
    expect(css).toContain(family);
  expect(css).not.toMatch(/@font-face|url\(/);
  expect(css).toMatch(/--war-stac-font-family,\s*var\(--war-font-family/);
});

// F09 ---------------------------------------------------------------
function press(target: Element, key: string) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
}

it('STAC-A07-F09: Tab order is the DOM order in rtl and arrows are untouched without roving-focus', async () => {
  const el = await mount({ axis: 'row' }, { dir: 'rtl' });
  const first = el.children[0] as HTMLElement;
  first.focus();
  const event = press(first, 'ArrowLeft');
  expect(event.defaultPrevented).toBe(false);
  expect(document.activeElement).toBe(first);
  expect([...el.children].every((c) => !c.hasAttribute('tabindex'))).toBe(true);
});

it('STAC-A07-F09: roving arrows follow the visual direction in ltr, rtl and reverse axes', async () => {
  const run = async (dir: string, axis: string, forward: string) => {
    const el = await mount({ axis, rovingFocus: true }, { dir });
    const [a, b] = [
      el.children[0] as HTMLElement,
      el.children[1] as HTMLElement,
    ];
    a.focus();
    const event = press(a, forward);
    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(b);
    el.remove();
  };
  await run('ltr', 'row', 'ArrowRight');
  await run('rtl', 'row', 'ArrowLeft');
  await run('ltr', 'row-reverse', 'ArrowLeft');
  await run('rtl', 'row-reverse', 'ArrowRight');
  await run('ltr', 'column', 'ArrowDown');
  await run('ltr', 'column-reverse', 'ArrowUp');
});

it('STAC-A07-F09: roving skips disabled items, wraps, supports Home and End, and leaves text fields alone', async () => {
  const buttons = ['A', 'B', 'C'].map((label) => {
    const button = document.createElement('button');
    button.textContent = label;
    return button;
  });
  buttons[1]!.disabled = true;
  const input = document.createElement('input');
  const el = await mount({ axis: 'row', rovingFocus: true }, { dir: 'rtl' }, [
    ...buttons,
    input,
  ]);
  buttons[0]!.focus();
  press(buttons[0]!, 'ArrowLeft');
  expect(document.activeElement).toBe(buttons[2]);
  press(buttons[2]!, 'End');
  expect(document.activeElement).toBe(input);
  const event = press(input, 'ArrowLeft');
  expect(event.defaultPrevented).toBe(false);
  expect(document.activeElement).toBe(input);
  press(buttons[2]!, 'Home');
  expect(document.activeElement).toBe(buttons[0]);
  press(buttons[0]!, 'ArrowRight');
  expect(document.activeElement).toBe(input);
  expect(el.isConnected).toBe(true);
});

it('STAC-A07-F09: slotted items get a clear focus-visible outline from tokens', () => {
  expect(sheet()).toMatch(
    /::slotted\(:focus-visible\)\s*\{[^}]*outline:[^}]*--war-focus-ring-color/,
  );
});

// F10 ---------------------------------------------------------------
it('STAC-A07-F10: inline padding is a logical property that mirrors with dir', async () => {
  for (const dir of ['ltr', 'rtl']) {
    const el = await mount({ paddingInline: 'lg', surface: true }, { dir });
    const box = el.shadowRoot!.querySelector<HTMLElement>('[part=container]')!;
    expect(box.style.getPropertyValue('--stac-pad-inline')).toContain(
      '--war-space-lg',
    );
    expect(box.classList.contains('surface')).toBe(true);
    el.paddingInline = '12px';
    await el.updateComplete;
    expect(box.style.getPropertyValue('--stac-pad-inline')).toBe('12px');
  }
  expect(sheet()).not.toMatch(/(?:margin|padding)-(?:left|right)/);
});

it('STAC-A07-F10: invalid padding is ignored and a nested stack keeps its own direction', async () => {
  const outer = await mount({ paddingInline: 'md' }, { dir: 'ltr' }, []);
  const inner = await mount(
    { paddingInline: 'bogus value' },
    { dir: 'rtl' },
    ['x'],
    outer,
  );
  expect(
    inner
      .shadowRoot!.querySelector<HTMLElement>('[part=container]')!
      .style.getPropertyValue('--stac-pad-inline'),
  ).toContain('--war-stac-padding');
  expect(inner.resolvedDirection).toBe('rtl');
  expect(outer.resolvedDirection).toBe('ltr');
});

// F11 ---------------------------------------------------------------
it('STAC-A07-F11: group, list and region roles get the localized aria-label', async () => {
  for (const role of ['group', 'list', 'region']) {
    const el = await mount({
      ariaRole: role,
      ariaLabel: 'Canales de notificación',
    });
    expect(base(el).getAttribute('role')).toBe(role);
    expect(base(el).getAttribute('aria-label')).toBe('Canales de notificación');
  }
  const none = await mount({ ariaLabel: 'x' });
  expect(base(none).hasAttribute('role')).toBe(false);
});

it('STAC-A07-F11: aria-labelledby names the role and the name updates with ariaLabel, locale and i18n', async () => {
  const heading = document.createElement('h2');
  heading.id = 'stack-title';
  heading.textContent = 'القنوات';
  document.body.append(heading);
  const el = await mount({ ariaRole: 'group', ariaLabelledby: 'stack-title' });
  expect(base(el).getAttribute('aria-label')).toBe('القنوات');
  el.ariaLabel = 'Channels';
  await el.updateComplete;
  expect(base(el).getAttribute('aria-label')).toBe('Channels');
  el.ariaLabel = null;
  el.ariaLabelledby = null;
  el.i18n = { groupLabel: 'Canales' };
  el.locale = 'es';
  await el.updateComplete;
  expect(base(el).getAttribute('aria-label')).toBe('Canales');
  expect(base(el).getAttribute('lang')).toBe('es');
});

it('STAC-A07-F11: a missing label never renders an empty name and a nameless region has no role', async () => {
  WarUITestMode.silentWarnings = true;
  const group = await mount({ ariaRole: 'group', ariaLabel: '  ' });
  expect(base(group).getAttribute('role')).toBe('group');
  expect(base(group).hasAttribute('aria-label')).toBe(false);
  const region = await mount({ ariaRole: 'region' });
  expect(base(region).hasAttribute('role')).toBe(false);
  const bogus = await mount({ ariaRole: 'button', ariaLabel: 'x' });
  expect(base(bogus).hasAttribute('role')).toBe(false);
});

it('STAC-A07-F11: child accessibility attributes survive; list items get a role only when they have none', async () => {
  const own = document.createElement('div');
  own.setAttribute('role', 'switch');
  own.setAttribute('aria-checked', 'true');
  own.setAttribute('aria-label', 'Email');
  const plain = document.createElement('div');
  plain.textContent = 'SMS';
  const el = await mount({ ariaRole: 'list', ariaLabel: 'Canales' }, {}, [
    own,
    plain,
  ]);
  expect(own.getAttribute('role')).toBe('switch');
  expect(own.getAttribute('aria-label')).toBe('Email');
  expect(own.getAttribute('aria-checked')).toBe('true');
  expect(plain.getAttribute('role')).toBe('listitem');
  el.locale = 'ar';
  await el.updateComplete;
  expect(own.getAttribute('aria-label')).toBe('Email');
  el.ariaRole = 'group';
  await el.updateComplete;
  expect(plain.hasAttribute('role')).toBe(false);
  expect(own.getAttribute('role')).toBe('switch');
});

// F12 ---------------------------------------------------------------
it('STAC-A07-F12: gap, responsive gap, wrap and axis do not depend on the locale', async () => {
  const el = await mount({
    gap: 'md',
    wrap: true,
    responsiveGap: 'base:sm md:xl',
    viewportWidth: 800,
  });
  const snapshot = () => ({
    gaps: el.getGaps(),
    axis: el.getAxis(),
    layout: ['flex-wrap', 'row-gap', 'column-gap', 'flex-direction'].map(
      (name) => style(el, name),
    ),
  });
  const reference = snapshot();
  for (const locale of ['en', 'de', 'ja', 'ar', 'hi']) {
    el.locale = locale;
    await el.updateComplete;
    expect(snapshot()).toEqual(reference);
  }
  expect(reference.gaps.row).toBe('xl');
});

it('STAC-A07-F12: long localized labels wrap inside the container instead of overflowing', async () => {
  const el = await mount({ wrap: true, axis: 'row' }, { dir: 'ltr' }, [
    'Donaudampfschifffahrtsgesellschaftskapitän',
    '日本語',
  ]);
  expect(style(el, 'flex-wrap')).toBe('wrap');
  expect(sheet()).toContain('overflow-wrap: anywhere');
  expect(sheet()).toContain('max-inline-size: 100%');
});
