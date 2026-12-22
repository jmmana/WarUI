import { afterEach, expect, test, vi } from 'vitest';
import './war-context-menu.js';
import type { WarContextMenu } from './war-context-menu.js';

afterEach(() => {
  document.body.innerHTML = '';
});

test('an item activated before the feature loads still runs its action', async () => {
  const menu = document.createElement('war-context-menu') as WarContextMenu;
  const action = vi.fn();
  menu.items = [{ id: 'move', label: 'Move', action }];
  document.body.append(menu);
  await menu.activateItem('move');
  expect(action).toHaveBeenCalledTimes(1);
  expect(menu.lastCommand).toBe('move');
});
