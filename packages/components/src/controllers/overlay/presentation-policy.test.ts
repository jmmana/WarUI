import { afterEach, describe, expect, it } from 'vitest';
import {
  acquirePageScrollLock,
  scrollLockCount,
  SCROLLBAR_GAP_PROPERTY,
  type ScrollLockDocument,
} from './page-scroll-lock.js';
import {
  FOCUS_SCROLL_DEFAULTS,
  nearestFocusable,
  resolveFocusScrollPolicy,
  resolveRestoreTarget,
} from './presentation-policy.js';

function fakeStyle() {
  const vars = new Map<string, string>();
  return {
    overflow: '',
    paddingInlineEnd: '',
    getPropertyValue: (name: string) => vars.get(name) ?? '',
    setProperty: (name: string, value: string) => void vars.set(name, value),
    removeProperty: (name: string) => void vars.delete(name),
  };
}

function fakeDocument(innerWidth: number, clientWidth: number, bodyPadding = '0px') {
  const root = { clientWidth, style: fakeStyle() };
  const body = { style: fakeStyle() };
  const document = {
    documentElement: root,
    body,
    defaultView: {
      innerWidth,
      getComputedStyle: () => ({ paddingInlineEnd: bodyPadding }),
    },
  };
  return { root, body, document: document as unknown as ScrollLockDocument };
}

describe('per-mode defaults', () => {
  it('locks and traps in modal modes and neither inline', () => {
    for (const mode of ['modal', 'drawer', 'sheet'] as const) {
      expect(FOCUS_SCROLL_DEFAULTS[mode]).toMatchObject({
        trapFocus: true,
        lockScroll: true,
      });
    }
    expect(FOCUS_SCROLL_DEFAULTS.inline).toMatchObject({
      trapFocus: false,
      lockScroll: false,
    });
  });

  it('applies overrides but never traps focus in non-modal modes', () => {
    expect(resolveFocusScrollPolicy('modal', { trapFocus: false }).trapFocus).toBe(
      false,
    );
    expect(
      resolveFocusScrollPolicy('popover', { trapFocus: true }).trapFocus,
    ).toBe(false);
    expect(
      resolveFocusScrollPolicy('inline', { trapFocus: true }).trapFocus,
    ).toBe(false);
    expect(
      resolveFocusScrollPolicy('popover', { lockScroll: true }).lockScroll,
    ).toBe(true);
  });
});

describe('page scroll lock', () => {
  it('preserves the scrollbar gap so horizontal layout shift is 0px', () => {
    const { root, body, document } = fakeDocument(1015, 1000, '8px');
    const release = acquirePageScrollLock(document);
    expect(root.style.overflow).toBe('hidden');
    expect(body.style.paddingInlineEnd).toBe('23px');
    expect(root.style.getPropertyValue(SCROLLBAR_GAP_PROPERTY)).toBe('15px');
    release();
    expect(root.style.overflow).toBe('');
    expect(body.style.paddingInlineEnd).toBe('');
    expect(root.style.getPropertyValue(SCROLLBAR_GAP_PROPERTY)).toBe('');
  });

  it('skips the gap when disabled or when there is no scrollbar', () => {
    const off = fakeDocument(1015, 1000);
    acquirePageScrollLock(off.document, { preserveScrollbarGap: false });
    expect(off.body.style.paddingInlineEnd).toBe('');
    const overlay = fakeDocument(1000, 1000);
    acquirePageScrollLock(overlay.document);
    expect(overlay.body.style.paddingInlineEnd).toBe('');
  });

  it('reference-counts nested locks', () => {
    const { root, document } = fakeDocument(1015, 1000);
    const first = acquirePageScrollLock(document);
    const second = acquirePageScrollLock(document);
    expect(scrollLockCount(document)).toBe(2);
    first();
    first();
    expect(scrollLockCount(document)).toBe(1);
    expect(root.style.overflow).toBe('hidden');
    second();
    expect(scrollLockCount(document)).toBe(0);
    expect(root.style.overflow).toBe('');
  });
});

describe('restore target', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  function page(): void {
    document.body.innerHTML = `
      <div id="bar" tabindex="0">
        <button id="origin">Origin</button>
      </div>
      <button id="other">Other</button>
      <button id="off" disabled>Off</button>`;
  }
  const get = (id: string) => document.getElementById(id) as HTMLElement;

  it('restores the origin in auto mode', () => {
    page();
    expect(
      resolveRestoreTarget({
        restoreFocus: 'auto',
        origin: get('origin'),
        document,
      }),
    ).toBe(get('origin'));
  });

  it('does nothing for none', () => {
    page();
    expect(
      resolveRestoreTarget({
        restoreFocus: 'none',
        origin: get('origin'),
        document,
      }),
    ).toBeUndefined();
  });

  it('honours a custom selector that resolves to a focusable element', () => {
    page();
    expect(
      resolveRestoreTarget({
        restoreFocus: '#other',
        origin: get('origin'),
        document,
      }),
    ).toBe(get('other'));
  });

  it('falls back to the origin for unfocusable, missing or invalid selectors', () => {
    page();
    for (const selector of ['#off', '#missing', '###']) {
      expect(
        resolveRestoreTarget({
          restoreFocus: selector,
          origin: get('origin'),
          document,
        }),
      ).toBe(get('origin'));
    }
  });

  it('falls back to the nearest focusable ancestor when the origin is disabled', () => {
    page();
    (get('origin') as HTMLButtonElement).disabled = true;
    expect(
      resolveRestoreTarget({
        restoreFocus: 'auto',
        origin: get('origin'),
        document,
      }),
    ).toBe(get('bar'));
  });

  it('returns undefined when nothing focusable remains', () => {
    document.body.innerHTML = '<div><button id="origin" disabled>x</button></div>';
    expect(nearestFocusable(get('origin'))).toBeUndefined();
  });
});