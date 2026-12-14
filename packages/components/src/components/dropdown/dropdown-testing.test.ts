import { afterEach, expect, it } from 'vitest';
import './war-dropdown.js';
import type { WarDropdown } from './war-dropdown.js';
import { chooseItem, itemLabels, openDropdown } from './dropdown-testing.js';

afterEach(() => document.body.replaceChildren());

it('opens, lists and chooses with the public API only', async () => {
  const drop = document.createElement('war-dropdown') as WarDropdown;
  Object.assign(drop, {
    transition: 'none',
    items: [
      { id: 'a', label: 'Alpha' },
      { id: 'b', label: 'Beta', disabled: true },
    ],
  });
  document.body.append(drop);
  await drop.updateComplete;
  await openDropdown(drop);
  expect(itemLabels(drop)).toEqual(['Alpha', 'Beta']);
  expect((await chooseItem(drop, 'a'))?.id).toBe('a');
  expect(await chooseItem(drop, 'b')).toBeUndefined();
});

import { fuzz, referenceStates } from './dropdown-fuzz.js';

it('fuzzes by seed and replays the same run', async () => {
  const make = async () => {
    const drop = document.createElement('war-dropdown') as WarDropdown;
    Object.assign(drop, {
      transition: 'none',
      items: [
        { id: 'a', label: 'Alpha' },
        { id: 'b', label: 'Beta' },
      ],
    });
    document.body.append(drop);
    await drop.updateComplete;
    return drop;
  };
  const first = await fuzz(await make(), 7, 40);
  const second = await fuzz(await make(), 7, 40);
  expect(first.ok).toBe(true);
  expect(second.trace).toEqual(first.trace);
  expect(referenceStates.length).toBeGreaterThan(5);
});
