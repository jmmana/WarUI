import { afterEach, describe, expect, expectTypeOf, it } from 'vitest';
import {
  bindCheckboxGroup,
  createCheckboxGroupAdapter,
  createCheckboxGroupDriver,
  onCheckboxGroup,
  registerCheckboxGroupAs,
  renderCheckboxGroupStatic,
} from './checkbox-group-integration.js';
import { WarCheckboxGroup } from './war-checkbox-group.js';

afterEach(() => document.body.replaceChildren());

async function mount(props: Partial<WarCheckboxGroup> = {}) {
  const group = new WarCheckboxGroup();
  group.label = 'Topics';
  group.options = ['News', 'Offers'];
  Object.assign(group, props);
  document.body.append(group);
  await group.updateComplete;
  return group;
}

describe('WarCheckboxGroup CHECK-A08 framework integration', () => {
  it('CHECK-A08-F01 reads markup data in plain HTML', async () => {
    document.body.innerHTML =
      '<war-checkbox-group><script type="application/json">["A","B"]</script></war-checkbox-group>';
    const group =
      document.querySelector<WarCheckboxGroup>('war-checkbox-group')!;
    await group.updateComplete;
    await group.updateComplete;
    expect(group.shadowRoot!.querySelectorAll('input')).toHaveLength(2);
  });

  it('CHECK-A08-F02 supports controlled values for React', async () => {
    const group = await mount({ value: ['News'] });
    await createCheckboxGroupDriver(group).toggle('Offers');
    expect(group.selectedValues).toEqual(['News']);
  });

  it('CHECK-A08-F03 emits cleanable events for Angular outputs', async () => {
    const group = await mount();
    let calls = 0;
    const off = onCheckboxGroup(group, 'war-checkbox-group-change', () => {
      calls += 1;
    });
    group.selectAll();
    off();
    group.clear();
    expect(calls).toBe(1);
  });

  it('CHECK-A08-F04 does not loop on v-model style updates', async () => {
    const group = await mount();
    let writes = 0;
    let value: readonly unknown[] = [];
    bindCheckboxGroup(group, {
      get: () => value,
      set: (next) => {
        writes += 1;
        value = next;
      },
    });
    await createCheckboxGroupDriver(group).toggle('News');
    expect(writes).toBe(1);
    expect(group.selectedValues).toEqual(['News']);
  });

  it('CHECK-A08-F05 accepts JSON data as Blazor passes it', async () => {
    const group = await mount({
      options: JSON.parse('[{"value":1,"label":"One"}]') as unknown[],
      value: [1],
    });
    expect(group.shadowRoot!.querySelector('input')!.checked).toBe(true);
  });

  it('CHECK-A08-F06 follows external store updates', async () => {
    const group = await mount();
    let value: readonly unknown[] = ['News'];
    let notify = (): void => {};
    const off = bindCheckboxGroup(group, {
      get: () => value,
      set: (next) => void (value = next),
      subscribe: (listener) => {
        notify = listener;
        return () => {};
      },
    });
    value = ['Offers'];
    notify();
    expect(group.selectedValues).toEqual(['Offers']);
    off();
  });

  it('CHECK-A08-F07 renders an escaped static first view', () => {
    const html = renderCheckboxGroupStatic(
      '<Topics>',
      [{ value: 'a', label: '</script>' }],
      ['a'],
    );
    expect(html).toContain('checked');
    expect(html).not.toContain('<Topics>');
    expect(html.match(/<\/script>/g)).toHaveLength(1);
  });

  it('CHECK-A08-F08 types event details', async () => {
    const group = await mount();
    onCheckboxGroup(group, 'war-checkbox-group-change', (event) => {
      expectTypeOf(event.detail.value).toEqualTypeOf<readonly unknown[]>();
    });
  });

  it('CHECK-A08-F09 adapts a legacy shape', async () => {
    const adapter = createCheckboxGroupAdapter(
      (row: { id: number; title: string }) => ({
        value: row.id,
        label: row.title,
      }),
    );
    const group = await mount({
      adapter,
      options: [{ id: 7, title: 'Seven' }],
    });
    expect(group.shadowRoot!.textContent).toContain('Seven');
  });

  it('CHECK-A08-F10 registers a prefixed copy', () => {
    expect(registerCheckboxGroupAs('team-a')).toBe('team-a-checkbox-group');
    expect(registerCheckboxGroupAs('team-a')).toBe('team-a-checkbox-group');
    expect(customElements.get('team-a-checkbox-group')).toBeTruthy();
  });

  it('CHECK-A08-F11 is importable from its own module', async () => {
    const module = await import('./war-checkbox-group.js');
    expect(module.WarCheckboxGroup).toBe(WarCheckboxGroup);
  });

  it('CHECK-A08-F12 drives the group without internal knowledge', async () => {
    const driver = createCheckboxGroupDriver(await mount());
    await driver.setOptions(['One']);
    await driver.toggle('One');
    expect(driver.values()).toEqual(['One']);
    await expect(driver.toggle('Missing')).rejects.toThrow('Missing');
  });
});
