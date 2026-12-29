import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  makeDashboard,
  settleDashboard,
} from './__fixtures__/dashboard-layout-test-kit.js';
import { createDashboardEditing } from './dashboard-editing.js';

afterEach(() => document.body.replaceChildren());

const said = (politeness: string) =>
  document.querySelector(`[data-war-live-region="${politeness}"]`)
    ?.textContent ?? '';

describe('dashboard editing: announcements', () => {
  it('says the mode with counts, and refusals assertively', async () => {
    const el = await makeDashboard();
    el.updateItem('a', { locked: true });
    const editing = createDashboardEditing(el, {
      announcer: {},
      permissions: { canRemovePanel: () => false },
    });
    el.setMode('edit');
    await vi.waitFor(() =>
      expect(said('polite')).toBe('Edit mode on. Panels: 3. Locked: 1.'),
    );
    editing.removePanel('a');
    await vi.waitFor(() => expect(said('assertive')).toContain('not allowed'));
  });

  it('takes the texts of the page, or stays quiet when off', async () => {
    const el = await makeDashboard();
    createDashboardEditing(el, {
      announcer: { messages: { editOn: '{count} to arrange' } },
    });
    el.setMode('edit');
    await vi.waitFor(() => expect(said('polite')).toBe('3 to arrange'));
    el.remove();
    const off = await makeDashboard();
    const quiet = createDashboardEditing(off, {
      announcer: { enabled: false },
    });
    quiet.announce('nothing', { assertive: true });
    await settleDashboard(off);
    expect(said('assertive')).not.toBe('nothing');
  });
});
