import { afterEach, expect, test, vi } from 'vitest';
import { defineWarElement, WarElement } from '../index.js';
import {
  GlobalHotkeyController,
  isEditableTarget,
  type GlobalHotkeyOptions,
} from './global-hotkey.js';

class HotkeyFixture extends WarElement {}
defineWarElement('hotkey-fixture', HotkeyFixture);

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

function setup(options: Partial<GlobalHotkeyOptions> = {}) {
  const host = new HotkeyFixture();
  const onHotkey = vi.fn();
  const onIgnored = vi.fn();
  const controller = new GlobalHotkeyController(host, {
    hotkeys: ['Mod+K', '/'],
    onHotkey,
    onIgnored,
    platform: 'Linux',
    ...options,
  });
  document.body.append(host);
  return { host, controller, onHotkey, onIgnored };
}

function press(target: EventTarget, init: KeyboardEventInit) {
  const event = new KeyboardEvent('keydown', {
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

function field(tag: 'input' | 'textarea' | 'select' | 'div') {
  const element = document.createElement(tag);
  document.body.append(element);
  return element;
}

test('a bare "/" on plain content fires and suppresses the character', () => {
  const { onHotkey } = setup();
  const event = press(document.body, { key: '/' });
  expect(onHotkey).toHaveBeenCalledWith('/', event);
  expect(event.defaultPrevented).toBe(true);
});

test('bare keys are ignored in editable targets by default', () => {
  const { onHotkey, onIgnored } = setup();
  for (const tag of ['input', 'textarea', 'select'] as const) {
    const event = press(field(tag), { key: '/' });
    expect(event.defaultPrevented).toBe(false);
  }
  const editable = field('div');
  editable.setAttribute('contenteditable', 'true');
  press(editable, { key: '/' });
  expect(onHotkey).not.toHaveBeenCalled();
  expect(onIgnored).toHaveBeenCalledTimes(4);
  expect(onIgnored.mock.calls[0]?.[0]).toBe('editable');
});

test('chords with modifiers still fire from editable targets', () => {
  const { onHotkey } = setup();
  press(field('input'), { key: 'k', ctrlKey: true });
  expect(onHotkey).toHaveBeenCalledWith('Mod+K', expect.any(KeyboardEvent));
});

test('ignoreInEditable can be turned off and the custom selector is respected', () => {
  const { controller, onHotkey } = setup();
  const input = field('input');
  controller.ignoreInEditable = false;
  press(input, { key: '/' });
  expect(onHotkey).toHaveBeenCalledTimes(1);

  controller.ignoreInEditable = true;
  const region = field('div');
  region.className = 'no-hotkeys';
  const button = document.createElement('button');
  region.append(button);
  press(button, { key: '/' });
  expect(onHotkey).toHaveBeenCalledTimes(2);
  controller.ignoreSelector = '.no-hotkeys';
  press(button, { key: '/' });
  expect(onHotkey).toHaveBeenCalledTimes(2);
});

test('a "/" that needs Shift on the layout still fires, but Ctrl+"/" does not', () => {
  const { onHotkey } = setup();
  press(document.body, { key: '/', shiftKey: true });
  expect(onHotkey).toHaveBeenCalledTimes(1);
  press(document.body, { key: '/', ctrlKey: true });
  expect(onHotkey).toHaveBeenCalledTimes(1);
});

test('isEditableTarget handles read-only, non-text inputs and shadow DOM', () => {
  const readonly = document.createElement('input');
  readonly.readOnly = true;
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  expect(isEditableTarget(readonly)).toBe(false);
  expect(isEditableTarget(checkbox)).toBe(false);
  expect(isEditableTarget(null)).toBe(false);
  expect(isEditableTarget(field('input'))).toBe(true);

  const nested = document.createElement('div');
  nested.setAttribute('contenteditable', 'false');
  expect(isEditableTarget(nested)).toBe(false);

  const { onHotkey } = setup();
  const shadowHost = field('div');
  const input = document.createElement('input');
  shadowHost.attachShadow({ mode: 'open' }).append(input);
  press(input, { key: '/' });
  expect(onHotkey).not.toHaveBeenCalled();
});

test('disabling hotkeys ignores them without preventing default', () => {
  const { controller, onHotkey, onIgnored } = setup();
  controller.setHotkeysEnabled(false);
  expect(controller.hotkeysEnabled).toBe(false);
  const event = press(document.body, { key: 'k', ctrlKey: true });
  expect(event.defaultPrevented).toBe(false);
  expect(onHotkey).not.toHaveBeenCalled();
  expect(onIgnored).toHaveBeenCalledWith('disabled', event);
  controller.setHotkeysEnabled(true);
  press(document.body, { key: 'k', ctrlKey: true });
  expect(onHotkey).toHaveBeenCalledTimes(1);
});

test('IME composition never triggers a hotkey', () => {
  const { onHotkey, onIgnored } = setup();
  const composing = press(document.body, {
    key: 'k',
    ctrlKey: true,
    isComposing: true,
  });
  expect(composing.defaultPrevented).toBe(false);

  const legacy = new KeyboardEvent('keydown', {
    key: 'k',
    ctrlKey: true,
    bubbles: true,
    cancelable: true,
  });
  Object.defineProperty(legacy, 'keyCode', { value: 229 });
  document.body.dispatchEvent(legacy);
  expect(legacy.defaultPrevented).toBe(false);

  expect(onHotkey).not.toHaveBeenCalled();
  expect(onIgnored.mock.calls.map(([reason]) => reason)).toEqual([
    'composing',
    'composing',
  ]);
});

test('a filter returning false ignores the hotkey; a throwing filter allows it', () => {
  const { controller, onHotkey, onIgnored } = setup({
    hotkeyFilter: () => false,
  });
  const blocked = press(document.body, { key: 'k', ctrlKey: true });
  expect(blocked.defaultPrevented).toBe(false);
  expect(onIgnored.mock.calls[0]?.[0]).toBe('filtered');

  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  controller.hotkeyFilter = () => {
    throw new Error('boom');
  };
  press(document.body, { key: 'k', ctrlKey: true });
  expect(onHotkey).toHaveBeenCalledTimes(1);
  expect(warn).toHaveBeenCalledOnce();
});

test('removing the host stops listening', () => {
  const { host, onHotkey } = setup();
  host.remove();
  press(document.body, { key: '/' });
  expect(onHotkey).not.toHaveBeenCalled();
});