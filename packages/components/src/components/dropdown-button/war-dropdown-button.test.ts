import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  renderWarDropdownButtonSsr,
  warDropdownButtonDriver,
  type WarDropdownButton,
} from './war-dropdown-button.js';

const items = [
  { id: 'a', label: 'Alpha' },
  { id: 'b', label: 'Beta' },
  { id: 'c', label: 'Gone', hidden: true },
];

async function create(props: Partial<WarDropdownButton> = {}) {
  const el = document.createElement('war-dropdown-button') as WarDropdownButton;
  Object.assign(el, {
    label: 'Actions',
    items,
    transition: 'none',
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const part = (el: Element, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`);

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

describe('WarDropdownButton', () => {
  it('is one menu button until split is set', async () => {
    const el = await create();
    expect(part(el, 'primary-button')).toBeNull();
    el.split = true;
    await el.updateComplete;
    expect(part(el, 'primary-button')).not.toBeNull();
  });

  it('leaves hidden and ruled-out entries out', async () => {
    const driver = warDropdownButtonDriver(
      await create({ itemRule: (item) => item.id !== 'b' }),
    );
    await driver.open();
    expect(driver.labels()).toEqual(['Alpha']);
  });

  it('runs itemAction and reports failures', async () => {
    const itemAction = vi.fn(() => Promise.reject(new Error('no')));
    const el = await create({ itemAction });
    const errors = vi.fn();
    el.addEventListener('war-action-error', errors);
    await el.activateItem('a');
    expect(itemAction).toHaveBeenCalledOnce();
    expect(errors).toHaveBeenCalledOnce();
    expect(el.busy).toBe(false);
  });

  it('remembers the chosen entry of a split button', async () => {
    const el = await create({ split: true, rememberChoice: true });
    await el.activateItem('b');
    el.remove();
    const again = await create({ split: true, rememberChoice: true });
    expect(part(again, 'primary-button')!.textContent).toContain('Beta');
    again.forgetChoice();
    expect(again.selectedItemId).toBe('');
  });

  it('formats counts, amounts and plural summaries for the locale', async () => {
    const el = await create({
      multiple: true,
      items: [{ id: 'a', label: 'A', amount: 2.5, currency: 'EUR' } as never],
      pluralMessages: { one: '{count} item', other: '{count} items' },
    });
    el.lang = 'de';
    await el.activateItem('a');
    await el.show();
    expect(part(el, 'meta')!.textContent).toContain('2,50');
    expect(part(el, 'text')!.textContent).toBe('1 item');
  });

  it('adapts foreign records and updates one entry', async () => {
    const el = await create({
      items: undefined,
      rawItems: [{ code: 1, name: 'One' }],
      adapter: (raw) => {
        const record = raw as { code: number; name: string };
        return { id: String(record.code), label: record.name };
      },
    });
    const driver = warDropdownButtonDriver(el);
    await driver.open();
    expect(driver.labels()).toEqual(['One']);
    el.rawItems = undefined;
    el.items = items;
    el.updateItem('a', { label: 'Changed' });
    await el.updateComplete;
    expect(driver.labels()[0]).toBe('Changed');
  });

  it('names an icon-only button with the label', async () => {
    const el = await create({ iconOnly: true, primaryIcon: '⋯' });
    expect(part(el, 'trigger-button')!.getAttribute('aria-label')).toBe(
      'Actions',
    );
  });

  it('escapes server markup', () => {
    expect(
      renderWarDropdownButtonSsr('<x>', [{ id: 'a', label: '"q"' }]),
    ).toContain('label="&lt;x&gt;"');
  });

  it('registers under another prefix', () => {
    const tag =
      document.createElement('div').ownerDocument.defaultView!.customElements;
    expect(
      (
        customElements.get('war-dropdown-button') as typeof WarDropdownButton
      ).registerAs('acme', tag),
    ).toBe('acme-dropdown-button');
  });
});
