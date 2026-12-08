import { afterEach, describe, expect, it } from 'vitest';
import {
  $,
  announced,
  create,
  labels,
  settle,
  type,
} from './select-test-kit.js';
import { selectMultiStyles } from './select-multi-styles.js';
import { selectStyles } from './select-styles.js';
import { format } from './select-messages.js';
import type { WarSelect } from './war-select.js';

const width = window.innerWidth;
afterEach(() => {
  document.body.replaceChildren();
  Object.assign(window, { innerWidth: width });
});
const css = selectStyles.cssText + selectMultiStyles.cssText;
async function open(props: Record<string, unknown> = {}) {
  const el = await create(props);
  el.show();
  await settle(el);
  return el;
}
const mode = (el: WarSelect) => $(el, 'panel').dataset.mode;

describe('WarSelect theming', () => {
  it('SELE-A17-F01 F02 F03 colours only through tokens', () => {
    expect(css).toContain('var(--war-color-surface)');
    expect(css).toContain('--war-select-tag-background');
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(/i);
  });
  it('SELE-A17-F04 follows the theme tokens, not fixed colours', () => {
    expect(css).toContain('var(--war-color-on-surface)');
  });
  it('SELE-A17-F07 F08 reflects density and size', async () => {
    const el = await create({ density: 'compact', size: 'lg' });
    expect(el.getAttribute('density')).toBe('compact');
    expect(el.getAttribute('size')).toBe('lg');
  });
  it('SELE-A17-F09 F10 exposes parts and state attributes', async () => {
    const el = await open({ value: 'apple' });
    expect($(el, 'trigger').hasAttribute('data-open')).toBe(true);
    expect($(el, 'option').hasAttribute('data-selected')).toBe(true);
    expect(
      el.shadowRoot!.querySelector('[data-disabled]')!.textContent,
    ).toContain('Banana');
  });
});

describe('WarSelect internationalisation', () => {
  it('SELE-A18-F01 F21 translates texts and announcements', async () => {
    const el = await create({
      multiple: true,
      messages: { summary: '{count} elegidos' },
    });
    el.setValue(['apple']);
    await settle(el);
    expect(announced(el)).toBe('1 elegidos');
  });
  it('SELE-A18-F03 accepts message functions', () => {
    const text = format(
      'selected',
      { selected: ({ label }) => `Elegiste ${label}` },
      'es',
      'Kiwi',
    );
    expect(text).toBe('Elegiste Kiwi');
  });
  it('SELE-A18-F04 F05 pluralises and formats counts', () => {
    const messages = {
      summary: { one: '{count} item', other: '{count} items' },
    };
    expect(format('summary', messages, 'en', 1)).toBe('1 item');
    expect(format('summary', messages, 'en', 1500)).toBe('1,500 items');
    expect(format('summary', messages, 'de', 1500)).toBe('1.500 items');
  });
  it('SELE-A18-F06 sorts with the locale', async () => {
    const options = ['Zebra', 'Öl', 'Orm'];
    const el = await open({ options, sort: 'asc', locale: 'sv' });
    expect(labels(el)).toEqual(['Orm', 'Zebra', 'Öl']);
    el.locale = 'de';
    await settle(el);
    expect(labels(el)).toEqual(['Öl', 'Orm', 'Zebra']);
  });
  it('SELE-A18-F07 passes collation options', async () => {
    const el = await open({
      options: ['v10', 'v2'],
      sort: 'asc',
      collation: { numeric: true },
    });
    expect(labels(el)).toEqual(['v2', 'v10']);
  });
  it('SELE-A18-F11 mirrors with logical properties', () => {
    expect(css).toContain('inset-inline-start');
    expect(css).not.toMatch(/\b(margin|padding)-(left|right)\b|\bleft:/);
  });
  it('SELE-A18-F22 sorts groups too', async () => {
    const el = await open({
      options: [
        { label: 'b', options: ['y'] },
        { label: 'a', options: ['x'] },
      ],
      sort: 'asc',
    });
    expect(
      [...el.shadowRoot!.querySelectorAll('[part=group-label]')].map((n) =>
        n.textContent.trim(),
      ),
    ).toEqual(['a', 'b']);
  });
});

describe('WarSelect mobile', () => {
  const phone = () => Object.assign(window, { innerWidth: 375 });
  it('SELE-A19-F01 enlarges targets for coarse pointers', () => {
    expect(css).toContain('(pointer: coarse)');
    expect(css).toContain('2.75rem');
  });
  it('SELE-A19-F04 F05 opens as a sheet or full screen', async () => {
    phone();
    expect(mode(await open({ mobileMode: 'sheet' }))).toBe('sheet');
    expect(mode(await open({ mobileMode: 'fullscreen' }))).toBe('fullscreen');
  });
  it('SELE-A19-F06 switches at the breakpoint', async () => {
    Object.assign(window, { innerWidth: 700 });
    expect(mode(await open({ mobileMode: 'sheet' }))).toBe('dropdown');
    expect(
      mode(await open({ mobileMode: 'sheet', mobileBreakpoint: 800 })),
    ).toBe('sheet');
  });
  it('SELE-A19-F09 F16 contains scrolling and respects safe areas', () => {
    expect(css).toContain('overscroll-behavior: contain');
    expect(css).toContain('env(safe-area-inset-bottom)');
  });
  it('SELE-A19-F12 tunes the search keyboard', async () => {
    const el = await open({ searchable: true });
    await type(el, '');
    const input = $(el, 'search');
    expect(input.getAttribute('inputmode')).toBe('search');
    expect(input.getAttribute('enterkeyhint')).toBe('done');
  });
  it('SELE-A19-F18 commits on Done and drops on Cancel', async () => {
    const el = await open({ multiple: true, confirmSelection: true });
    const buttons = () => [
      ...$(el, 'footer').querySelectorAll<HTMLElement>('button'),
    ];
    $(el, 'option').click();
    await settle(el);
    expect(el.value).toEqual([]);
    buttons()[0]!.click();
    el.show();
    await settle(el);
    $(el, 'option').click();
    await settle(el);
    buttons()[1]!.click();
    expect(el.value).toEqual(['apple']);
  });
});
