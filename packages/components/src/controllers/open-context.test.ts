import { LitElement } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';
import { OpenContextController, OpenSource } from './open-context.js';

class OpenContextTestHost extends LitElement {}
customElements.define('open-context-test-host', OpenContextTestHost);

function setup(persist?: () => boolean) {
  const host = new OpenContextTestHost();
  const controller = new OpenContextController(host, { persist });
  document.body.append(host);
  return { host, controller };
}

afterEach(() => {
  document.body.replaceChildren();
});

describe('OpenContextController', () => {
  it('defaults the source to api and has no context while closed', () => {
    const { controller } = setup();
    expect(controller.getOpenContext()).toBeUndefined();
    expect(controller.beginOpen()).toBe(true);
    expect(controller.getOpenContext()).toEqual({ source: 'api' });
  });

  it('exposes the context inside war-before-open', () => {
    const { host, controller } = setup();
    let seen: unknown;
    host.addEventListener('war-before-open', (event) => {
      seen = {
        detail: (event as CustomEvent).detail,
        current: controller.getOpenContext(),
      };
    });
    controller.beginOpen({
      source: OpenSource.Hotkey,
      keys: 'Mod+K',
    });
    expect(seen).toEqual({
      detail: { source: 'hotkey', keys: 'Mod+K' },
      current: { source: 'hotkey', keys: 'Mod+K' },
    });
  });

  it('records trigger context such as a row id', () => {
    const { controller } = setup();
    controller.beginOpen({ source: OpenSource.Trigger, context: { rowId: 3 } });
    expect(controller.getOpenContext()).toEqual({
      source: 'trigger',
      context: { rowId: 3 },
    });
  });

  it('replaces the context when opened again while open', () => {
    const { controller } = setup();
    controller.beginOpen({ source: OpenSource.Trigger, context: { rowId: 1 } });
    controller.beginOpen({ source: OpenSource.Trigger, context: { rowId: 2 } });
    expect(controller.getOpenContext()?.context).toEqual({ rowId: 2 });
  });

  it('restores the previous context when beforeOpen is cancelled', () => {
    const { host, controller } = setup();
    controller.beginOpen({ context: { rowId: 1 } });
    host.addEventListener('war-before-open', (event) => event.preventDefault());
    expect(controller.beginOpen({ context: { rowId: 2 } })).toBe(false);
    expect(controller.getOpenContext()?.context).toEqual({ rowId: 1 });
  });

  it('clears on close unless the persistence policy keeps it', () => {
    const cleared = setup(() => false);
    cleared.controller.beginOpen({ context: { rowId: 1 } });
    cleared.controller.endOpen();
    expect(cleared.controller.getOpenContext()).toBeUndefined();

    const kept = setup(() => true);
    kept.controller.beginOpen({ context: { rowId: 1 } });
    kept.controller.endOpen();
    expect(kept.controller.getOpenContext()?.context).toEqual({ rowId: 1 });
    kept.controller.clear();
    expect(kept.controller.getOpenContext()).toBeUndefined();
  });

  it('keeps non-serialisable values by reference', () => {
    const { controller } = setup();
    const callback = (): number => 1;
    controller.beginOpen({ context: { callback } });
    expect(controller.getOpenContext()?.context?.['callback']).toBe(callback);
  });
});