import { afterEach, describe, expect, it } from 'vitest';
import { FocusTrapController } from './focus-trap.js';
import { type ControllerHost } from './focus-utils.js';

function makeHost(): ControllerHost {
  const host = document.createElement('div') as unknown as ControllerHost;
  Object.assign(host, {
    addController: () => undefined,
    removeController: () => undefined,
    requestUpdate: () => undefined,
    updateComplete: Promise.resolve(true),
  });
  document.body.append(host);
  return host;
}

function button(label: string, parent: HTMLElement): HTMLButtonElement {
  const element = document.createElement('button');
  element.textContent = label;
  parent.append(element);
  return element;
}

function tab(shiftKey = false): void {
  document.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Tab',
      shiftKey,
      bubbles: true,
      cancelable: true,
    }),
  );
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('FocusTrapController', () => {
  function setup() {
    const host = makeHost();
    const outside = button('outside', document.body);
    const first = button('first', host);
    const second = button('second', host);
    const items: HTMLElement[] = [first, second];
    const trap = new FocusTrapController(host, () => items);
    return { host, outside, first, second, items, trap };
  }

  it('wraps Tab and Shift+Tab inside the items', () => {
    const { first, second, trap } = setup();
    trap.activate();
    expect(document.activeElement).toBe(first);
    tab(true);
    expect(document.activeElement).toBe(second);
    tab();
    expect(document.activeElement).toBe(first);
  });

  it('returns focus to the last focused inner element after an escape', () => {
    const { outside, second, trap } = setup();
    trap.activate();
    second.focus();
    outside.focus();
    expect(document.activeElement).toBe(second);
  });

  it('includes dynamically added elements', () => {
    const { host, items, second, trap } = setup();
    trap.activate();
    const added = button('added', host);
    items.push(added);
    second.focus();
    tab();
    expect(document.activeElement).toBe(added);
  });

  it('skips elements with tabindex=-1', () => {
    const { first, second, items, trap } = setup();
    items.splice(1, 0, Object.assign(button('skipped', first.parentElement!), { tabIndex: -1 }));
    trap.activate();
    tab();
    expect(document.activeElement).toBe(second);
  });

  it('releases the trap on deactivate', () => {
    const { outside, trap } = setup();
    trap.activate();
    trap.deactivate();
    outside.focus();
    expect(document.activeElement).toBe(outside);
  });

  it('lets only the innermost of nested traps act', () => {
    const { first, trap } = setup();
    const innerHost = makeHost();
    const inner = button('inner', innerHost);
    const innerTrap = new FocusTrapController(innerHost, () => [inner]);
    trap.activate();
    innerTrap.activate();
    expect(document.activeElement).toBe(inner);
    first.focus();
    expect(document.activeElement).toBe(inner);
    innerTrap.deactivate();
    first.focus();
    expect(document.activeElement).toBe(first);
  });
});
