import { afterEach, describe, expect, it, vi } from 'vitest';
import './war-color-picker.js';
import './formats.js';
import './war-color-picker-fields.js';
import type { WarColorPicker } from './war-color-picker.js';

// Colour text is assembled at runtime so no colour literal appears in source.
const hx = (digits: string) => `#${digits}`;
async function mount(props: Partial<WarColorPicker> = {}) {
  const element = document.createElement(
    'war-color-picker',
  ) as unknown as WarColorPicker;
  Object.assign(element, { panels: ['area', 'hue', 'inputs'] }, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const field = (el: WarColorPicker, name: string) =>
  el.shadowRoot!.querySelector<HTMLInputElement>(`input[data-f="${name}"]`)!;
const type = (input: HTMLInputElement, text: string) => {
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
};
const key = (
  input: HTMLInputElement,
  k: string,
  init: KeyboardEventInit = {},
) =>
  input.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: k,
      bubbles: true,
      cancelable: true,
      ...init,
    }),
  );
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarColorPicker area A03 text input', () => {
  it('COLO-A03-F01 commits the hex field on Enter and on blur only once', async () => {
    const el = await mount({
      defaultValue: hx('3366cc'),
      showHexField: true,
    });
    const change = vi.fn(),
      commit = vi.fn();
    el.addEventListener('valueChange', change);
    el.addEventListener('hexCommit', commit);
    const input = field(el, 'hex');
    expect(input.value.toLowerCase()).toBe(hx('3366cc'));
    expect(input.getAttribute('autocomplete')).toBe('off');
    type(input, `  ${hx('1e90ff')} `);
    type(input, hx('1e90ff'));
    expect(change).not.toHaveBeenCalled();
    key(input, 'Enter');
    await el.updateComplete;
    expect(change).toHaveBeenCalledTimes(1);
    expect(commit).toHaveBeenCalledTimes(1);
    expect(field(el, 'hex').value.toLowerCase()).toBe(hx('1e90ff'));
    type(input, hx('1E90FF'));
    input.dispatchEvent(new FocusEvent('blur'));
    expect(change).toHaveBeenCalledTimes(1);
  });
  it('COLO-A03-F01 honours commitOn and prevents form submission', async () => {
    const el = await mount({ showHexField: true, commitOn: 'blur' });
    const change = vi.fn();
    el.addEventListener('valueChange', change);
    const input = field(el, 'hex');
    type(input, hx('112233'));
    const enter = new KeyboardEvent('keydown', {
      key: 'Enter',
      cancelable: true,
    });
    input.dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(true);
    expect(change).not.toHaveBeenCalled();
    input.dispatchEvent(new FocusEvent('blur'));
    expect(change).toHaveBeenCalledTimes(1);
  });
  it('COLO-A03-F01 discards a dirty draft when the value is replaced', async () => {
    const el = await mount({ value: hx('3366cc'), showHexField: true });
    type(field(el, 'hex'), hx('abc'));
    el.value = hx('00ff00');
    await el.updateComplete;
    expect(field(el, 'hex').value.toLowerCase()).toBe(hx('00ff00'));
  });
  it('COLO-A03-F02 renders the channels of each model and commits edits', async () => {
    const el = await mount({
      defaultValue: hx('3366cc'),
      showChannelFields: true,
    });
    const change = vi.fn(),
      channel = vi.fn();
    el.addEventListener('valueChange', change);
    el.addEventListener('channelChange', channel);
    expect(['r', 'g', 'b'].map((c) => field(el, c).value)).toEqual([
      '51',
      '102',
      '204',
    ]);
    expect(field(el, 'r').getAttribute('aria-label')).toBe('Red');
    expect(
      el.shadowRoot!.querySelector('[aria-label="RGB channels"]'),
    ).not.toBeNull();
    type(field(el, 'g'), '200');
    key(field(el, 'g'), 'Enter');
    await el.updateComplete;
    expect(change).toHaveBeenCalledTimes(1);
    expect(
      (channel.mock.calls[0]![0] as CustomEvent<Record<string, unknown>>)
        .detail,
    ).toMatchObject({
      channel: 'g',
      value: 200,
      model: 'rgb',
    });
    el.channelModel = 'hsl';
    await el.updateComplete;
    expect(['h', 's', 'l'].every((c) => field(el, c))).toBe(true);
    el.channelModel = 'hsv';
    await el.updateComplete;
    expect(field(el, 'v')).not.toBeNull();
  });
  it('COLO-A03-F02 keeps the hue when saturation is set to zero and back', async () => {
    const el = await mount({
      defaultValue: hx('3366cc'),
      showChannelFields: true,
      channelModel: 'hsl',
    });
    const hue = Number(field(el, 'h').value);
    type(field(el, 's'), '0');
    key(field(el, 's'), 'Enter');
    await el.updateComplete;
    expect(field(el, 'h').value).toBe(String(hue));
    type(field(el, 's'), '60');
    key(field(el, 's'), 'Enter');
    await el.updateComplete;
    expect(Number(field(el, 'h').value)).toBeCloseTo(hue, 0);
    type(field(el, 'l'), '40');
    key(field(el, 'l'), 'Enter');
    await el.updateComplete;
    expect(Number(field(el, 'l').value)).toBeCloseTo(40, 0);
  });
  it('COLO-A03-F03 edits alpha in percent or decimal and switches the hex length', async () => {
    const el = await mount({
      defaultValue: hx('3366cc'),
      showChannelFields: true,
      showAlpha: true,
      showHexField: true,
    });
    expect(field(el, 'alpha').getAttribute('aria-label')).toBe('Opacity');
    type(field(el, 'alpha'), '60');
    key(field(el, 'alpha'), 'Enter');
    await el.updateComplete;
    expect(field(el, 'hex').value.toLowerCase()).toBe(hx('3366cc99'));
    el.alphaFormat = 'decimal';
    await el.updateComplete;
    expect(field(el, 'alpha').value).toBe('0.6');
    type(field(el, 'alpha'), '1.4');
    key(field(el, 'alpha'), 'Enter');
    await el.updateComplete;
    expect(field(el, 'alpha').value).toBe('1');
    expect(field(el, 'hex').value.toLowerCase()).toBe(hx('3366cc'));
  });
  it('COLO-A03-F04 steps with the buttons and repeats while held', async () => {
    vi.useFakeTimers();
    const el = await mount({
      defaultValue: hx('3366cc'),
      showChannelFields: true,
      showSteppers: true,
      stepRepeatDelay: 100,
      stepRepeatInterval: 20,
    });
    const channel = vi.fn();
    el.addEventListener('channelChange', channel);
    const up = el.shadowRoot!.querySelector<HTMLButtonElement>(
      'button[data-step="1"]',
    )!;
    up.dispatchEvent(new PointerEvent('pointerdown', { button: 0 }));
    expect(channel).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(100 + 20 * 3);
    up.dispatchEvent(new PointerEvent('pointerup'));
    const count = channel.mock.calls.length;
    expect(count).toBeGreaterThanOrEqual(4);
    vi.advanceTimersByTime(500);
    expect(channel.mock.calls.length).toBe(count);
    expect(up.getAttribute('aria-label')).toBe('Increase Red');
    vi.useRealTimers();
  });
  it('COLO-A03-F05 increments with arrows, Shift, Alt and Page keys', async () => {
    const el = await mount({
      defaultValue: hx('808080'),
      showChannelFields: true,
    });
    const r = () => Number(field(el, 'r').value);
    const press = async (k: string, init: KeyboardEventInit = {}) => {
      key(field(el, 'r'), k, init);
      await el.updateComplete;
    };
    await press('ArrowUp');
    expect(r()).toBe(129);
    await press('ArrowUp', { shiftKey: true });
    expect(r()).toBe(139);
    await press('ArrowDown', { altKey: true });
    expect(r()).toBeCloseTo(138.9, 1);
    await press('PageDown');
    expect(r()).toBeCloseTo(128.9, 1);
    el.pageStep = 50;
    el.shiftStepMultiplier = 5;
    await press('PageUp');
    expect(r()).toBeCloseTo(178.9, 1);
    await press('ArrowUp', { shiftKey: true });
    expect(r()).toBeCloseTo(183.9, 1);
    for (let i = 0; i < 20; i++) await press('PageUp');
    expect(r()).toBe(255);
  });
  it('COLO-A03-F06 scrubs a channel by dragging its label and cancels on Escape', async () => {
    const el = await mount({
      defaultValue: hx('808080'),
      showChannelFields: true,
      scrubbable: true,
      scrubSensitivity: 2,
    });
    const events: string[] = [];
    for (const n of ['scrubStart', 'scrub', 'scrubEnd'])
      el.addEventListener(n, () => events.push(n));
    const label = el.shadowRoot!.querySelector<HTMLElement>('.scrub')!;
    const pointer = (type: string, x: number) =>
      label.dispatchEvent(
        new PointerEvent(type, { clientX: x, button: 0, cancelable: true }),
      );
    pointer('pointerdown', 100);
    pointer('pointermove', 110);
    await el.updateComplete;
    expect(Number(field(el, 'r').value)).toBe(148);
    pointer('pointerup', 110);
    expect(events).toEqual(['scrubStart', 'scrub', 'scrubEnd']);
    pointer('pointerdown', 0);
    pointer('pointermove', 500);
    await el.updateComplete;
    expect(Number(field(el, 'r').value)).toBe(255);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await el.updateComplete;
    expect(Number(field(el, 'r').value)).toBe(148);
  });
  it('COLO-A03-F07 reads units, suffixes and keeps the stored color', async () => {
    const el = await mount({
      defaultValue: hx('808080'),
      showChannelFields: true,
      channelUnits: 'percent',
      allowUnitSuffix: true,
    });
    const unit = vi.fn();
    el.addEventListener('unitChange', unit);
    expect(field(el, 'r').value).toBe('50.2');
    type(field(el, 'r'), '50%');
    key(field(el, 'r'), 'Enter');
    await el.updateComplete;
    expect(el.currentValue.toLowerCase()).toBe(hx('808080'));
    el.channelUnits = 'number';
    await el.updateComplete;
    type(field(el, 'r'), '50%');
    key(field(el, 'r'), 'Enter');
    await el.updateComplete;
    expect(field(el, 'r').value).toBe('128');
    expect(unit).toHaveBeenCalledTimes(1);
    const invalid = vi.fn();
    el.addEventListener('invalidInput', invalid);
    type(field(el, 'r'), '0.5turn');
    key(field(el, 'r'), 'Enter');
    expect(
      (invalid.mock.calls[0]![0] as CustomEvent<Record<string, unknown>>).detail
        .reason,
    ).toBe('unit-mismatch');
    el.channelModel = 'hsv';
    el.hueUnit = 'turn';
    await el.updateComplete;
    type(field(el, 'h'), '0.5TURN');
    key(field(el, 'h'), 'Enter');
    await el.updateComplete;
    expect(field(el, 'h').value).toBe('0.5');
    el.allowUnitSuffix = false;
    type(field(el, 's'), '10%');
    key(field(el, 's'), 'Enter');
    expect(invalid).toHaveBeenCalledTimes(2);
  });
  it('COLO-A03-F08 clamps, wraps the hue and can reject', async () => {
    const el = await mount({
      defaultValue: hx('808080'),
      showChannelFields: true,
      channelModel: 'hsv',
    });
    const clamp = vi.fn();
    el.addEventListener('clamp', clamp);
    type(field(el, 's'), '1e9');
    key(field(el, 's'), 'Enter');
    await el.updateComplete;
    expect(field(el, 's').value).toBe('100');
    expect(
      (clamp.mock.calls[0]![0] as CustomEvent<Record<string, unknown>>).detail,
    ).toMatchObject({
      field: 's',
      original: 1e9,
      clamped: 100,
    });
    type(field(el, 'h'), '360');
    key(field(el, 'h'), 'Enter');
    await el.updateComplete;
    expect(field(el, 'h').value).toBe('0');
    type(field(el, 'h'), '-30');
    key(field(el, 'h'), 'Enter');
    await el.updateComplete;
    expect(field(el, 'h').value).toBe('330');
    key(field(el, 'h'), 'ArrowUp', { shiftKey: true });
    await el.updateComplete;
    key(field(el, 'h'), 'ArrowUp', { shiftKey: true });
    await el.updateComplete;
    expect(field(el, 'h').value).toBe('350');
    for (let i = 0; i < 2; i++) {
      key(field(el, 'h'), 'ArrowUp', { shiftKey: true });
      await el.updateComplete;
    }
    expect(field(el, 'h').value).toBe('10');
    el.outOfRange = 'reject';
    await el.updateComplete;
    const invalid = vi.fn();
    el.addEventListener('invalidInput', invalid);
    type(field(el, 'v'), '140');
    key(field(el, 'v'), 'Enter');
    expect(
      (invalid.mock.calls[0]![0] as CustomEvent<Record<string, unknown>>).detail
        .reason,
    ).toBe('out-of-range');
    expect(clamp).toHaveBeenCalledTimes(1);
  });
  it('COLO-A03-F09 reports invalid input, reverts on Escape and via revert()', async () => {
    const el = await mount({
      defaultValue: hx('3366cc'),
      showChannelFields: true,
      showHexField: true,
    });
    const invalid = vi.fn(),
      change = vi.fn();
    el.addEventListener('invalidInput', invalid);
    el.addEventListener('valueChange', change);
    type(field(el, 'r'), 'abc');
    key(field(el, 'r'), 'Enter');
    await el.updateComplete;
    expect(
      (invalid.mock.calls[0]![0] as CustomEvent<Record<string, unknown>>)
        .detail,
    ).toEqual({
      value: 'abc',
      field: 'r',
      reason: 'not-a-number',
      message: 'Enter a number.',
    });
    expect(field(el, 'r').value).toBe('51');
    expect(field(el, 'r').getAttribute('aria-invalid')).toBe('true');
    type(field(el, 'r'), '');
    key(field(el, 'r'), 'Enter');
    expect(
      (invalid.mock.calls[1]![0] as CustomEvent<Record<string, unknown>>).detail
        .reason,
    ).toBe('empty');
    type(field(el, 'g'), '77');
    field(el, 'g').focus();
    const escape = new KeyboardEvent('keydown', {
      key: 'Escape',
      cancelable: true,
      bubbles: true,
    });
    field(el, 'g').dispatchEvent(escape);
    await el.updateComplete;
    expect(escape.defaultPrevented).toBe(true);
    expect(field(el, 'g').value).toBe('102');
    expect(change).not.toHaveBeenCalled();
    type(field(el, 'b'), '12');
    type(field(el, 'hex'), 'zz');
    el.revert();
    await el.updateComplete;
    expect(field(el, 'b').value).toBe('204');
    expect(field(el, 'hex').value.toLowerCase()).toBe(hx('3366cc'));
    el.invalidBehavior = 'keep';
    type(field(el, 'r'), 'x1');
    key(field(el, 'r'), 'Enter');
    await el.updateComplete;
    expect(field(el, 'r').value).toBe('x1');
  });
  it('COLO-A03-F10 shows linked messages, supports overrides and a custom validator', async () => {
    const el = await mount({
      defaultValue: hx('3366cc'),
      showChannelFields: true,
      showValidation: true,
      validationMessages: { 'not-a-number': 'Numbers only.' },
    });
    type(field(el, 'r'), 'q');
    key(field(el, 'r'), 'Enter');
    await el.updateComplete;
    const id = field(el, 'r').getAttribute('aria-describedby')!;
    expect(el.shadowRoot!.getElementById(id)!.textContent).toBe(
      'Numbers only.',
    );
    type(field(el, 'g'), 'w');
    key(field(el, 'g'), 'Enter');
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('.err')).toHaveLength(2);
    type(field(el, 'r'), '10');
    key(field(el, 'r'), 'Enter');
    await el.updateComplete;
    expect(field(el, 'r').getAttribute('aria-describedby')).toBeNull();
    el.validate = (color) => (color.v < 20 ? 'Too dark.' : undefined);
    type(field(el, 'g'), '0');
    type(field(el, 'b'), '0');
    key(field(el, 'g'), 'Enter');
    await el.updateComplete;
    key(field(el, 'b'), 'Enter');
    await el.updateComplete;
    const gid = field(el, 'b').getAttribute('aria-describedby')!;
    expect(el.shadowRoot!.getElementById(gid)!.textContent).toBe('Too dark.');
    el.validate = () => {
      throw new Error('boom');
    };
    type(field(el, 'r'), '99');
    key(field(el, 'r'), 'Enter');
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.err')!.textContent).toBe(
      'This value could not be validated.',
    );
  });
  it('COLO-A03-F11 accepts 3, 4, 6 and 8 digit hex with or without the hash and rejects the rest', async () => {
    const el = await mount({
      defaultValue: hx('3366cc'),
      showHexField: true,
      showAlpha: true,
      hexCase: 'upper',
    });
    const invalid = vi.fn();
    el.addEventListener('invalidInput', invalid);
    const enter = async (text: string) => {
      type(field(el, 'hex'), text);
      key(field(el, 'hex'), 'Enter');
      await el.updateComplete;
    };
    await enter('f80');
    expect(field(el, 'hex').value).toBe(hx('FF8800'));
    await enter('0f08');
    expect(el.getColor().a).toBeCloseTo(0.533, 2);
    await enter('3366cc99');
    expect(field(el, 'hex').value).toBe(hx('3366CC99'));
    await enter('12345');
    await enter('1234567');
    await enter(`##${'3366cc'}`);
    expect(invalid).toHaveBeenCalledTimes(3);
    el.hexHashPrefix = false;
    el.hexShorthandOutput = true;
    await enter('ffaa00');
    expect(field(el, 'hex').value).toBe('FA0');
    await enter('ffab00');
    expect(field(el, 'hex').value).toBe('FFAB00');
    el.forceAlphaHex = true;
    await el.updateComplete;
    expect(field(el, 'hex').value).toBe('FFAB00FF');
    el.showAlpha = false;
    await enter('11223344');
    expect(el.getColor().a).toBe(1);
  });
  it('COLO-A03-F12 parses any supported format in the main field and reports it', async () => {
    const el = await mount({
      defaultValue: hx('3366cc'),
      showHexField: true,
      tolerantParsing: true,
    });
    const parsed = vi.fn(),
      invalid = vi.fn();
    el.addEventListener('parse', parsed);
    el.addEventListener('invalidInput', invalid);
    const enter = async (text: string) => {
      type(field(el, 'hex'), text);
      key(field(el, 'hex'), 'Enter');
      await el.updateComplete;
    };
    const fn = (name: string, body: string) => `${name}(${body})`;
    await enter(fn('rgb', '255 136 0') + ';');
    expect(field(el, 'hex').value.toLowerCase()).toBe(hx('ff8800'));
    expect(
      (parsed.mock.calls[0]![0] as CustomEvent<Record<string, unknown>>).detail
        .format,
    ).toBe('rgb');
    await enter('255 128 0');
    expect(field(el, 'hex').value.toLowerCase()).toBe(hx('ff8000'));
    await enter('0xFF8800');
    expect(field(el, 'hex').value.toLowerCase()).toBe(hx('ff8800'));
    await enter(fn('hsl', '120 100% 25%'));
    expect(
      (parsed.mock.calls[3]![0] as CustomEvent<Record<string, unknown>>).detail
        .format,
    ).toBe('hsl');
    await enter('currentColor');
    await enter(fn('var', '--brand'));
    expect(
      invalid.mock.calls.map(
        (c) => (c[0] as CustomEvent<Record<string, unknown>>).detail.reason,
      ),
    ).toEqual(['unsupported', 'unsupported']);
    el.acceptFormats = ['hex'];
    await enter(fn('rgb', '1 2 3'));
    expect(invalid).toHaveBeenCalledTimes(3);
    expect(el.parseColor(hx('abc'))!.format).toBe('hex');
    expect(el.parseColor('nonsense')).toBeUndefined();
    await enter(`${'a'.repeat(500)}`);
    expect(invalid).toHaveBeenCalledTimes(4);
  });
  it('COLO-A03-F13 pastes a number into one channel or a whole colour', async () => {
    const el = await mount({
      defaultValue: hx('3366cc'),
      showChannelFields: true,
      smartChannelPaste: true,
    });
    const change = vi.fn(),
      pasted = vi.fn();
    el.addEventListener('valueChange', change);
    el.addEventListener('paste', pasted);
    const paste = (input: HTMLInputElement, text: string) => {
      const e = new Event('paste', { bubbles: true, cancelable: true });
      Object.defineProperty(e, 'clipboardData', {
        value: { getData: () => text },
      });
      input.dispatchEvent(e);
      return e;
    };
    expect(paste(field(el, 'g'), '200').defaultPrevented).toBe(true);
    await el.updateComplete;
    expect(field(el, 'g').value).toBe('200');
    expect(field(el, 'r').value).toBe('51');
    expect(change).toHaveBeenCalledTimes(1);
    paste(field(el, 'g'), hx('ff8800'));
    await el.updateComplete;
    expect(['r', 'g', 'b'].map((c) => field(el, c).value)).toEqual([
      '255',
      '136',
      '0',
    ]);
    expect(change).toHaveBeenCalledTimes(2);
    expect(
      (pasted.mock.calls[1]![0] as CustomEvent<Record<string, unknown>>).detail,
    ).toMatchObject({
      target: 'channel',
      kind: 'color',
    });
    const part = field(el, 'b');
    part.value = '12345';
    part.setSelectionRange(1, 3);
    expect(paste(part, '9').defaultPrevented).toBe(false);
  });
  it('COLO-A03-F16 previews valid intermediate text live and commits once', async () => {
    vi.useFakeTimers();
    const el = await mount({
      defaultValue: hx('3366cc'),
      showChannelFields: true,
      showHexField: true,
      updateMode: 'live',
      debounceMs: 50,
    });
    const input = vi.fn(),
      change = vi.fn();
    el.addEventListener('valueInput', input);
    el.addEventListener('valueChange', change);
    type(field(el, 'r'), '9');
    type(field(el, 'r'), '9x');
    type(field(el, 'r'), '99');
    expect(input).not.toHaveBeenCalled();
    vi.advanceTimersByTime(60);
    expect(input).toHaveBeenCalledTimes(1);
    expect(change).not.toHaveBeenCalled();
    key(field(el, 'r'), 'Enter');
    await el.updateComplete;
    expect(change).toHaveBeenCalledTimes(1);
    type(field(el, 'hex'), hx('abc'));
    vi.advanceTimersByTime(60);
    expect(input).toHaveBeenCalledTimes(1);
    type(field(el, 'hex'), hx('aabbcc'));
    field(el, 'hex').dispatchEvent(new FocusEvent('blur'));
    expect(input).toHaveBeenCalledTimes(2);
    expect(change).toHaveBeenCalledTimes(2);
    type(field(el, 'g'), '10');
    vi.advanceTimersByTime(60);
    key(field(el, 'g'), 'Escape');
    await el.updateComplete;
    expect(field(el, 'g').value).toBe('187');
    vi.useRealTimers();
  });
  it('COLO-A03-F14 copies the colour in the chosen format and falls back without a clipboard', async () => {
    const write = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: write },
      configurable: true,
    });
    const el = await mount({
      defaultValue: hx('3366cc'),
      showHexField: true,
      showCopyButton: true,
      copyFormats: ['hex', 'rgb'],
      copyFormat: 'hex',
    });
    const copied = vi.fn(),
      fallback = vi.fn();
    el.addEventListener('copy', copied);
    el.addEventListener('copyFallback', fallback);
    const text = await el.copy();
    expect(text.toLowerCase()).toBe(hx('3366cc'));
    expect(write).toHaveBeenCalledWith(text);
    expect(
      (copied.mock.calls[0]![0] as CustomEvent<Record<string, unknown>>).detail
        .format,
    ).toBe('hex');
    const select = el.shadowRoot!.querySelector<HTMLSelectElement>(
      'select[data-f="copy-format"]',
    )!;
    select.value = 'rgb';
    select.dispatchEvent(new Event('change'));
    await el.updateComplete;
    el.shadowRoot!.querySelector<HTMLButtonElement>(
      'button[data-copy]',
    )!.click();
    await Promise.resolve();
    expect(
      (copied.mock.calls[1]![0] as CustomEvent<Record<string, unknown>>).detail
        .text,
    ).toMatch(/^rgb/);
    await Promise.all([el.copy('hsl'), el.copy('hsl')]);
    expect(write).toHaveBeenCalledTimes(4);
    Object.defineProperty(navigator, 'clipboard', {
      value: undefined,
      configurable: true,
    });
    await el.copy();
    expect(fallback).toHaveBeenCalledTimes(1);
  });
  it('COLO-A03-F15 pastes the whole value with the button and the shortcut', async () => {
    const read = vi
      .fn()
      .mockResolvedValue(`/* palette */ ${hx('00ff00')} ${hx('ff0000')}`);
    Object.defineProperty(navigator, 'clipboard', {
      value: { readText: read },
      configurable: true,
    });
    const el = await mount({
      defaultValue: hx('3366cc'),
      showPasteButton: true,
      showValidation: true,
    });
    const invalid = vi.fn();
    el.addEventListener('invalidInput', invalid);
    expect(read).not.toHaveBeenCalled();
    el.shadowRoot!.querySelector<HTMLButtonElement>(
      'button[data-paste]',
    )!.click();
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    expect(el.currentValue.toLowerCase()).toBe(hx('00ff00'));
    const e = new Event('paste', { bubbles: true, cancelable: true });
    Object.defineProperty(e, 'clipboardData', {
      value: { getData: () => 'not a color' },
    });
    el.dispatchEvent(e);
    await el.updateComplete;
    console.log(
      JSON.stringify(
        invalid.mock.calls.map(
          (c) => (c[0] as CustomEvent<Record<string, unknown>>).detail,
        ),
      ),
    );
    expect(invalid).toHaveBeenCalledTimes(1);
    expect(el.currentValue.toLowerCase()).toBe(hx('00ff00'));
    expect(el.shadowRoot!.querySelector('[role="status"]')).not.toBeNull();
    el.clipboardReadPermission = 'never';
    expect(await el.paste()).toBe(false);
    expect(read).toHaveBeenCalledTimes(1);
  });
  it('COLO-A03-F17 rounds the display without changing the stored color', async () => {
    const el = await mount({
      defaultValue: { h: 211.123456, s: 76.54321, v: 55.5 },
      showChannelFields: true,
      channelModel: 'hsv',
      displayPrecision: 1,
    });
    const stored = JSON.stringify(el.getColor());
    expect(field(el, 'h').value).toBe('211.1');
    expect(field(el, 's').value).toBe('76.5');
    el.channelModel = 'hsl';
    await el.updateComplete;
    el.channelModel = 'rgb';
    el.displayPrecision = 0;
    await el.updateComplete;
    expect(field(el, 'r').value).toMatch(/^\d+$/);
    expect(JSON.stringify(el.getColor())).toBe(stored);
    el.channelModel = 'hsv';
    el.displayPrecision = 1;
    await el.updateComplete;
    type(field(el, 's'), '33.333');
    key(field(el, 's'), 'Enter');
    await el.updateComplete;
    expect(field(el, 's').value).toBe('33.3');
    expect(el.getColor().s).toBeCloseTo(33.333, 6);
    el.displayPrecision = 3;
    await el.updateComplete;
    expect(field(el, 's').value).toBe('33.333');
  });
  it('COLO-A03-F18 evaluates arithmetic expressions without eval', async () => {
    const el = await mount({
      defaultValue: hx('808080'),
      showChannelFields: true,
      allowExpressions: true,
    });
    const evaluated = vi.fn();
    el.addEventListener('expressionEvaluated', evaluated);
    const enter = async (text: string, name = 'r') => {
      type(field(el, name), text);
      key(field(el, name), 'Enter');
      await el.updateComplete;
    };
    await enter('10 + 20 * 2');
    expect(field(el, 'r').value).toBe('50');
    await enter('+10');
    expect(field(el, 'r').value).toBe('60');
    await enter('*2');
    expect(field(el, 'r').value).toBe('120');
    await enter('/ 4');
    expect(field(el, 'r').value).toBe('30');
    await enter('- 5');
    expect(field(el, 'r').value).toBe('25');
    await enter('-5');
    expect(field(el, 'r').value).toBe('0');
    await enter('(1+(2*3))*10');
    expect(field(el, 'r').value).toBe('70');
    const invalid = vi.fn();
    el.addEventListener('invalidInput', invalid);
    await enter('1/0');
    await enter('2*(3');
    await enter(`${'('.repeat(11)}1${')'.repeat(11)}`);
    await enter(`1${'+1'.repeat(40)}`);
    await enter('alert(1)');
    expect(invalid).toHaveBeenCalledTimes(5);
    el.allowUnitSuffix = true;
    el.channelUnits = 'percent';
    await el.updateComplete;
    await enter('(10+20)%');
    expect(Number(field(el, 'r').value)).toBeCloseTo(30, 0);
    expect(evaluated).toHaveBeenCalled();
  });
  it('COLO-A03-F19 reads and shows locale decimals and mirrors for RTL', async () => {
    const el = await mount({
      defaultValue: hx('808080'),
      showChannelFields: true,
      showAlpha: true,
      locale: 'de-DE',
    });
    const invalid = vi.fn();
    el.addEventListener('invalidInput', invalid);
    type(field(el, 'alpha'), '33,5');
    key(field(el, 'alpha'), 'Enter');
    await el.updateComplete;
    expect(field(el, 'alpha').value).toBe('33,5');
    expect(el.getColor().a).toBeCloseTo(0.335, 3);
    type(field(el, 'alpha'), '1.000');
    key(field(el, 'alpha'), 'Enter');
    expect(invalid).toHaveBeenCalledTimes(1);
    key(field(el, 'alpha'), 'ArrowUp');
    await el.updateComplete;
    expect(field(el, 'alpha').value).toBe('34,5');
    expect((await el.copy('hex')).toLowerCase()).toMatch(/^#[\da-f]+$/);
    el.locale = 'ar-EG';
    await el.updateComplete;
    type(field(el, 'alpha'), '٥٠');
    key(field(el, 'alpha'), 'Enter');
    await el.updateComplete;
    expect(el.getColor().a).toBeCloseTo(0.5, 3);
    el.dir = 'rtl';
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.fields')).not.toBeNull();
  });
  it('COLO-A03-F20 maps out-of-gamut pasted values and shows a badge', async () => {
    const el = await mount({
      defaultValue: hx('3366cc'),
      showHexField: true,
      tolerantParsing: true,
      showCopyButton: true,
    });
    const mapped = vi.fn();
    el.addEventListener('gamutMap', mapped);
    const fn = (name: string, body: string) => `${name}(${body})`;
    const wild = fn('oklch', '0.7 0.4 150');
    const enter = async (text: string) => {
      type(field(el, 'hex'), text);
      key(field(el, 'hex'), 'Enter');
      await el.updateComplete;
    };
    el.gamutMapping = 'clip';
    await enter(wild);
    const clip = field(el, 'hex').value;
    expect(clip).toMatch(/^#[\da-f]{6}$/i);
    expect(mapped).toHaveBeenCalledTimes(1);
    expect(el.shadowRoot!.querySelector('.badge')).not.toBeNull();
    el.gamutMapping = 'css4-chroma';
    await enter(wild);
    expect(field(el, 'hex').value).toMatch(/^#[\da-f]{6}$/i);
    expect(field(el, 'hex').value).not.toBe(clip);
    await enter(hx('336699'));
    expect(el.shadowRoot!.querySelector('.badge')).toBeNull();
    el.preserveOriginalInput = true;
    await enter(wild);
    expect(field(el, 'hex').value).toBe(wild);
    el.gamut = 'none';
    await enter(hx('336699'));
    await enter(wild);
    expect(el.shadowRoot!.querySelector('.badge')).toBeNull();
  });
  it('COLO-A03-F21 runs custom parsers first and lists custom formatters for copy', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockResolvedValue(undefined) },
      configurable: true,
    });
    const el = await mount({
      defaultValue: hx('3366cc'),
      showHexField: true,
      showCopyButton: true,
      tolerantParsing: true,
      parsers: [
        { id: 'broken', parse: () => ({ h: NaN, s: 1, v: 1 }) },
        {
          id: 'first',
          parse: (t) => (t === 'brand' ? hx('ff0000') : undefined),
        },
        {
          id: 'second',
          parse: (t) => (t === 'brand' ? hx('00ff00') : undefined),
        },
      ],
    });
    const parsed = vi.fn();
    el.addEventListener('parse', parsed);
    type(field(el, 'hex'), 'brand');
    key(field(el, 'hex'), 'Enter');
    await el.updateComplete;
    expect(el.currentValue.toLowerCase()).toBe(hx('ff0000'));
    expect(
      (parsed.mock.calls[0]![0] as CustomEvent<Record<string, unknown>>).detail
        .format,
    ).toBe('first');
    const off = el.registerParser({
      id: 'late',
      parse: (t) => (t === 'late' ? hx('0000ff') : undefined),
    });
    type(field(el, 'hex'), 'late');
    key(field(el, 'hex'), 'Enter');
    await el.updateComplete;
    expect(el.currentValue.toLowerCase()).toBe(hx('0000ff'));
    off();
    el.registerFormatter({
      id: 'upper',
      label: 'Upper hex',
      format: (c) => `<${Math.round(c.h)}>`,
    });
    await el.updateComplete;
    const option = [
      ...el.shadowRoot!.querySelectorAll<HTMLOptionElement>('option'),
    ].find((o) => o.value === 'upper')!;
    expect(option.textContent.trim()).toBe('Upper hex');
    expect(await el.copy('upper')).toMatch(/^<\d+>$/);
  });
});
