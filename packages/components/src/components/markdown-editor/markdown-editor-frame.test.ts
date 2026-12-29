// @vitest-environment happy-dom
import { afterEach, expect, it } from 'vitest';
import './full.js';
import { mdAll, mdKey, mdMake, mdPart, mdRecord } from './md-test-kit.js';

afterEach(() => document.body.replaceChildren());

const settle = async (el: { updateComplete: Promise<unknown> }) => {
  await new Promise((done) => setTimeout(done));
  await el.updateComplete;
};
const press = (el: Element, selector: string) => mdPart(el, selector)!.click();

it('switches the four view layouts and says so', async () => {
  const el = await mdMake({ viewButtons: 'split edit preview tabbed' });
  const log = mdRecord(el, 'war-mode-change');
  press(el, '[data-view="tabbed"]');
  await settle(el);
  expect(el.currentLayout).toBe('tabs');
  expect(mdAll(el, '[role="tab"]').map((t) => t.textContent.trim())).toEqual([
    'Write',
    'Preview',
  ]);
  press(el, '[data-view="edit"]');
  await settle(el);
  expect(el.currentMode).toBe('source');
  expect(log.map((e) => e.detail['mode'])).toEqual(['tabbed', 'edit']);
});

it('resets an opted-in divider to half and keeps it in bounds', async () => {
  const el = await mdMake({ mode: 'split', resizableSplit: true });
  await settle(el);
  const log = mdRecord(el, 'war-split-resize');
  const divider = mdPart(el, '.divider')!;
  await mdKey(el, divider, { key: 'End' });
  expect(el.currentSplitRatio).toBe(0.8);
  await mdKey(el, divider, { key: 'Home' });
  expect(el.currentSplitRatio).toBe(0.5);
  expect(log.length).toBeGreaterThan(1);
});

it('moves the height with the grip between its bounds', async () => {
  const el = await mdMake({ resizableHeight: true, height: '200px' });
  await settle(el);
  const log = mdRecord(el, 'war-height-resize');
  await mdKey(el, mdPart(el, '.grip'), { key: 'ArrowDown' });
  expect(log).toHaveLength(1);
  expect(mdPart(el, '.base')!.style.blockSize).toBe(
    `${String(log[0]!.detail['height'])}px`,
  );
});

it('enters fullscreen, locks the page and leaves on Escape', async () => {
  const el = await mdMake({ viewButtons: 'fullscreen', height: '200px' });
  const log = mdRecord(el, 'war-fullscreen-change');
  el.toggleFullscreen();
  await settle(el);
  expect(document.documentElement.style.overflow).toBe('hidden');
  expect(mdPart(el, '.base')!.style.blockSize).toBe('');
  expect(mdPart(el, '[data-view="fullscreen"]').textContent!.trim()).toBe(
    'Exit fullscreen',
  );
  await mdKey(el, mdPart(el, 'textarea.source'), { key: 'Escape' });
  await settle(el);
  expect(el.fullscreen).toBe(false);
  expect(document.documentElement.style.overflow).toBe('');
  expect(mdPart(el, '.base')!.style.blockSize).toBe('200px');
  expect(log).toHaveLength(2);
});

it('shows line, column by grapheme and counts, or nothing', async () => {
  const el = await mdMake({ showStatusBar: true, defaultValue: 'one\n👨‍👩‍👧 two' });
  await settle(el);
  const source = mdPart<HTMLTextAreaElement>(el, 'textarea.source')!;
  source.setSelectionRange(12, 12);
  source.dispatchEvent(new Event('keyup'));
  expect(mdPart(el, '[data-role="position"]')!.textContent).toBe('Ln 2, Col 2');
  expect(mdPart(el, '[data-role="counts"]')!.textContent).toContain('2 words');
  el.showStatusBar = false;
  await settle(el);
  expect(mdPart(el, '.statusbar')).toBeNull();
});

it('collapses to tabs under the breakpoint and ignores a hidden width', async () => {
  const el = await mdMake({ mode: 'split', responsiveMode: 'auto' });
  const { getViewLayout } = await import('./markdown-editor-view-mode.js');
  const host = el as unknown as Parameters<typeof getViewLayout>[0];
  expect(getViewLayout(host, 375)).toBe('tabs');
  expect(getViewLayout(host, 800)).toBe('side');
  expect(getViewLayout(host, 0)).toBe(el.currentLayout);
  el.responsiveMode = 'stack';
  expect(getViewLayout(host, 375)).toBe('stacked');
});

it('sets width, wrap, sticky bar, docked outline and the touch bar', async () => {
  const el = await mdMake({
    maxContentWidth: '65ch',
    wordWrap: false,
    stickyToolbar: true,
    stickyOffset: '48px',
    outlinePosition: 'end',
    showOutline: true,
    mobileToolbar: 'bottom',
    keyboardInset: 200,
  });
  await settle(el);
  const base = mdPart(el, '.base')!;
  expect(base.style.getPropertyValue('--_measure')).toBe('65ch');
  expect(base.hasAttribute('data-wrap')).toBe(false);
  expect(base.hasAttribute('data-sticky')).toBe(true);
  expect(base.dataset['outline']).toBe('end');
  expect(mdPart(el, '.mobilebar')!.style.insetBlockEnd).toBe('200px');
  press(el, '[data-action="task"]');
  expect(el.getValue()).toContain('- [ ] ');
});
