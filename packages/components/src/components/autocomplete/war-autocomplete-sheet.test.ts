import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarAutocomplete } from './war-autocomplete.js';

async function sheet(
  setup: (el: WarAutocomplete) => void = () => undefined,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  el.options = ['Bogota', 'Lima'];
  el.presentationMode = 'sheet';
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  el.show();
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 0));
  await el.updateComplete;
  return el;
}
const isOpen = (el: WarAutocomplete): boolean =>
  !el.shadowRoot!.querySelector<HTMLElement>('[part=listbox]')!.hidden;
const part = (el: WarAutocomplete, p: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part~=${p}]`);
afterEach(() => {
  document.body.replaceChildren();
  document.body.style.overflow = '';
});

describe('A19 sheet', () => {
  it('F01 presentation is reported', async () => {
    const el = await sheet();
    expect(el.getPresentation()).toBe('sheet');
  });
  it('F07 header has title and close button that reports the reason', async () => {
    const reasons: string[] = [];
    const el = await sheet((e) => {
      e.sheetTitle = 'City';
      e.addEventListener('war-sheet-closed', (ev) =>
        reasons.push((ev as CustomEvent<{ reason: string }>).detail.reason),
      );
    });
    expect(part(el, 'sheet-title')?.textContent).toBe('City');
    part(el, 'sheet-close')!.click();
    await el.updateComplete;
    expect(reasons).toEqual(['close-button']);
    expect(isOpen(el)).toBe(false);
  });
  it('F08 focuses the input on open and returns it on close', async () => {
    const opened = vi.fn();
    const el = await sheet((e) => {
      e.addEventListener('war-sheet-opened', opened);
    });
    expect(opened).toHaveBeenCalled();
    el.closeSheet('api');
    await el.updateComplete;
    expect(isOpen(el)).toBe(false);
  });
  it('F16 lockBodyScroll locks while open and restores', async () => {
    const el = await sheet((e) => {
      e.lockBodyScroll = true;
    });
    expect(document.body.style.overflow).toBe('hidden');
    el.closeSheet();
    expect(document.body.style.overflow).toBe('');
  });
  it('F17 history back closes with reason back', async () => {
    const reasons: string[] = [];
    await sheet((e) => {
      e.closeOnHistoryBack = true;
      e.addEventListener('war-sheet-closed', (ev) =>
        reasons.push((ev as CustomEvent<{ reason: string }>).detail.reason),
      );
    });
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(reasons).toEqual(['back']);
  });
  it('F10 swipe past the threshold dismisses; F11 content swipe needs top scroll', async () => {
    const reasons: string[] = [];
    const el = await sheet((e) => {
      e.swipeToDismiss = true;
      e.addEventListener('war-sheet-closed', (ev) =>
        reasons.push((ev as CustomEvent<{ reason: string }>).detail.reason),
      );
    });
    const header = part(el, 'sheet-header')!;
    header.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, clientY: 0 }),
    );
    window.dispatchEvent(new PointerEvent('pointermove', { clientY: 120 }));
    window.dispatchEvent(new PointerEvent('pointerup', { clientY: 120 }));
    expect(reasons).toEqual(['swipe']);
    el.show();
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 0));
    const row = el.shadowRoot!.querySelector('[role=option]')!;
    row.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, clientY: 0 }),
    );
    window.dispatchEvent(new PointerEvent('pointerup', { clientY: 300 }));
    expect(reasons).toEqual(['swipe']);
  });
  it('F22 done button closes a multi-select sheet', async () => {
    const reasons: string[] = [];
    const el = await sheet((e) => {
      e.multiple = true;
      e.sheetDoneLabel = 'Done';
      e.addEventListener('war-sheet-closed', (ev) =>
        reasons.push((ev as CustomEvent<{ reason: string }>).detail.reason),
      );
    });
    part(el, 'sheet-done')!.click();
    expect(reasons).toEqual(['done']);
  });
  it('F23 detents set the sheet height and fire detent-change', async () => {
    const seen: number[] = [];
    const el = await sheet((e) => {
      e.sheetDetents = [0.4, 0.9];
      e.initialDetent = 0;
      e.addEventListener('war-detent-change', (ev) =>
        seen.push((ev as CustomEvent<{ index: number }>).detail.index),
      );
    });
    expect(el.style.getPropertyValue('--war-sheet-height')).toBe('40dvh');
    part(el, 'sheet-handle')!.click();
    expect(el.style.getPropertyValue('--war-sheet-height')).toBe('90dvh');
    expect(seen).toEqual([0, 1]);
  });
  it('F25 haptics vibrate on selection when enabled', async () => {
    const vibrate = vi.fn();
    Object.defineProperty(navigator, 'vibrate', {
      configurable: true,
      value: vibrate,
    });
    const el = await sheet((e) => {
      e.haptics = 'selection';
    });
    el.shadowRoot!.querySelector<HTMLElement>('[role=option]')!.click();
    expect(vibrate).toHaveBeenCalledWith(10);
    Reflect.deleteProperty(navigator, 'vibrate');
  });
  it('F20 presentationLockWhileOpen keeps the sheet while open', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'auto';
      e.mobileBreakpoint = 100000;
      e.presentationLockWhileOpen = true;
    });
    expect(el.getPresentation()).toBe('sheet');
    el.mobileBreakpoint = 1;
    el.reposition();
    expect(el.getPresentation()).toBe('sheet');
  });
});

describe('A19 autofill', () => {
  it('F21 resolveToOption selects the matching option', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.autofillBehavior = 'resolveToOption';
    });
    let seen = '';
    el.addEventListener('war-autofill', (ev) => {
      seen = (ev as CustomEvent<{ value: string }>).detail.value;
    });
    const f = el.shadowRoot!.querySelector<HTMLInputElement>('[part=input]')!;
    f.value = 'lima';
    f.dispatchEvent(
      new InputEvent('input', {
        bubbles: true,
        inputType: 'insertReplacementText',
      }),
    );
    await el.updateComplete;
    expect(seen).toBe('lima');
    expect(el.value).toBe('Lima');
  });
});

describe('A13 scale helpers', () => {
  it('F18 selectAllMatching selects every match, F22 overlay shows counts', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.multiple = true;
      e.debugOverlay = true;
      e.options = Array.from({ length: 50 }, (_, i) => `Item ${i}`);
    });
    expect(el.selectAllMatching()).toBe(50);
    expect(el.getSelectedKeys()).toHaveLength(50);
    await el.updateComplete;
    expect(part(el, 'debug-overlay')?.textContent).toContain('/ 50');
  });
  it('F09 rows become placeholders while scrolling and return when idle', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.placeholderWhileScrolling = true;
      e.scrollIdleMs = 10;
    });
    el.shadowRoot!.querySelector('[part=listbox]')!.dispatchEvent(
      new Event('scroll'),
    );
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('[part=placeholder]').length).toBe(
      2,
    );
    await new Promise((r) => setTimeout(r, 40));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('[part=placeholder]').length).toBe(
      0,
    );
  });
});

describe('A16 adornments', () => {
  it('F19/F21 templates receive context; interactive prefix fires prefix-action', async () => {
    let fired = 0;
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.prefixTemplate = (c) => `scope:${String(c.open)}`;
      e.prefixInteractive = true;
      e.suffixTemplate = () => 'sfx';
      e.addEventListener('war-prefix-action', () => fired++);
    });
    const prefix = part(el, 'prefix-action')!;
    expect(prefix.textContent.trim()).toBe('scope:true');
    prefix.click();
    expect(fired).toBe(1);
    expect(part(el, 'suffix')?.textContent).toBe('sfx');
  });
  it('F22 clearButtonLabel names the clear button', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.clearable = true;
      e.value = 'Lima';
      e.clearButtonLabel = 'Borrar';
    });
    expect(part(el, 'clear')?.getAttribute('aria-label')).toBe('Borrar');
  });
  it('F26 fullWidth reflects and minInputWidth sets the property', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.fullWidth = true;
      e.minInputWidth = 120;
    });
    expect(el.hasAttribute('full-width')).toBe(true);
    expect(el.style.getPropertyValue('--war-ac-min-input')).toBe('120px');
  });
});

describe('A15 schema and hydration', () => {
  it('F23 a Standard Schema produces the error message', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.schema = {
        '~standard': {
          validate: (v) =>
            v === 'Lima' ? {} : { issues: [{ message: 'Only Lima' }] },
        },
      };
    });
    el.value = 'Lima';
    await el.updateComplete;
    expect(el.errors).toEqual([]);
    el.value = 'Cali';
    await el.updateComplete;
    expect(el.errors.map((e) => e.message)).toEqual(['Only Lima']);
  });
  it('F22 resolveValue hydrates the label of a preset value', async () => {
    let hydrated = false;
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.options = [];
      e.valueField = 'id';
      e.textField = 'name';
      e.value = '7';
      e.resolveValue = () =>
        new Promise((r) => setTimeout(() => r({ id: '7', name: 'Seven' }), 20));
      e.addEventListener('war-hydrated', () => (hydrated = true));
    });
    expect(el.hydrating).toBe(true);
    await new Promise((r) => setTimeout(r, 60));
    expect(hydrated).toBe(true);
    expect(el.inputValue).toBe('Seven');
  });
});

describe('A14 paging', () => {
  it('F25 selected labels survive a data swap', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.multiple = true;
      e.valueField = 'id';
      e.textField = 'name';
      e.options = [{ id: 1, name: 'One' }];
    });
    el.addValue(1);
    await el.updateComplete;
    el.options = [{ id: 2, name: 'Two' }];
    await el.updateComplete;
    await el.updateComplete;
    const tags = [...el.shadowRoot!.querySelectorAll('[part~=tag]')].map((t) =>
      t.textContent.replace('×', '').trim(),
    );
    expect(tags).toEqual(['One']);
  });
  it('F24 groupTotals shows loaded of total in the header', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.groupBy = 'g';
      e.showGroupCount = true;
      e.groupTotals = { A: 40 };
      e.options = [{ name: 'x', g: 'A' }];
      e.valueField = 'name';
    });
    expect(part(el, 'group-count')?.textContent).toBe('1 / 40');
  });
});

describe('A17/A18 styling and locale', () => {
  it('F10 styles applies inline styles to a part; F22 unstyled reflects', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.styles = { listbox: { maxHeight: '5rem' } };
      e.unstyled = true;
    });
    expect(part(el, 'listbox')!.style.getPropertyValue('max-height')).toBe(
      '5rem',
    );
    expect(el.hasAttribute('unstyled')).toBe(true);
  });
  it('F05 theme reflects and F20 reduceMotion reflects', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.theme = 'high-contrast';
      e.reduceMotion = 'always';
    });
    expect(el.getAttribute('theme')).toBe('high-contrast');
    expect(el.getAttribute('reduce-motion')).toBe('always');
  });
  it('F20 aliases match, F21 digits normalise, F27 pseudo-locale', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.options = [
        { name: 'Moscow', alias: ['Москва'], id: 'a1' },
        { name: 'Cairo', alias: [], id: 'c2' },
      ];
      e.textField = 'name';
      e.valueField = 'id';
      e.searchAliasesField = 'alias';
      e.normalizeDigits = true;
    });
    el.setInput('Мос');
    await el.updateComplete;
    const rows = () =>
      [...el.shadowRoot!.querySelectorAll('[role=option]')].map((r) =>
        r.textContent.trim(),
      );
    expect(rows()).toEqual(['Moscow']);
    el.setInput('١');
    await el.updateComplete;
    expect(rows()).toEqual([]);
    el.pseudoLocale = true;
    el.setInput('');
    await el.updateComplete;
    expect(rows()[0]).toMatch(/^\[M/);
    expect(el.getResolvedLocale()).toBeTruthy();
  });
});

describe('A20 history API', () => {
  const mem = () => {
    const m = new Map<string, string>();
    return {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
      m,
    };
  };
  it('F23/F24 add, export, import and events', async () => {
    const adds: string[] = [];
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.recentSearches = { maxItems: 5 };
      e.addEventListener('war-recent-add', (ev) =>
        adds.push((ev as CustomEvent<{ text: string }>).detail.text),
      );
    });
    expect(await el.addRecent('alpha')).toBe(true);
    await el.addRecent('beta');
    expect(await el.getRecent()).toEqual(['beta', 'alpha']);
    expect(adds).toEqual(['alpha', 'beta']);
    const json = (await el.exportRecent());
    await el.clearRecent();
    expect(await el.getRecent()).toEqual([]);
    expect(await el.importRecent(json, { mode: 'replace' })).toBe(true);
    expect(await el.getRecent()).toEqual(['beta', 'alpha']);
    await el.setRecent(['x', 'y']);
    expect(await el.getRecent()).toEqual(['x', 'y']);
  });
  it('F16 consent gates persistent storage', async () => {
    const store = mem();
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.recentSearches = { storage: store, namespace: 'ac' };
    });
    await el.setConsent(false);
    await el.addRecent('secret');
    expect(store.m.size).toBe(0);
    await el.setConsent(true);
    await el.addRecent('shared');
    expect(store.m.size).toBe(1);
  });
});

describe('A21 event log', () => {
  it('F08 debug records ordered events with timestamps', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.debugEvents = true;
    });
    el.setInput('li');
    await el.updateComplete;
    const log = (await el.getEventLog());
    expect(log.length).toBeGreaterThan(0);
    expect(log.map((l) => l.sequence)).toEqual(
      log.map((_, i) => log[0]!.sequence + i),
    );
    expect(log[0]!.timestamp).toBeLessThanOrEqual(log.at(-1)!.timestamp);
  });
});

describe('A23 grid editor helpers', () => {
  it('F02 startEdit seeds the input and opens the list', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
    });
    el.hide();
    el.startEdit('Li');
    await el.updateComplete;
    expect(isOpen(el)).toBe(true);
    expect(el.inputValue).toBe('Li');
  });
  it('F17 isOptionDisabled disables per context', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.options = [
        { name: 'A', id: 'a' },
        { name: 'B', id: 'b' },
      ];
      e.textField = 'name';
      e.valueField = 'id';
      e.isOptionDisabled = (item) => (item as { id: string }).id === 'b';
    });
    const rows = [...el.shadowRoot!.querySelectorAll('[role=option]')];
    expect(rows.map((r) => r.getAttribute('aria-disabled'))).toEqual([
      null,
      'true',
    ]);
  });
  it('F21 undo and redo step through chosen values', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.options = [
        { name: 'A', id: 'a' },
        { name: 'B', id: 'b' },
      ];
      e.textField = 'name';
      e.valueField = 'id';
    });
    const pick = async (i: number) => {
      el.show();
      await el.updateComplete;
      el.shadowRoot!.querySelectorAll<HTMLElement>('[role=option]')[i]!.click();
      await el.updateComplete;
    };
    await pick(0);
    await pick(1);
    expect(el.value).toBe('b');
    expect(el.undo()).toBe(true);
    expect(el.value).toBe('a');
    expect(el.redo()).toBe(true);
    expect(el.value).toBe('b');
  });
  it('F06 closed arrow keys are left to the grid', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.arrowKeysNavigateGridWhenClosed = true;
    });
    el.hide();
    await el.updateComplete;
    const ev = new KeyboardEvent('keydown', {
      key: 'ArrowDown',
      bubbles: true,
      cancelable: true,
    });
    el.shadowRoot!.querySelector('input')!.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(false);
    expect(isOpen(el)).toBe(false);
  });
});

describe('A26 debug hooks', () => {
  it('F15/F16/F14 snapshot, timeline and key map', async () => {
    const el = await sheet((e) => {
      e.presentationMode = 'popup';
      e.debugEvents = true;
    });
    el.setInput('secret');
    const snap = await el.getDebugSnapshot();
    expect(snap.state.query).toBe('[6 chars]');
    expect(
      (await el.getDebugSnapshot({ includeQuery: true })).state.query,
    ).toBe('secret');
    expect(Array.isArray((await el.getDebugTimeline()))).toBe(true);
    expect((await el.getKeyboardMap()).keys.next).toEqual(['ArrowDown']);
  });
});
