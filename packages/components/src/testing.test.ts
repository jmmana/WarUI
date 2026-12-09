import { describe, expect, it } from 'vitest';
import './components/scroll-area/war-scroll-area.js';
import './components/timeline/war-timeline.js';
import {
  createScrollAreaDriver,
  createTimelineDriver,
  warSidebarTestUtils,
} from './testing.js';

describe('@warlockcode/warui/testing', () => {
  it('exposes the helpers without registering components itself', () => {
    expect(typeof warSidebarTestUtils.setData).toBe('function');
  });

  it('drives a scroll area through its public surface', async () => {
    const area = document.createElement('war-scroll-area');
    area.setAttribute('label', 'Log');
    document.body.append(area);
    await area.updateComplete;
    const driver = createScrollAreaDriver(area);
    const state = await driver.scrollToTop();
    expect(state.scrollTop).toBe(0);
    expect(driver.describe()).toContain('scrollHeight');
    expect((await driver.dragThumbY(10)).scrollTop).toBeGreaterThanOrEqual(0);
    area.remove();
  });

  it('drives a timeline and reads titles from the rendered items', async () => {
    const timeline = document.createElement('war-timeline');
    document.body.append(timeline);
    const driver = createTimelineDriver(timeline);
    await driver.setData([
      { id: 'a', title: 'First', start: '2026-01-01T00:00:00Z' },
      { id: 'b', title: 'Second', start: '2026-02-01T00:00:00Z' },
    ]);
    expect(driver.titles().join(' ')).toContain('First');
    const diagnostics = await driver.select('b');
    expect(diagnostics.domItems).toBeGreaterThan(0);
    timeline.remove();
  });
});
