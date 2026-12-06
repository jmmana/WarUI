import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CSSResult } from 'lit';
import { themes } from '@warlockcode/warui-themes';
import { setDevMode, WarUITestMode } from '../../base/dev-warn.js';
import { WarStack } from './war-stack.js';

async function mount(
  props: Partial<WarStack> = {},
  attrs: Record<string, string> = {},
  children: (HTMLElement | string)[] = ['First', 'Second', 'Third'],
): Promise<WarStack> {
  const el = new WarStack();
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  Object.assign(el, props);
  for (const child of children) {
    if (typeof child === 'string') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = child;
      el.append(btn);
    } else {
      el.append(child);
    }
  }
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const base = (el: WarStack): HTMLElement =>
  el.shadowRoot!.querySelector<HTMLElement>('[part=base]')!;
const status = (el: WarStack): HTMLElement | null =>
  el.shadowRoot!.querySelector<HTMLElement>('[part=status]');
const rules = (el: WarStack): HTMLElement[] => [
  ...el.shadowRoot!.querySelectorAll<HTMLElement>('[part=divider]'),
];
const sheet = (): string =>
  [WarStack.styles]
    .flat(Infinity as 1)
    .map((style) => String((style as CSSResult).cssText ?? ''))
    .join('\n');

const press = (target: Element, key: string): KeyboardEvent => {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);
  return event;
};

const settle = async (el: WarStack) => {
  await Promise.resolve();
  await new Promise((r) => setTimeout(r, 0));
  await el.updateComplete;
};

