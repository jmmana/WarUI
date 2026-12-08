import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarCheckbox } from './war-checkbox.js';

async function mount(options: Partial<WarCheckbox> = {}) {
  const checkbox = new WarCheckbox();
  Object.assign(checkbox, options);
  document.body.append(checkbox);
  await checkbox.updateComplete;
  const control =
    checkbox.shadowRoot!.querySelector<HTMLButtonElement>('[part="control"]')!;
  const row = checkbox.shadowRoot!.querySelector<HTMLElement>('[part="row"]')!;
  const label =
    checkbox.shadowRoot!.querySelector<HTMLElement>('[part="label"]')!;
  return { checkbox, control, row, label };
}

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('WarCheckbox A04 interaction and input behaviour', () => {
  it('CHEC-A04-F01 toggles from pointer click and provides pressed feedback', async () => {
    const { checkbox, control } = await mount();
    control.dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 1 }),
    );
    expect(checkbox.checked).toBe(true);
    expect(WarCheckbox.styles.cssText).toContain(':active');
  });

  it('CHEC-A04-F02 supports Enter and Space keyboard activation once each', async () => {
    const { checkbox, control } = await mount();
    control.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    expect(checkbox.checked).toBe(true);
    control.dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 0 }),
    );
    expect(checkbox.checked).toBe(false);
    expect(control.getAttribute('role')).toBe('checkbox');
  });

  it('CHEC-A04-F03 provides a bounded hit target of at least 24 pixels', async () => {
    const { control, checkbox } = await mount({ hitTarget: 60 });
    expect(control.style.getPropertyValue('--war-checkbox-hit-target')).toBe(
      '60px',
    );
    checkbox.hitTarget = 8;
    await checkbox.updateComplete;
    expect(control.style.getPropertyValue('--war-checkbox-hit-target')).toBe(
      '24px',
    );
  });

  it('CHEC-A04-F04 does not activate for nested links but toggles from label text', async () => {
    const { checkbox, label } = await mount();
    const content = document.createElement('span');
    content.slot = 'label';
    const link = document.createElement('a');
    link.href = '#legal';
    link.textContent = 'read terms';
    content.append(link);
    checkbox.append(content);
    await checkbox.updateComplete;
    link.dispatchEvent(
      new MouseEvent('click', { bubbles: true, composed: true, detail: 1 }),
    );
    expect(checkbox.checked).toBe(false);
    label.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    expect(checkbox.checked).toBe(true);
  });

  it('CHEC-A04-F05 retains focus after pointer activation', async () => {
    const { checkbox, control } = await mount();
    control.dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 1 }),
    );
    expect(checkbox.shadowRoot!.activeElement).toBe(control);
  });

  it('CHEC-A04-F06 optionally coalesces rapid user activations', async () => {
    vi.useFakeTimers();
    const { checkbox, control } = await mount({
      debounceActivation: true,
      activationThreshold: 200,
    });
    control.dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 1 }),
    );
    control.dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 1 }),
    );
    expect(checkbox.checked).toBe(true);
    vi.advanceTimersByTime(201);
    control.dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 1 }),
    );
    expect(checkbox.checked).toBe(false);
  });

  it('CHEC-A04-F07 provides touch pressed feedback and reduced-motion support', async () => {
    await mount();
    expect(WarCheckbox.styles.cssText).toContain('@media (hover: none)');
    expect(WarCheckbox.styles.cssText).toContain('prefers-reduced-motion');
  });

  it('CHEC-A04-F08 ignores a gesture that moves beyond the scroll threshold', async () => {
    const { checkbox, row, control } = await mount();
    row.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        clientX: 5,
        clientY: 5,
      }),
    );
    row.dispatchEvent(
      new PointerEvent('pointermove', {
        bubbles: true,
        clientX: 30,
        clientY: 5,
      }),
    );
    control.dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 1 }),
    );
    expect(checkbox.checked).toBe(false);
    row.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        clientX: 5,
        clientY: 5,
      }),
    );
    control.dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 1 }),
    );
    expect(checkbox.checked).toBe(true);
  });

  it('CHEC-A04-F09 blocks disabled and read-only user attempts without events', async () => {
    const { checkbox, control } = await mount({ readOnly: true });
    const changes = vi.fn();
    checkbox.addEventListener('war-change', changes);
    control.dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 1 }),
    );
    expect(checkbox.checked).toBe(false);
    expect(changes).not.toHaveBeenCalled();
    checkbox.readOnly = false;
    checkbox.disabled = true;
    await checkbox.updateComplete;
    control.dispatchEvent(
      new MouseEvent('click', { bubbles: true, detail: 1 }),
    );
    expect(checkbox.checked).toBe(false);
    expect(changes).not.toHaveBeenCalled();
  });

  it('CHEC-A04-F10 emits a namespaced, cancellable context-menu event', async () => {
    const { row } = await mount();
    const received = vi.fn((event: Event) => event.preventDefault());
    const checkbox = row.getRootNode() as ShadowRoot;
    checkbox.host.addEventListener('war-context-menu', received);
    const native = new MouseEvent('contextmenu', {
      bubbles: true,
      cancelable: true,
      clientX: 9,
      clientY: 12,
    });
    row.dispatchEvent(native);
    expect(received).toHaveBeenCalledOnce();
    expect(native.defaultPrevented).toBe(true);
  });

  it('CHEC-A04-F11 autofocuses only when focus is still on the document body', async () => {
    const { checkbox, control } = await mount({ autoFocus: true });
    expect(checkbox.shadowRoot!.activeElement).toBe(control);
  });

  it('CHEC-A04-F12 public activate emits the user input and change sequence', async () => {
    const { checkbox } = await mount({ controlled: true });
    const events: string[] = [];
    checkbox.addEventListener('war-input', () => events.push('input'));
    checkbox.addEventListener('war-change', () => events.push('change'));
    checkbox.activate();
    expect(events).toEqual(['input', 'change']);
    expect(checkbox.checked).toBe(false);
  });
});
