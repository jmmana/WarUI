import { afterEach, describe, expect, it, vi } from 'vitest';
import { type ControllerHost } from './focus-utils.js';
import { MountController, type MountOptions } from './mount-controller.js';

afterEach(() => {
  document.body.innerHTML = '';
});

function fakeHost(): ControllerHost {
  const element = document.createElement('div');
  Object.assign(element, {
    addController: () => undefined,
    requestUpdate: () => undefined,
  });
  return element as unknown as ControllerHost;
}

function create(): HTMLElement {
  const root = document.createElement('div');
  root.className = 'palette';
  root.append(document.createElement('input'));
  return root;
}

function make(options: Partial<MountOptions> = {}): MountController {
  return new MountController(fakeHost(), { create, ...options });
}

describe('MountController', () => {
  it('creates the DOM on first show in lazy mode and removes it on hide', () => {
    const mount = make();
    mount.hostConnected();
    expect(document.querySelector('.palette')).toBeNull();
    const root = mount.show();
    expect(root?.isConnected).toBe(true);
    expect(root?.hasAttribute('hidden')).toBe(false);
    mount.hide();
    expect(document.querySelector('.palette')).toBeNull();
    expect(mount.isMounted).toBe(false);
  });

  it('mounts eagerly, hidden and inert', () => {
    const mount = make({ mode: 'eager' });
    mount.hostConnected();
    const root = document.querySelector('.palette');
    expect(root).not.toBeNull();
    expect(root?.hasAttribute('hidden')).toBe(true);
    expect(root?.hasAttribute('inert')).toBe(true);
  });

  it('keeps a closed palette hidden and inert with keepMounted', () => {
    const mount = make({ keepMounted: true });
    mount.show();
    mount.hide();
    const root = document.querySelector('.palette');
    expect(root?.hasAttribute('hidden')).toBe(true);
    expect(root?.hasAttribute('inert')).toBe(true);
    mount.show();
    expect(root?.hasAttribute('hidden')).toBe(false);
    expect(root?.hasAttribute('inert')).toBe(false);
  });

  it('renders into the configured container', () => {
    const container = document.createElement('section');
    document.body.append(container);
    const mount = make({ container: () => container });
    mount.show();
    expect(mount.root?.parentElement).toBe(container);
  });

  it('falls back to body when the container is detached', () => {
    const container = document.createElement('section');
    const mount = make({ container: () => container });
    mount.show();
    expect(mount.root?.parentElement).toBe(document.body);
  });

  it('moves to body when the container is removed while open', async () => {
    const container = document.createElement('section');
    document.body.append(container);
    const mount = make({ container: () => container });
    mount.show();
    container.remove();
    await new Promise((resolve) => setTimeout(resolve));
    expect(mount.root?.parentElement).toBe(document.body);
  });

  it('destroy() removes DOM, runs cleanups once and ignores later calls', () => {
    const mount = make({ keepMounted: true });
    const cleanup = vi.fn();
    mount.addCleanup(cleanup);
    mount.show();
    mount.destroy();
    mount.destroy();
    expect(document.querySelector('.palette')).toBeNull();
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(mount.show()).toBeUndefined();
    expect(() => mount.hide()).not.toThrow();
    expect(document.querySelector('.palette')).toBeNull();
  });

  it('survives destroy() during a pending close animation', () => {
    const mount = make({ keepMounted: true });
    mount.show();
    const finishAnimation = (): void => mount.hide();
    mount.destroy();
    expect(finishAnimation).not.toThrow();
    expect(document.querySelector('.palette')).toBeNull();
  });

  it('removes the DOM when the host disconnects', () => {
    const mount = make();
    mount.show();
    mount.hostDisconnected();
    expect(document.querySelector('.palette')).toBeNull();
  });
});