import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  makeDashboard,
  settleDashboard,
} from './__fixtures__/dashboard-layout-test-kit.js';
import {
  createDashboardEditing,
  handleDashboardMode,
} from './dashboard-editing.js';

afterEach(() => document.body.replaceChildren());

describe('dashboard editing: mode context and messages', () => {
  it('tells content the mode, at once and on change', async () => {
    const el = await makeDashboard();
    const content = document.createElement('input');
    content.slot = 'slot-a';
    el.append(content);
    const change = vi.fn();
    const context = handleDashboardMode(content, change);
    expect(context.mode).toBe('view');
    el.setMode('edit');
    await settleDashboard(el);
    expect(context.mode).toBe('edit');
    expect(change).toHaveBeenCalledExactlyOnceWith('edit');
    context.close();
    el.setMode('view');
    await settleDashboard(el);
    expect(change).toHaveBeenCalledOnce();
    expect(handleDashboardMode(document.body).mode).toBe('view');
  });

  it('replaces keyboard texts, and gives them back on close', async () => {
    const el = await makeDashboard();
    const speaker = el as unknown as {
      text(key: string, values: Record<string, string>): string;
    };
    const editing = createDashboardEditing(el, {
      announcer: { messages: { grab: 'Holding {title}' } },
    });
    expect(speaker.text('dashGrab', { title: 'A' })).toBe('Holding A');
    editing.close();
    expect(speaker.text('dashGrab', { title: 'A' })).toContain('picked up');
  });

  it('keeps the unknown fields of a stored document', async () => {
    const el = await makeDashboard();
    const editing = createDashboardEditing(el);
    const stored = { ...editing.serialize(), theme: 'wall' };
    editing.restore(JSON.stringify(stored));
    expect(editing.serialize()['theme']).toBe('wall');
  });
});