function stubReducedMotion(initial: boolean) {
  const listeners = new Set<(event: { matches: boolean }) => void>();
  const query = {
    matches: initial,
    addEventListener: (_: string, fn: (event: { matches: boolean }) => void) =>
      listeners.add(fn),
    removeEventListener: (
      _: string,
      fn: (event: { matches: boolean }) => void,
    ) => listeners.delete(fn),
  };
  Object.defineProperty(window, 'matchMedia', {
    value: (media: string) =>
      media.includes('prefers-reduced-motion')
        ? query
        : {
            matches: false,
            addEventListener: () => {},
            removeEventListener: () => {},
          },
    configurable: true,
    writable: true,
  });
  return (next: boolean) => {
    query.matches = next;
    for (const fn of listeners) fn({ matches: next });
  };
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace(/^#/, '');
  const parts = [0, 2, 4].map((offset) => {
    const channel = parseInt(clean.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * parts[0]! + 0.7152 * parts[1]! + 0.0722 * parts[2]!;
}

function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

afterEach(() => {
  document.body.replaceChildren();
  setDevMode(false);
  WarUITestMode.silentWarnings = false;
  WarUITestMode.instantTransitions = false;
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(window, 'matchMedia');
});

describe('STAC-A05 accessibility', () => {
  // F01 -------------------------------------------------------------
  it('STAC-A05-F01: omits ARIA roles by default and when ariaRole="none"', async () => {
    const plain = await mount();
    expect(plain.hasAttribute('role')).toBe(false);
    expect(base(plain).hasAttribute('role')).toBe(false);
    expect(base(plain).hasAttribute('aria-label')).toBe(false);
    expect(
      [...plain.children].every((child) => !child.hasAttribute('role')),
    ).toBe(true);

    const none = await mount({ ariaRole: 'none', ariaLabel: 'Ignored' });
    expect(base(none).hasAttribute('role')).toBe(false);
    expect(base(none).hasAttribute('aria-label')).toBe(false);
  });

  it('STAC-A05-F01: applies group, list, and region roles with labels and preserves child roles', async () => {
    const group = await mount({
      ariaRole: 'group',
      ariaLabel: 'Notification channels',
    });
    expect(base(group).getAttribute('role')).toBe('group');
    expect(base(group).getAttribute('aria-label')).toBe(
      'Notification channels',
    );

    const custom = document.createElement('div');
    custom.setAttribute('role', 'switch');
    const plainItem = document.createElement('div');
    plainItem.textContent = 'Email';
    const list = await mount(
      { ariaRole: 'list', ariaLabel: 'Options' },
      {},
      [custom, plainItem],
    );
    expect(base(list).getAttribute('role')).toBe('list');
    expect(custom.getAttribute('role')).toBe('switch');
    expect(plainItem.getAttribute('role')).toBe('listitem');

    const heading = document.createElement('h2');
    heading.id = 'region-heading';
    heading.textContent = 'Summary';
    document.body.append(heading);
    const region = await mount({
      ariaRole: 'region',
      ariaLabelledby: 'region-heading',
    });
    expect(base(region).getAttribute('role')).toBe('region');
    expect(base(region).getAttribute('aria-label')).toBe('Summary');
  });

  // F02 -------------------------------------------------------------
  it('STAC-A05-F02: keeps logical DOM order and provides focusFirst() / focusLast()', async () => {
    const el = await mount({ axis: 'row-reverse', wrap: true });
    const buttons = [...el.querySelectorAll('button')];
    expect(el.hasAttribute('tabindex')).toBe(false);
    expect(el.focusFirst()).toBe(buttons[0]);
    expect(document.activeElement).toBe(buttons[0]);
    expect(el.focusLast()).toBe(buttons[2]);
    expect(document.activeElement).toBe(buttons[2]);
  });

  it('STAC-A05-F02: focusFirst() / focusLast() skip disabled, hidden, and non-focusable items', async () => {
    const first = document.createElement('button');
    first.disabled = true;
    first.textContent = 'Disabled';
    const midA = document.createElement('button');
    midA.textContent = 'Mid A';
    const nonFocusable = document.createElement('span');
    nonFocusable.textContent = 'Text';
    const midB = document.createElement('button');
    midB.textContent = 'Mid B';
    const last = document.createElement('button');
    last.hidden = true;
    last.textContent = 'Hidden';
    const el = await mount({}, {}, [first, midA, nonFocusable, midB, last]);

    expect(el.focusFirst()).toBe(midA);
    expect(document.activeElement).toBe(midA);
    expect(el.focusLast()).toBe(midB);
    expect(document.activeElement).toBe(midB);

    const empty = await mount({}, {}, [nonFocusable.cloneNode(true) as HTMLElement]);
    expect(empty.focusFirst()).toBeNull();
    expect(empty.focusLast()).toBeNull();
  });

  // F03 -------------------------------------------------------------
  it('STAC-A05-F03: rovingFocus manages single-tab-stop roving tabindex, arrows, Home/End, and restores on disable', async () => {
    const buttons = ['One', 'Two', 'Three', 'Four'].map((label) => {
      const btn = document.createElement('button');
      btn.textContent = label;
      return btn;
    });
    buttons[1]!.disabled = true;
    const el = await mount({ axis: 'row', rovingFocus: true }, {}, buttons);

    expect(buttons[0]!.getAttribute('tabindex')).toBe('0');
    expect(buttons[2]!.getAttribute('tabindex')).toBe('-1');
    expect(buttons[3]!.getAttribute('tabindex')).toBe('-1');

    buttons[0]!.focus();
    press(buttons[0]!, 'ArrowRight');
    expect(document.activeElement).toBe(buttons[2]);
    expect(buttons[2]!.getAttribute('tabindex')).toBe('0');
    expect(buttons[0]!.getAttribute('tabindex')).toBe('-1');

    press(buttons[2]!, 'End');
    expect(document.activeElement).toBe(buttons[3]);
    press(buttons[3]!, 'ArrowRight');
    expect(document.activeElement).toBe(buttons[0]);
    press(buttons[0]!, 'Home');
    expect(document.activeElement).toBe(buttons[0]);

    el.rovingFocus = false;
    await el.updateComplete;
    expect(buttons.every((b) => !b.hasAttribute('tabindex'))).toBe(true);
  });

  it('STAC-A05-F03: rovingFocus respects dir="rtl" and leaves normal Tab untouched when false', async () => {
    const plain = await mount({ axis: 'row', rovingFocus: false });
    const first = plain.children[0] as HTMLElement;
    first.focus();
    const untouched = press(first, 'ArrowRight');
    expect(untouched.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(first);

    const rtl = await mount(
      { axis: 'row', rovingFocus: true },
      { dir: 'rtl' },
    );
    const items = [...rtl.querySelectorAll('button')];
    items[0]!.focus();
    press(items[0]!, 'ArrowLeft');
    expect(document.activeElement).toBe(items[1]);
    press(items[1]!, 'ArrowRight');
    expect(document.activeElement).toBe(items[0]);
  });

  // F04 -------------------------------------------------------------
  it('STAC-A05-F04: defines :focus-visible rings with --war-stac-focus-ring-color for container, base, and slotted items', () => {
    const css = sheet();
    expect(css).toContain(':focus-visible');
    expect(css).toContain('--war-stac-focus-ring-color');
    expect(css).toMatch(/::slotted\(:focus-visible\)\s*\{[^}]*outline:/);
    expect(css).toMatch(/\.base:focus-visible\s*\{[^}]*outline-offset:\s*-2px/);
  });

  // F05 -------------------------------------------------------------
  it('STAC-A05-F05: meets WCAG 2.2 AA contrast on surface text and borders across light and dark themes', async () => {
    const css = sheet();
    expect(css).toContain('--war-stac-divider-color');
    expect(css).toContain('--war-stac-surface-bg');

    for (const theme of ['light', 'dark'] as const) {
      const palette = themes[theme];
      expect(
        contrastRatio(palette['on-surface'], palette.surface),
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(palette.border, palette.surface),
      ).toBeGreaterThanOrEqual(3);
    }

    const el = await mount({ surface: true, divider: true, theme: 'light' });
    expect(el.getAttribute('data-war-theme')).toBe('light');
    el.theme = 'dark';
    await el.updateComplete;
    expect(el.getAttribute('data-war-theme')).toBe('dark');
  });

  // F06 -------------------------------------------------------------
  it('STAC-A05-F06: adapts borders, surfaces, dividers, and focus rings under forced-colors: active', () => {
    const css = sheet();
    const block = css.slice(css.indexOf('@media (forced-colors: active)'));
    expect(block).toContain('Canvas');
    expect(block).toContain('CanvasText');
    expect(block).toContain('ButtonBorder');
    expect(block).toContain('Highlight');
    expect(block).toContain('GrayText');
    expect(block).toContain('background-image: none');
  });

  // F07 -------------------------------------------------------------
  it('STAC-A05-F07: detects prefers-reduced-motion dynamically and collapses transitions to 0ms', async () => {
    const setMatches = stubReducedMotion(false);
    const el = await mount();
    expect(el.respectReducedMotion).toBe(true);
    expect(el.animated).toBe(true);
    expect(el.motionReduced).toBe(false);
    expect(el.hasAttribute('data-motion')).toBe(false);

    setMatches(true);
    await el.updateComplete;
    expect(el.motionReduced).toBe(true);
    expect(el.getAttribute('data-motion')).toBe('reduce');

    el.respectReducedMotion = false;
    await el.updateComplete;
    expect(el.motionReduced).toBe(false);

    el.animated = false;
    await el.updateComplete;
    expect(el.motionReduced).toBe(true);
    expect(el.getAttribute('data-motion')).toBe('reduce');

    expect(sheet()).toContain('@media (prefers-reduced-motion: reduce)');
    expect(sheet()).toContain('transition-duration: 0ms');
  });

  it('STAC-A05-F07: works safely when matchMedia is absent (SSR / non-browser)', async () => {
    vi.stubGlobal('matchMedia', undefined);
    Reflect.deleteProperty(window, 'matchMedia');
    const el = await mount();
    expect(el.motionReduced).toBe(false);
    WarUITestMode.instantTransitions = true;
    el.requestUpdate();
    await el.updateComplete;
    expect(el.motionReduced).toBe(true);
  });

  // F08 -------------------------------------------------------------
  it('STAC-A05-F08: defines @media (pointer: coarse) touch-safe spacing and 44px hit targets', () => {
    const css = sheet();
    const coarse = css.slice(css.indexOf('@media (pointer: coarse)'));
    expect(coarse).toContain('@media (pointer: coarse)');
    expect(coarse).toContain('44px');
    expect(coarse).toContain('--war-space-sm');
    expect(coarse).toContain('min-block-size: 44px');
    expect(coarse).toContain('min-inline-size: 44px');
  });

  // F09 -------------------------------------------------------------
  it('STAC-A05-F09: stays silent by default and batches polite count announcements when enabled', async () => {
    const quiet = await mount();
    expect(status(quiet)).toBeNull();

    const changes: number[] = [];
    const el = await mount({ announceCountChanges: true, locale: 'en' });
    el.addEventListener('war-items-change', (e) => {
      changes.push((e as CustomEvent<{ count: number }>).detail.count);
    });
    expect(changes).toEqual([]);
    const region = status(el)!;
    expect(region.getAttribute('aria-live')).toBe('polite');
    expect(region.getAttribute('aria-atomic')).toBe('true');
    expect(region.textContent?.trim()).toBe('3 items');

    const announcements: string[] = [];
    const liveObserver = new MutationObserver(() => {
      announcements.push(region.textContent?.trim() ?? '');
    });
    liveObserver.observe(region, {
      childList: true,
      characterData: true,
      subtree: true,
    });

    for (let i = 0; i < 4; i++) {
      const btn = document.createElement('button');
      btn.textContent = `Extra ${i}`;
      el.append(btn);
    }
    await settle(el);
    liveObserver.disconnect();
    expect(announcements).toEqual(['7 items']);
    expect(status(el)?.textContent?.trim()).toBe('7 items');
    expect(changes.at(-1)).toBe(7);
  });

  // F10 -------------------------------------------------------------
  it('STAC-A05-F10: scrollable stack sets tabindex="0", auto overflow, and scrolls focused items into view', async () => {
    const el = await mount({
      scrollable: true,
      maxHeight: '120px',
    });
    expect(base(el).getAttribute('tabindex')).toBe('0');
    expect(base(el).style.getPropertyValue('overflow')).toBe('auto');
    expect(base(el).hasAttribute('data-scrollable')).toBe(true);

    const last = el.children[2] as HTMLElement;
    const scrollSpy = vi.fn();
    last.scrollIntoView = scrollSpy;
    last.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(scrollSpy).toHaveBeenCalledTimes(1);
    expect(scrollSpy).toHaveBeenCalledWith(
      expect.objectContaining({ block: 'nearest', inline: 'nearest' }),
    );
  });

  // F11 -------------------------------------------------------------
  it('STAC-A05-F11: marks dividers aria-hidden="true" with zero focus stops and no trailing divider', async () => {
    const el = await mount({ divider: true, axis: 'column' });
    expect(rules(el)).toHaveLength(2);
    for (const rule of rules(el)) {
      expect(rule.getAttribute('aria-hidden')).toBe('true');
      expect(rule.hasAttribute('tabindex')).toBe(false);
    }
    el.axis = 'row';
    await el.updateComplete;
    expect(rules(el).every((r) => r.classList.contains('v'))).toBe(true);

    const single = await mount({ divider: true }, {}, ['Only one']);
    expect(rules(single)).toHaveLength(0);
    const empty = await mount({ divider: true }, {}, []);
    expect(rules(empty)).toHaveLength(0);
  });

  // F12 -------------------------------------------------------------
  it('STAC-A05-F12: warns in dev mode for unlabelled region or empty rovingFocus, resets on fix, and strips in production', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const region = await mount({ ariaRole: 'region' });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0]![0])).toContain('[war-stack]');

    region.ariaLabel = 'Filters';
    await region.updateComplete;
    expect(warn).toHaveBeenCalledTimes(1);

    const emptyRoving = await mount({ rovingFocus: true }, {}, ['Static text'].map((txt) => {
      const span = document.createElement('span');
      span.textContent = txt;
      return span;
    }));
    expect(warn).toHaveBeenCalledTimes(2);
    expect(String(warn.mock.calls[1]![0])).toContain('roving-focus');
    const addedBtn = document.createElement('button');
    addedBtn.textContent = 'Focusable';
    emptyRoving.append(addedBtn);
    await settle(emptyRoving);
    expect(warn).toHaveBeenCalledTimes(2);

    WarUITestMode.silentWarnings = true;
    await mount({ ariaRole: 'region' });
    expect(warn).toHaveBeenCalledTimes(2);

    WarUITestMode.silentWarnings = false;
    vi.stubEnv('NODE_ENV', 'production');
    await mount({ ariaRole: 'region' });
    expect(warn).toHaveBeenCalledTimes(2);
  });
});
