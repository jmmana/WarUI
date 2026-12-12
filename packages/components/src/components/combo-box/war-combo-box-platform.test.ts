import { afterEach, expect, it, vi } from 'vitest';
import comboSource from './war-combo-box.ts?raw';
import baseSource from '../autocomplete/war-autocomplete.ts?raw';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';
import {
  forceFallback,
  getPlatformCapabilities,
  supports,
} from './combo-platform.js';
import { defineWarComboBox, registeredComboBoxes } from './combo-coexist.js';

afterEach(() => {
  document.body.replaceChildren();
  forceFallback([]);
});

async function make(setup: (b: WarComboBox) => void): Promise<WarComboBox> {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.options = ['Alpha', 'Beta'];
  setup(box);
  document.body.append(box);
  await box.updateComplete;
  return box;
}

it('COMB-A13-F17 reports capabilities and forced fallbacks per feature', () => {
  const caps = getPlatformCapabilities();
  expect(Object.keys(caps)).toContain('popover');
  forceFallback(['popover']);
  expect(supports('popover')).toBe(false);
  expect(getPlatformCapabilities().popover.active).toBe('fallback');
  forceFallback([]);
  expect(getPlatformCapabilities().popover.active).toBe(
    caps.popover.detected ? 'native' : 'fallback',
  );
});

it('COMB-A13-F17 a forced popover fallback keeps the popup working without showPopover', async () => {
  const proto = HTMLElement.prototype as unknown as {
    showPopover?: () => void;
  };
  const shown = vi.fn();
  proto.showPopover = shown;
  try {
    forceFallback(['popover']);
    const box = await make((b) => (b.strategy = 'top-layer'));
    box.show();
    await box.updateComplete;
    expect(shown).not.toHaveBeenCalled();
    expect(
      box.shadowRoot!.querySelector('[part=listbox]')!.hasAttribute('hidden'),
    ).toBe(false);
  } finally {
    delete proto.showPopover;
  }
});

it('COMB-A13-F18 sets inputmode and enterkeyhint and ignores taps that were scrolls', async () => {
  const box = await make((b) => {
    b.inputMode = 'search';
    b.enterKeyHint = 'go';
    b.touchSelectThreshold = 8;
  });
  const input = box.shadowRoot!.querySelector('input')!;
  expect(input.getAttribute('inputmode')).toBe('search');
  expect(input.getAttribute('enterkeyhint')).toBe('go');
  box.show();
  await box.updateComplete;
  const root = box.shadowRoot!;
  const option = root.querySelector<HTMLElement>('[role=option]')!;
  const pointer = (type: string, x: number, y: number) => {
    const e = new Event(type, { bubbles: true }) as PointerEvent;
    Object.defineProperties(e, {
      pointerType: { value: 'touch' },
      clientX: { value: x },
      clientY: { value: y },
    });
    option.dispatchEvent(e);
  };
  pointer('pointerdown', 0, 0);
  pointer('pointermove', 0, 40);
  option.click();
  await box.updateComplete;
  expect(box.selectedValue).toBeNull();
  pointer('pointerdown', 0, 0);
  pointer('pointermove', 0, 3);
  option.click();
  await box.updateComplete;
  expect(box.selectedValue).toBe('Alpha');
});

it('COMB-A13-F18 the popup stays above a simulated keyboard', async () => {
  const box = await make((b) => {
    b.keyboardInset = 300;
    b.mobileMode = 'sheet';
    b.mobilePopupPlacement = 'above';
  });
  Object.defineProperty(window, 'innerWidth', {
    value: 400,
    configurable: true,
  });
  box.show();
  await box.updateComplete;
  const list = box.shadowRoot!.querySelector<HTMLElement>('[part=listbox]')!;
  expect(list.style.bottom).toBe('300px');
  Object.defineProperty(window, 'innerWidth', {
    value: 1024,
    configurable: true,
  });
});

it('COMB-A13-F16 styleInjection switches between adopted sheets, a nonce style element and none', async () => {
  const nonce = await make((b) => {
    b.styleInjection = 'nonce-style-element';
    b.nonce = 'abc123';
  });
  const report = nonce.cspReport();
  expect(report.styleElements).toBe(1);
  expect(report.nonceStyleElements).toBe(1);
  expect(report.adoptedSheets).toBe(0);
  const none = await make((b) => (b.styleInjection = 'none'));
  expect(none.cspReport().adoptedSheets).toBe(0);
  expect(none.cspReport().styleElements).toBe(0);
});

it('COMB-A13-F16 the templates never write style attributes as strings', () => {
  const sources: Record<string, string> = {
    'war-combo-box.ts': comboSource,
    'war-autocomplete.ts': baseSource,
  };
  for (const [file, source] of Object.entries(sources)) {
    expect(source.match(/\sstyle=["'`]/g) ?? [], file).toEqual([]);
    expect(source).not.toMatch(/\.innerHTML\s*=/);
    expect(source).not.toMatch(/\beval\(|new Function\(/);
  }
});

it('COMB-A13-F20 registers under another tag with its own id namespace', async () => {
  const first = defineWarComboBox('mf-v2-combo', { idNamespace: 'v2' });
  expect(first).toEqual({ tag: 'mf-v2-combo', conflict: false });
  expect(defineWarComboBox('war-combo-box').conflict).toBe(false);
  const el = document.createElement('mf-v2-combo') as WarComboBox;
  el.options = ['A'];
  document.body.append(el);
  await el.updateComplete;
  const a = await make(() => undefined);
  expect(el.shadowRoot!.querySelector('[part=listbox]')!.id).toMatch(
    /^v2-\d+-list$/,
  );
  expect(a.shadowRoot!.querySelector('[part=listbox]')!.id).toMatch(
    /^war-autocomplete-/,
  );
  expect(registeredComboBoxes()).toContainEqual({
    tag: 'mf-v2-combo',
    namespace: 'v2',
  });
  class Other extends HTMLElement {}
  customElements.define('mf-taken', Other);
  expect(defineWarComboBox('mf-taken').conflict).toBe(true);
});
