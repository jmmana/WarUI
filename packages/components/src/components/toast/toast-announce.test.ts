import { describe, expect, it } from 'vitest';
import {
  captureAnnouncements,
  composeAnnouncement,
  createAnnouncementRecorder,
} from './toast-announce.js';
import { createToaster } from './toast-store.js';
import { createVirtualClock } from './toast-testing.js';
import './war-toaster.js';
import type { WarToaster } from './war-toaster.js';

let n = 0;
const make = (config: Record<string, unknown> = {}) => {
  const clock = createVirtualClock();
  const store = createToaster({
    id: `ann${++n}`,
    bufferBeforeMount: false,
    enterDuration: 0,
    exitDuration: 0,
    clock,
    ...config,
  });
  return { store, clock };
};

describe('announcements', () => {
  it('composes the spoken text and lets announceText replace it', () => {
    const toast = {
      message: 'Saved',
      description: 'All files',
      type: 'success',
    };
    expect(composeAnnouncement(toast)).toBe('Saved. All files');
    expect(
      composeAnnouncement(toast, {
        severityPrefix: true,
        severityLabels: { success: 'Success' },
      }),
    ).toBe('Success: Saved. All files');
    expect(composeAnnouncement({ ...toast, announceText: 'Done' })).toBe(
      'Done',
    );
  });

  it('records what each toast announces, with politeness', () => {
    const { store } = make({ announce: { severityPrefix: true } });
    const recorder = createAnnouncementRecorder(store);
    store.show('Disk full', { type: 'error' });
    store.show('Hello', { announceText: 'Greeting shown' });
    expect(recorder.entries.map((e) => [e.text, e.politeness])).toEqual([
      ['Error: Disk full', 'assertive'],
      ['Greeting shown', 'polite'],
    ]);
    recorder.stop();
  });

  it('announces without a visual toast', () => {
    const { store } = make();
    const capture = captureAnnouncements(store);
    store.announce('Background sync done');
    expect(capture.records[0]).toMatchObject({
      text: 'Background sync done',
      politeness: 'polite',
    });
    expect(store.getSnapshot()).toHaveLength(0);
    capture.stopCapture();
  });

  it('spaces writes by the minimum gap and puts assertive first', () => {
    const { store, clock } = make({ announce: { minAnnounceGap: 1000 } });
    const recorder = createAnnouncementRecorder(store);
    store.announce('first');
    store.announce('polite 2');
    store.announce('urgent', 'assertive');
    expect(recorder.entries.map((e) => e.text)).toEqual(['first']);
    clock.advance(1000);
    expect(recorder.entries.map((e) => e.text)).toEqual(['first', 'urgent']);
    clock.advance(1000);
    expect(recorder.entries.map((e) => e.text)).toEqual([
      'first',
      'urgent',
      'polite 2',
    ]);
  });

  it('collapses a burst into one summary beyond the threshold', () => {
    const { store, clock } = make({
      announce: {
        minIntervalMs: 500,
        maxBatch: 3,
        summaryTemplate: '{count} new notifications',
      },
    });
    const recorder = createAnnouncementRecorder(store);
    for (let i = 0; i < 12; i++) store.announce(`m${i}`);
    clock.advance(500);
    expect(recorder.entries.map((e) => e.text)).toEqual([
      'm0',
      '11 new notifications',
    ]);
  });

  it('flushes the queue on demand', () => {
    const { store } = make({ announce: { minAnnounceGap: 5000 } });
    const recorder = createAnnouncementRecorder(store);
    store.announce('a');
    store.announce('b');
    expect(recorder.flush().map((e) => e.text)).toEqual(['a', 'b']);
  });
});

describe('persistent live regions', () => {
  const mount = async (mode: 'eager' | 'lazy' | 'off') => {
    const { store } = make();
    const region = document.createElement('war-toaster') as WarToaster;
    region.toasterId = store.id;
    region.liveRegions = mode;
    document.body.append(region);
    await region.updateComplete;
    return { store, region };
  };

  it('has both live nodes before the first toast in eager mode', async () => {
    const { store, region } = await mount('eager');
    const nodes = region.shadowRoot!.querySelectorAll('[aria-live]');
    expect(Array.from(nodes).map((x) => x.getAttribute('aria-live'))).toEqual([
      'polite',
      'assertive',
    ]);
    store.show('Hello');
    await new Promise((resolve) => setTimeout(resolve, 60));
    expect(nodes[0]!.textContent).toBe('Hello');
    expect(
      region.shadowRoot!.querySelector('[part=toast]')!.getAttribute('role'),
    ).toBe('group');
    region.remove();
  });

  it('creates them on first use in lazy mode and not at all when off', async () => {
    const lazy = await mount('lazy');
    expect(lazy.region.shadowRoot!.querySelector('[aria-live]')).toBeNull();
    lazy.store.show('x');
    await new Promise((resolve) => setTimeout(resolve, 60));
    expect(lazy.region.shadowRoot!.querySelector('[aria-live]')).not.toBeNull();
    const off = await mount('off');
    expect(off.region.shadowRoot!.querySelector('[aria-live]')).toBeNull();
    lazy.region.remove();
    off.region.remove();
  });
});
