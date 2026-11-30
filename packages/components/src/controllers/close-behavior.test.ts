import { afterEach, expect, test, vi } from 'vitest';
import { defineWarElement, WarElement } from '../index.js';
import {
  CloseBehaviorController,
  type CloseBehaviorSettings,
} from './close-behavior.js';

class CloseFixture extends WarElement {}
defineWarElement('close-behavior-fixture', CloseFixture);

afterEach(() => document.body.replaceChildren());

function setup(
  settings: Partial<CloseBehaviorSettings> = {},
  query = '',
) {
  const host = new CloseFixture();
  const backdrop = document.createElement('div');
  const panel = document.createElement('div');
  const input = document.createElement('input');
  panel.append(input);
  backdrop.append(panel);
  host.append(backdrop);
  document.body.append(host);
  const state = { open: true, query };
  const close = vi.fn(() => {
    state.open = false;
  });
  const controller = new CloseBehaviorController(host, {
    isOpen: () => state.open,
    close,
    backdrop: () => backdrop,
    settings: () => settings,
    query: () => state.query,
    clearQuery: () => {
      state.query = '';
    },
  });
  return { host, backdrop, panel, input, state, close, controller };
}

function fire(target: EventTarget, type: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent(type, {
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

test('Escape closes with reason "escape" and can be disabled', () => {
  const on = setup();
  fire(on.input, 'keydown', { key: 'Escape' });
  expect(on.close).toHaveBeenCalledWith('escape');
  document.body.replaceChildren();

  const off = setup({ closeOnEscape: false });
  fire(off.input, 'keydown', { key: 'Escape' });
  expect(off.close).not.toHaveBeenCalled();
  expect(off.controller.closeButtonVisible).toBe(true);
});

test('Escape first clears a non-empty query when escapeClearsQuery is set', () => {
  const { input, close, state } = setup({ escapeClearsQuery: true }, 'abc');
  fire(input, 'keydown', { key: 'Escape' });
  expect(state.query).toBe('');
  expect(close).not.toHaveBeenCalled();
  fire(input, 'keydown', { key: 'Escape' });
  expect(close).toHaveBeenCalledWith('escape');
});

test('an Escape already handled by an inner popup does not close the palette', () => {
  const { input, close } = setup();
  input.addEventListener('keydown', (event) => event.preventDefault());
  fire(input, 'keydown', { key: 'Escape' });
  expect(close).not.toHaveBeenCalled();
});

test('a backdrop click needs pointerdown and pointerup on the backdrop', () => {
  const { backdrop, panel, close } = setup();
  fire(panel, 'pointerdown');
  fire(backdrop, 'pointerup');
  expect(close).not.toHaveBeenCalled();
  fire(backdrop, 'pointerdown');
  fire(panel, 'pointerup');
  expect(close).not.toHaveBeenCalled();
  fire(backdrop, 'pointerdown');
  fire(backdrop, 'pointerup');
  expect(close).toHaveBeenCalledWith('backdrop');
});

test('backdrop click does nothing when disabled', () => {
  const { backdrop, close } = setup({ closeOnBackdropClick: false });
  fire(backdrop, 'pointerdown');
  fire(backdrop, 'pointerup');
  expect(close).not.toHaveBeenCalled();
});

test('window blur closes only when closeOnBlur is enabled', () => {
  const off = setup();
  window.dispatchEvent(new Event('blur'));
  expect(off.close).not.toHaveBeenCalled();
  document.body.replaceChildren();

  const on = setup({ closeOnBlur: true });
  window.dispatchEvent(new Event('blur'));
  expect(on.close).toHaveBeenCalledWith('blur');
});

test('select, button and api closes report their reasons', () => {
  const selected = setup();
  expect(selected.controller.selectCommand()).toBe(true);
  expect(selected.close).toHaveBeenCalledWith('select');
  expect(selected.controller.requestClose('api')).toBe(false);
  document.body.replaceChildren();

  const kept = setup({ closeOnSelect: false });
  expect(kept.controller.selectCommand()).toBe(false);
  expect(kept.controller.pressCloseButton()).toBe(true);
  expect(kept.close).toHaveBeenCalledWith('button');
  expect(kept.controller.closeButtonVisible).toBe(false);
});

test('removing the host stops listening', () => {
  const { host, input, close } = setup();
  host.remove();
  fire(input, 'keydown', { key: 'Escape' });
  window.dispatchEvent(new Event('blur'));
  expect(close).not.toHaveBeenCalled();
});