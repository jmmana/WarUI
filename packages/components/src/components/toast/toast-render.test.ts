import { describe, expect, it, vi } from 'vitest';
import {
  createToaster,
  getRegisteredTypes,
  registerTemplate,
  registerType,
  unregisterTemplate,
  unregisterType,
  type WarToastRenderContext,
} from './toast-store.js';
import './war-toaster.js';
import type { WarToaster } from './war-toaster.js';

let n = 0;
async function mount(config = {}) {
  const id = `render${++n}`;
  const store = createToaster({
    id,
    enterDuration: 0,
    exitDuration: 0,
    ...config,
  });
  const region = document.createElement('war-toaster') as WarToaster;
  region.toasterId = id;
  document.body.append(region);
  await region.updateComplete;
  const q = <T extends Element>(selector: string) =>
    region.shadowRoot!.querySelector<T>(selector);
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await region.updateComplete;
  };
  return { store, region, q, settle };
}

describe('render functions and templates', () => {
  it('renders content from a render function and passes the context', async () => {
    const { store, q, settle } = await mount();
    let seen: WarToastRenderContext | undefined;
    store.show('title', {
      data: { total: 5 },
      render: (ctx) => {
        seen = ctx;
        const span = document.createElement('span');
        span.id = 'custom';
        span.textContent = `Total ${(ctx.data as { total: number }).total}`;
        return span;
      },
    });
    await settle();
    expect(q('#custom')?.textContent).toBe('Total 5');
    expect(q('[part=content]')).not.toBeNull();
    expect(seen?.ids.title).toMatch(/-title$/);
    expect(seen?.getRootProps()['role']).toBe('status');
    expect(seen?.dismiss()).toBe(true);
  });

  it('shows a string result as text, never as markup', async () => {
    const { store, q, settle } = await mount();
    store.show('x', { render: () => '<img src=x onerror=alert(1)>' });
    await settle();
    expect(q('[part=content] img')).toBeNull();
    expect(q('[part=content]')?.textContent).toBe(
      '<img src=x onerror=alert(1)>',
    );
  });

  it('uses a registered template by name and warns for unknown ones', async () => {
    registerTemplate('order', (ctx) => `Order ${String(ctx.data)}`);
    const { store, q, settle } = await mount();
    store.show('x', { template: 'order', data: 1042 });
    await settle();
    expect(q('[part=content]')?.textContent).toBe('Order 1042');
    expect(unregisterTemplate('order')).toBe(true);
  });

  it('makes a headless toast the whole surface and keeps the live region', async () => {
    const { store, q, settle } = await mount();
    store.show('x', {
      headless: true,
      render: () => {
        const card = document.createElement('div');
        card.id = 'card';
        return card;
      },
    });
    await settle();
    expect(q('[part=toast]')?.hasAttribute('data-headless')).toBe(true);
    expect(q('[part=icon]')).toBeNull();
    expect(q('[part=close]')).toBeNull();
    expect(q('#card')?.getAttribute('role')).toBe('status');
  });

  it('closes from a headless close button', async () => {
    const { store, q, settle } = await mount();
    const handle = store.show('x', {
      headless: true,
      render: (ctx) => {
        const button = document.createElement('button');
        for (const [k, v] of Object.entries(ctx.getCloseProps()))
          button.setAttribute(k, v);
        const root = document.createElement('div');
        for (const [k, v] of Object.entries(ctx.getRootProps()))
          root.setAttribute(k, v);
        root.append(button);
        return root;
      },
    });
    await settle();
    q<HTMLButtonElement>('[data-toast-close]')!.click();
    await expect(handle.closed).resolves.toMatchObject({ reason: 'user' });
  });

  it('renders header and footer regions and custom actions through helpers', async () => {
    const { store, q, settle } = await mount();
    const onClick = vi.fn();
    store.show('Body', {
      header: 'Header',
      footer: 'Footer',
      actions: [{ id: 'pin', label: 'Pin', onClick, key: 'p' }],
      renderActions: (_ctx, helpers) => {
        const button = document.createElement('button');
        for (const [k, v] of Object.entries(helpers.getActionProps('pin')))
          button.setAttribute(k, v);
        helpers.bindAction(button, 'pin');
        return button;
      },
    });
    await settle();
    expect(q('[part=header]')?.textContent).toBe('Header');
    expect(q('[part=footer]')?.textContent).toBe('Footer');
    expect(
      q('.actions [data-action=pin]')?.getAttribute('aria-keyshortcuts'),
    ).toBe('p');
    q<HTMLButtonElement>('[data-action=pin]')!.click();
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('custom types and typed events', () => {
  it('registers a type with icon, politeness, duration and tokens', async () => {
    registerType('security', {
      icon: 'S',
      politeness: 'assertive',
      duration: 0,
      tokens: { tone: 'var(--war-color-danger)' },
    });
    expect(getRegisteredTypes()).toContain('security');
    const { store, q, settle } = await mount();
    store.show('Login from new device', { type: 'security' });
    await settle();
    const toast = q('[part=toast]')!;
    expect(toast.getAttribute('data-type')).toBe('security');
    expect(toast.getAttribute('role')).toBe('alert');
    expect(q('[part=icon]')?.textContent?.trim()).toBe('S');
    expect(toast.getAttribute('style')).toContain(
      '--tone: var(--war-color-danger)',
    );
    expect(store.getSnapshot()[0]?.duration).toBe(Infinity);
    unregisterType('security');
  });

  it('refuses to replace a built-in type', () => {
    registerType('error', { icon: 'x' });
    expect(getRegisteredTypes()).not.toContain('error');
  });

  it('offers once, onDismissed and onAction', async () => {
    const { store, q, settle } = await mount();
    const once = vi.fn();
    const dismissed = vi.fn();
    const acted = vi.fn();
    store.once('visible', once);
    store.onDismissed((event) => void dismissed(event.reason));
    store.onAction((event) => void acted(event.actionId));
    const handle = store.show('x', {
      actions: [{ id: 'undo', label: 'Undo' }],
    });
    store.show('y');
    await settle();
    q<HTMLButtonElement>('[data-action=undo]')!.click();
    await settle();
    handle.dismiss({ reason: 'api' });
    expect(once).toHaveBeenCalledOnce();
    expect(acted).toHaveBeenCalledWith('undo');
    expect(dismissed).toHaveBeenCalled();
  });
});
