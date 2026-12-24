import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createGrid,
  getLabels,
  getRoot,
  getRow,
} from './property-grid-test-utils.js';
import { getSchemaDescriptors } from './schema-descriptors.js';

afterEach(() => {
  document.body.innerHTML = '';
  vi.restoreAllMocks();
});

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

const channel = (name: string, key: string) => ({
  properties: { channel: { const: name }, [key]: { type: 'string' } },
});

const notification = {
  $defs: {
    address: { properties: { street: { type: 'string' } } },
    node: { properties: { child: { $ref: '#/$defs/node' } } },
  },
  properties: {
    name: { type: 'string' },
    phone: { type: 'string' },
    home: { $ref: '#/$defs/address' },
  },
  oneOf: [channel('email', 'address'), channel('sms', 'sender')],
  if: { properties: { channel: { const: 'sms' } }, required: ['channel'] },
  then: { required: ['phone'] },
};

describe('war-property-grid schema composition', () => {
  it('PROP-A02-F18 follows $ref and joins allOf within limits', () => {
    const read = getSchemaDescriptors(
      {
        properties: {
          tree: { $ref: '#/$defs/node' },
          far: { $ref: 'https://example.com/a.json' },
          both: { allOf: [{ minimum: 1, maximum: 9 }, { minimum: 3 }] },
        },
        $defs: notification.$defs,
      },
      { maxRefDepth: 3 },
    );
    expect(read.descriptors['both']!.constraints).toMatchObject({
      min: 3,
      max: 9,
    });
    expect(read.diagnostics.map((one) => one.code)).toEqual([
      'WPG-D014',
      'WPG-D014',
    ]);
    const resolved = getSchemaDescriptors(
      { properties: { far: { $ref: 'other' } } },
      { refResolver: () => ({ type: 'number' }) },
    );
    expect(resolved.descriptors['far']!.type).toBe('number');
  });

  it('PROP-A02-F18 picks the branch of the value and asks before removing', async () => {
    const grid = await createGrid({
      schema: notification,
      value: { channel: 'email', name: 'Ana', address: 'a@x.io' },
    });
    const root = getRoot(grid);
    const select = () =>
      root.querySelector<HTMLSelectElement>('[part="variant"] select')!;
    await vi.waitFor(() => expect(select()).not.toBeNull());
    expect(select().value).toBe('0');
    expect(getLabels(grid)).toContain('address');
    expect(getLabels(grid)).not.toContain('sender');
    const changes: unknown[] = [];
    grid.addEventListener('war-variant-change', (e) =>
      changes.push((e as CustomEvent).detail),
    );
    select().value = '1';
    select().dispatchEvent(new Event('change'));
    await grid.updateComplete;
    expect(root.textContent).toContain('Switching removes: Address');
    expect(changes).toEqual([]);
    [...root.querySelectorAll('button')]
      .find((one) => one.textContent.trim() === 'Switch')!
      .click();
    await tick();
    await grid.updateComplete;
    expect(changes).toMatchObject([
      { from: 'email', to: 'sms', added: ['sender'], removed: ['address'] },
    ]);
    expect(grid.value).toMatchObject({ channel: 'sms', name: 'Ana' });
    expect((grid.value as { address?: string }).address).toBeUndefined();
    expect(getLabels(grid)).toContain('sender');
    expect(getLabels(grid)).not.toContain('address');
    expect(getRow(grid, 'phone').textContent).toContain('required');
  });
});
