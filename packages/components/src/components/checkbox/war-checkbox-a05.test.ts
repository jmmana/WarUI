import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarCheckbox } from './war-checkbox.js';

async function mount(items: Partial<WarCheckbox>[]) {
  const form = document.createElement('form');
  const checkboxes = items.map((item, index) => {
    const checkbox = new WarCheckbox();
    checkbox.id = `group-item-${index}`;
    Object.assign(checkbox, item);
    form.append(checkbox);
    return checkbox;
  });
  document.body.append(form);
  await Promise.all(checkboxes.map((checkbox) => checkbox.updateComplete));
  return { form, checkboxes };
}

afterEach(() => document.body.replaceChildren());

describe('WarCheckbox A05 grouping and selection models', () => {
  it('CHEC-A05-F01 groups equal names and exposes the selected values', async () => {
    const { checkboxes } = await mount([
      { name: 'topics', value: 'api' },
      { name: 'topics', value: 'guides', checked: true },
      { name: 'other', value: 'news' },
    ]);
    expect(checkboxes[0]!.getGroupCount()).toBe(2);
    expect(checkboxes[0]!.getGroupSelectedValues()).toEqual(['guides']);
  });

  it('CHEC-A05-F02 cascades a parent selection and reflects partial child state', async () => {
    const { checkboxes } = await mount([
      { name: 'parent', childIds: 'group-item-1 group-item-2' },
      { name: 'items', value: 'one', parentId: 'group-item-0' },
      { name: 'items', value: 'two', parentId: 'group-item-0' },
    ]);
    checkboxes[0]!.check();
    expect(checkboxes[1]!.checked && checkboxes[2]!.checked).toBe(true);
    checkboxes[2]!.uncheck();
    expect(checkboxes[0]!.indeterminate).toBe(true);
    expect(checkboxes[0]!.checked).toBe(false);
  });

  it('CHEC-A05-F03 propagates nested hierarchy changes through ancestors', async () => {
    const { checkboxes } = await mount([
      { childIds: 'group-item-1' },
      { parentId: 'group-item-0', childIds: 'group-item-2 group-item-3' },
      { parentId: 'group-item-1' },
      { parentId: 'group-item-1' },
    ]);
    checkboxes[0]!.check();
    expect(checkboxes.slice(1).every((checkbox) => checkbox.checked)).toBe(
      true,
    );
    checkboxes[2]!.uncheck();
    expect(checkboxes[1]!.indeterminate).toBe(true);
    expect(checkboxes[0]!.indeterminate).toBe(true);
  });

  it('CHEC-A05-F04 makes named checkboxes mutually exclusive when enabled', async () => {
    const { checkboxes } = await mount([
      { name: 'plan', value: 'basic', exclusive: true, checked: true },
      { name: 'plan', value: 'pro', exclusive: true },
    ]);
    checkboxes[1]!.check();
    expect(checkboxes[0]!.checked).toBe(false);
    expect(checkboxes[1]!.checked).toBe(true);
    checkboxes[1]!.uncheck();
    expect(checkboxes.every((checkbox) => !checkbox.checked)).toBe(true);
  });

  it('CHEC-A05-F05 enforces maximum selection and announces minimum violations', async () => {
    const { checkboxes } = await mount([
      { name: 'limits', maxSelected: 2, minSelected: 1 },
      { name: 'limits' },
      { name: 'limits' },
    ]);
    const errors = vi.fn();
    checkboxes[2]!.addEventListener('war-checkbox-error', errors);
    checkboxes[0]!.check();
    checkboxes[1]!.check();
    checkboxes[2]!.check();
    expect(checkboxes[2]!.checked).toBe(false);
    expect(errors).toHaveBeenCalledOnce();
    checkboxes[0]!.uncheck();
    checkboxes[1]!.uncheck();
    expect(checkboxes[1]!.invalid).toBe(true);
    expect(checkboxes[1]!.error).toContain('minimum');
  });

  it('CHEC-A05-F06 emits one group event after the changed member event', async () => {
    const { form, checkboxes } = await mount([
      { name: 'filters', value: 'new' },
      { name: 'filters', value: 'popular' },
    ]);
    const events: string[] = [];
    checkboxes[1]!.addEventListener('war-change', () => events.push('change'));
    form.addEventListener('war-checkbox-group-change', () =>
      events.push('group'),
    );
    checkboxes[1]!.check();
    expect(events).toEqual(['change', 'group']);
  });

  it('CHEC-A05-F07 reports none, partial, all and selected count', async () => {
    const { checkboxes } = await mount([
      { name: 'summary', value: 'a' },
      { name: 'summary', value: 'b' },
    ]);
    expect(checkboxes[0]!.selectionSummary).toBe('none');
    checkboxes[0]!.check();
    expect(checkboxes[0]!.selectionSummary).toBe('partial');
    expect(checkboxes[0]!.selectedCount).toBe(1);
    checkboxes[1]!.check();
    expect(checkboxes[0]!.selectionSummary).toBe('all');
  });

  it('CHEC-A05-F08 applies group disabled while allowing an explicit enabled override', async () => {
    const { checkboxes } = await mount([
      { name: 'bulk', groupDisabled: true },
      { name: 'bulk' },
      { name: 'bulk', groupDisabledOverride: 'enabled' },
    ]);
    const controls = checkboxes.map((checkbox) =>
      checkbox.shadowRoot!.querySelector<HTMLButtonElement>(
        '[part="control"]',
      )!,
    );
    expect(controls[0]!.disabled).toBe(true);
    expect(controls[1]!.disabled).toBe(true);
    expect(controls[2]!.disabled).toBe(false);
  });

  it('CHEC-A05-F09 restores an optimistic group change on rollback', async () => {
    const { checkboxes } = await mount([
      { name: 'remote', optimistic: true, value: 'a' },
      { name: 'remote', value: 'b' },
    ]);
    checkboxes[0]!.activate();
    checkboxes[1]!.check();
    expect(checkboxes[0]!.getGroupSelectedValues()).toEqual(['a', 'b']);
    checkboxes[0]!.rollback();
    expect(checkboxes[0]!.getGroupSelectedValues()).toEqual([]);
  });

  it('CHEC-A05-F10 selects only currently visible group members', async () => {
    const { checkboxes } = await mount([
      { name: 'visible', value: 'a', groupVisible: true },
      { name: 'visible', value: 'b', groupVisible: false },
      { name: 'visible', value: 'c', groupVisible: true },
    ]);
    checkboxes[0]!.selectGroup(true, true);
    expect(checkboxes.map((checkbox) => checkbox.checked)).toEqual([
      true,
      false,
      true,
    ]);
  });

  it('CHEC-A05-F11 mirrors checked and mixed state across groups', async () => {
    const { checkboxes } = await mount([
      { id: 'source', name: 'source', mirrorId: 'summary' },
      { id: 'summary', name: 'summary' },
    ]);
    checkboxes[0]!.check();
    expect(checkboxes[1]!.checked).toBe(true);
    checkboxes[1]!.setIndeterminate();
    expect(checkboxes[0]!.indeterminate).toBe(true);
  });

  it('CHEC-A05-F12 clears selections and restores member defaults', async () => {
    const { checkboxes } = await mount([
      { name: 'resettable', defaultChecked: true },
      { name: 'resettable', defaultChecked: false, checked: true },
    ]);
    checkboxes[0]!.clearGroup();
    expect(checkboxes.every((checkbox) => !checkbox.checked)).toBe(true);
    checkboxes[1]!.check();
    checkboxes[0]!.resetGroup();
    expect(checkboxes.map((checkbox) => checkbox.checked)).toEqual([
      true,
      false,
    ]);
  });
});
