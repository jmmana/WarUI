import { afterEach, expect, it, vi } from 'vitest';
import './war-chip-group.js';
import type { WarChipGroup } from './war-chip-group.js';

afterEach(() => document.body.replaceChildren());

it('draws working chips from items when the app imports only the group', async () => {
  const group = document.createElement('war-chip-group') as WarChipGroup;
  group.items = [{ value: 'a', label: 'Alpha' }];
  document.body.append(group);
  await group.updateComplete;
  const chip = group.chips[0]!;
  await vi.waitFor(() => expect(chip.shadowRoot?.textContent ?? '').toContain('Alpha'));
  expect(customElements.get('war-chip')).toBeDefined();
});
