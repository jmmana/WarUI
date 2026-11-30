import { LitElement } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TriggerController, type TriggerBehavior } from './trigger.js';

class TriggerTestHost extends LitElement {}
customElements.define('trigger-test-host', TriggerTestHost);

function setup(behavior: TriggerBehavior = 'open') {
  const host = new TriggerTestHost();
  document.body.append(host);
  const state = { open: false, behavior };
  const open = vi.fn(() => {
    state.open = true;
  });
  const close = vi.fn(() => {
    state.open = false;
  });
  const controller = new TriggerController(host, {
    isOpen: () => state.open,
    open,
    close,
    controls: () => 'palette',
    behavior: () => state.behavior,
    keyShortcuts: () => 'Control+K',
  });
  return { host, state, open, close, controller };
}

function button(): HTMLButtonElement {
  const element = document.createElement('button');
  element.textContent = 'Search';
  document.body.append(element);
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('TriggerController', () => {
  it('applies ARIA state and reflects open state', () => {
    const { controller, state } = setup();
    const el = button();
    controller.registerTrigger(el);
    expect(el.getAttribute('aria-haspopup')).toBe('dialog');
    expect(el.getAttribute('aria-controls')).toBe('palette');
    expect(el.getAttribute('aria-expanded')).toBe('false');
    expect(el.getAttribute('aria-keyshortcuts')).toBe('Control+K');
    state.open = true;
    controller.sync();
    expect(el.getAttribute('aria-expanded')).toBe('true');
  });

  it('opens on click and passes the trigger', () => {
    const { controller, open } = setup();
    const el = button();
    controller.registerTrigger(el);
    el.click();
    expect(open).toHaveBeenCalledWith(el);
  });

  it('open behavior ignores clicks while open; toggle closes', () => {
    const a = setup('open');
    const elA = button();
    a.controller.registerTrigger(elA);
    elA.click();
    elA.click();
    expect(a.open).toHaveBeenCalledTimes(1);
    expect(a.close).not.toHaveBeenCalled();

    const b = setup('toggle');
    const elB = button();
    b.controller.registerTrigger(elB);
    elB.click();
    elB.click();
    expect(b.close).toHaveBeenCalledTimes(1);
  });

  it('activates non-native triggers with Enter and Space', () => {
    const { controller, open, state } = setup();
    const el = document.createElement('div');
    el.setAttribute('role', 'button');
    el.tabIndex = 0;
    document.body.append(el);
    controller.registerTrigger(el);
    const enter = new KeyboardEvent('keydown', {
      key: 'Enter',
      bubbles: true,
      cancelable: true,
    });
    el.dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(true);
    expect(open).toHaveBeenCalledTimes(1);
    state.open = false;
    el.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
    );
    expect(open).toHaveBeenCalledTimes(2);
    el.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', repeat: true }),
    );
    expect(open).toHaveBeenCalledTimes(2);
  });

  it('does not activate disabled triggers', () => {
    const { controller, open } = setup();
    const el = button();
    controller.registerTrigger(el);
    el.setAttribute('aria-disabled', 'true');
    el.click();
    expect(open).not.toHaveBeenCalled();
  });

  it('ignores duplicate registration', () => {
    const { controller, open } = setup();
    const el = button();
    controller.registerTrigger(el);
    controller.registerTrigger(el);
    el.click();
    expect(open).toHaveBeenCalledTimes(1);
  });

  it('unregister removes listeners and restores attributes', () => {
    const { controller, open } = setup();
    const el = button();
    el.setAttribute('aria-haspopup', 'menu');
    controller.registerTrigger(el);
    controller.unregisterTrigger(el);
    expect(el.getAttribute('aria-haspopup')).toBe('menu');
    expect(el.hasAttribute('aria-expanded')).toBe(false);
    expect(el.hasAttribute('aria-controls')).toBe(false);
    expect(el.hasAttribute('aria-keyshortcuts')).toBe(false);
    el.click();
    expect(open).not.toHaveBeenCalled();
  });

  it('focuses the last trigger only while it is connected', () => {
    const { controller } = setup();
    const el = button();
    controller.registerTrigger(el);
    expect(controller.focusTrigger()).toBe(false);
    el.click();
    expect(controller.focusTrigger()).toBe(true);
    expect(document.activeElement).toBe(el);
    el.remove();
    expect(controller.focusTrigger()).toBe(false);
  });

  it('declares triggers by selector and replaces earlier ones', () => {
    const { controller, open } = setup();
    const a = button();
    a.className = 'a';
    const b = button();
    b.className = 'b';
    controller.setTrigger('.a');
    controller.setTrigger('.b');
    a.click();
    expect(open).not.toHaveBeenCalled();
    b.click();
    expect(open).toHaveBeenCalledWith(b);
  });

  it('cleans up when the host disconnects', () => {
    const { controller, host, open } = setup();
    const el = button();
    controller.registerTrigger(el);
    host.remove();
    expect(el.hasAttribute('aria-expanded')).toBe(false);
    el.click();
    expect(open).not.toHaveBeenCalled();
  });
});