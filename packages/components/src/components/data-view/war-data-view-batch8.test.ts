/* eslint-disable @typescript-eslint/no-explicit-any */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import './exports.js';

async function make(
  props: Record<string, unknown> = {},
  rows = 6,
): Promise<WarDataView> {
  vi.spyOn(HTMLElement.prototype, 'focus').mockImplementation(() => {});
  const element = document.createElement(
    'war-data-view',
  ) as unknown as WarDataView;
  element.keyField = 'id';
  element.data = Array.from({ length: rows }, (_, id) => ({
    id,
    name: `Item ${id}`,
  }));
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const q = (element: WarDataView, sel: string): HTMLElement | null =>
  element.shadowRoot!.querySelector(sel);
afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('WarDataView DATA-A09 accessibility', () => {
  it('DATA-A09-F01 resolves roles from layout, selection and interactivity', async () => {
    const element = await make({
      layout: 'list',
      a11yRole: 'auto',
      selectionMode: 'none',
    });
    expect(element.getResolvedRole()).toBe('list');
    expect(q(element, '[data-war-container]')!.getAttribute('role')).toBe(
      'list',
    );
    expect(q(element, '[data-war-row]')!.getAttribute('role')).toBe('listitem');
    expect(q(element, '[data-war-row]')!.hasAttribute('aria-selected')).toBe(
      false,
    );
    const changes: any[] = [];
    element.addEventListener('war-role-change', (e) =>
      changes.push((e as CustomEvent).detail),
    );
    element.selectionMode = 'multiple';
    await element.updateComplete;
    expect(element.getResolvedRole()).toBe('listbox');
    expect(q(element, '[data-war-row]')!.getAttribute('role')).toBe('option');
    expect(
      q(element, '[data-war-container]')!.getAttribute('aria-multiselectable'),
    ).toBe('true');
    expect(changes).toEqual([{ previous: 'list', role: 'listbox' }]);
    element.layout = 'grid';
    await element.updateComplete;
    expect(q(element, '[data-war-container]')!.getAttribute('role')).toBe(
      'grid',
    );
    expect(q(element, '[data-war-row]')!.getAttribute('role')).toBe('row');
    element.layout = 'list';
    element.selectionMode = 'single';
    element.itemInteractive = true;
    await element.updateComplete;
    expect(element.getResolvedRole()).toBe('grid');
    expect(
      q(element, '[data-war-container]')!.hasAttribute('aria-multiselectable'),
    ).toBe(false);
  });
  it('DATA-A09-F01 explicit override applies and warns for listbox with interactive items', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const element = await make({
      layout: 'list',
      a11yRole: 'listbox',
      itemInteractive: true,
    });
    expect(q(element, '[data-war-container]')!.getAttribute('role')).toBe(
      'listbox',
    );
    expect(warn).toHaveBeenCalledTimes(1);
    const empty = await make(
      { a11yRole: 'auto', layout: 'list', selectionMode: 'none' },
      0,
    );
    expect(q(empty, '[data-war-container]')!.getAttribute('role')).toBe('list');
  });
});

describe('WarDataView DATA-A09 names', () => {
  it('DATA-A09-F02 resolves the container name by precedence and warns once', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const element = await make({ a11y: {} });
    const box = q(element, '[data-war-container]')!;
    expect(box.getAttribute('aria-label')).toBe('Data view');
    expect(warn).toHaveBeenCalledTimes(1);
    element.a11y = { label: 'Contacts' };
    await element.requestUpdate();
    await element.updateComplete;
    expect(box.getAttribute('aria-label')).toBe('Contacts');
    element.a11y = { label: 'Contacts', labelledBy: 'heading' };
    await element.requestUpdate();
    await element.updateComplete;
    expect(box.getAttribute('aria-labelledby')).toBe('heading');
    expect(box.hasAttribute('aria-label')).toBe(false);
    element.a11y = {
      messages: { 'Data view': 'Datenansicht' },
      warnings: false,
    };
    await element.requestUpdate();
    await element.updateComplete;
    expect(box.getAttribute('aria-label')).toBe('Datenansicht');
    expect(warn).toHaveBeenCalledTimes(1);
  });
  it('DATA-A09-F02 names items from a field or callback with fallback and audits controls', async () => {
    const element = await make({
      a11y: { label: 'Things', itemLabelField: 'name' },
    });
    (element.data as any[])[2].name = '';
    element.data = [...(element.data as any[])];
    await element.updateComplete;
    expect(q(element, '[data-key="1"]')!.getAttribute('aria-label')).toBe(
      'Item 1',
    );
    expect(q(element, '[data-key="2"]')!.getAttribute('aria-label')).toBe(
      'Item 3',
    );
    element.a11y = {
      label: 'Things',
      itemLabel: (item) => `Thing ${String(item.id)}`,
    };
    await element.requestUpdate();
    await element.updateComplete;
    expect(q(element, '[data-key="4"]')!.getAttribute('aria-label')).toBe(
      'Thing 4',
    );
    expect(element.getA11yIssues()).toEqual([]);
    const button = document.createElement('button');
    element.shadowRoot!.append(button);
    expect(element.getA11yIssues()).toContain('button has no accessible name');
  });
});
