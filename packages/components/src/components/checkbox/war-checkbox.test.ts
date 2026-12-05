import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import { WarCheckbox, type WarCheckboxChangeDetail } from './war-checkbox.js';

async function mount(options: Record<string, unknown> = {}) {
  const checkbox = new WarCheckbox();
  Object.assign(checkbox, options);
  document.body.append(checkbox);
  await checkbox.updateComplete;
  return { checkbox, button: checkbox.shadowRoot!.querySelector('button')! };
}

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  setDevMode(false);
});

describe('WarCheckbox A01', () => {
  it('CHEC-A01-F01 keeps binary property, value and ARIA state synchronized', async () => {
    const { checkbox, button } = await mount({
      label: 'Email updates',
      value: 'email',
    });
    expect(checkbox.checked).toBe(false);
    expect(button.getAttribute('aria-checked')).toBe('false');
    const changes: WarCheckboxChangeDetail[] = [];
    checkbox.addEventListener('war-change', (event) =>
      changes.push((event as CustomEvent<WarCheckboxChangeDetail>).detail),
    );
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    await checkbox.updateComplete;
    expect(checkbox.checked).toBe(true);
    expect(checkbox.value).toBe('email');
    expect(button.getAttribute('aria-checked')).toBe('true');
    expect(changes[0]).toMatchObject({
      checked: true,
      value: 'email',
      cause: 'pointer',
    });
  });

  it('CHEC-A01-F02 exposes indeterminate independently and activation checks it', async () => {
    const { checkbox, button } = await mount({ indeterminate: true });
    expect(button.getAttribute('aria-checked')).toBe('mixed');
    expect(button.querySelector('[part="indicator"]')?.textContent).toBe('−');
    checkbox.checked = true;
    checkbox.indeterminate = true;
    await checkbox.updateComplete;
    expect(checkbox.checked).toBe(true);
    expect(button.getAttribute('aria-checked')).toBe('mixed');
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    await checkbox.updateComplete;
    expect(checkbox.checked).toBe(true);
    expect(checkbox.indeterminate).toBe(false);
  });

  it('CHEC-A01-F03 supports explicit controlled and uncontrolled interaction', async () => {
    const uncontrolled = await mount({ defaultChecked: true });
    uncontrolled.button.dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 1 }),
    );
    expect(uncontrolled.checkbox.checked).toBe(false);
    const controlled = await mount({ checked: true, controlled: true });
    controlled.button.dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 1 }),
    );
    expect(controlled.checkbox.checked).toBe(true);
    expect(controlled.checkbox.getAttribute('checked')).toBe('');
  });

  it('CHEC-A01-F04 contributes only checked values to associated form data', async () => {
    const form = document.createElement('form');
    const checked = new WarCheckbox();
    Object.assign(checked, { name: 'interest', value: 'music', checked: true });
    const unchecked = new WarCheckbox();
    Object.assign(unchecked, { name: 'interest', value: 'sports' });
    form.append(checked, unchecked);
    document.body.append(form);
    await Promise.all([checked.updateComplete, unchecked.updateComplete]);
    expect(WarCheckbox.formAssociated).toBe(true);
    expect(
      (
        checked as unknown as { currentFormValue(): string | null }
      ).currentFormValue(),
    ).toBe('music');
    expect(
      (
        unchecked as unknown as { currentFormValue(): string | null }
      ).currentFormValue(),
    ).toBeNull();
  });

  it('CHEC-A01-F05 readonly stays focusable and ignores user activation', async () => {
    const { checkbox, button } = await mount({ checked: true, readOnly: true });
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    await checkbox.updateComplete;
    expect(checkbox.checked).toBe(true);
    expect(button.disabled).toBe(false);
    expect(button.getAttribute('aria-readonly')).toBe('true');
  });

  it('CHEC-A01-F06 disabled blocks pointer and keyboard activation', async () => {
    const { checkbox, button } = await mount({ disabled: true });
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    button.dispatchEvent(
      new KeyboardEvent('keydown', { key: ' ', bubbles: true }),
    );
    expect(checkbox.checked).toBe(false);
    expect(button.disabled).toBe(true);
  });

  it('CHEC-A01-F07 fires input then change with the proposed state before applying it', async () => {
    const { checkbox, button } = await mount();
    const order: string[] = [];
    checkbox.addEventListener('war-input', () =>
      order.push(`input:${checkbox.checked}`),
    );
    checkbox.addEventListener('war-change', (event) => {
      const detail = (event as CustomEvent<WarCheckboxChangeDetail>).detail;
      order.push(`change:${checkbox.checked}:${detail.checked}`);
    });
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    expect(order).toEqual(['input:false', 'change:true:true']);
    expect(checkbox.checked).toBe(true);
  });

  it('CHEC-A01-F08 initializes from defaultChecked and form reset restores it', async () => {
    const { checkbox } = await mount({ defaultChecked: true });
    expect(checkbox.checked).toBe(true);
    checkbox.uncheck();
    checkbox.formResetCallback();
    expect(checkbox.checked).toBe(true);
  });

  it('CHEC-A01-F09 follows the configured tri-state cycle', async () => {
    const { checkbox, button } = await mount({
      triState: true,
      cycleOrder: 'unchecked indeterminate checked',
    });
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    expect(checkbox.indeterminate).toBe(true);
    button.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    expect(checkbox.checked).toBe(true);
    expect(checkbox.indeterminate).toBe(false);
  });

  it('CHEC-A01-F10 persists and restores state by storage key', async () => {
    const first = await mount({ persist: true, storageKey: 'newsletter' });
    first.checkbox.check();
    await first.checkbox.updateComplete;
    document.body.replaceChildren();
    const second = await mount({ persist: true, storageKey: 'newsletter' });
    expect(second.checkbox.checked).toBe(true);
  });

  it('CHEC-A01-F11 exposes programmatic methods and emits namespaced state events', async () => {
    const { checkbox } = await mount();
    const changes: WarCheckboxChangeDetail[] = [];
    checkbox.addEventListener('war-change', (event) =>
      changes.push((event as CustomEvent<WarCheckboxChangeDetail>).detail),
    );
    checkbox.check();
    expect(checkbox.checked).toBe(true);
    checkbox.setIndeterminate();
    expect(checkbox.indeterminate).toBe(true);
    checkbox.toggle();
    expect(checkbox.checked).toBe(false);
    expect(checkbox.indeterminate).toBe(false);
    expect(changes.map(({ cause }) => cause)).toEqual([
      'programmatic',
      'programmatic',
      'programmatic',
    ]);
  });

  it('CHEC-A01-F12 coerces unexpected checked values predictably and warns in development', async () => {
    setDevMode(true);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { checkbox } = await mount();
    checkbox.checked = 'false' as unknown as boolean;
    expect(checkbox.checked).toBe(false);
    checkbox.checked = 'true' as unknown as boolean;
    expect(checkbox.checked).toBe(true);
    checkbox.checked = {} as boolean;
    expect(checkbox.checked).toBe(true);
    expect(warn).toHaveBeenCalledOnce();
  });
});
