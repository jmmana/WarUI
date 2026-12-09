import { afterEach, expect, test, vi } from 'vitest';
import type { WarAlert } from './war-alert.js';
import './war-alert.js';
import { fitSide } from './placement.js';

async function make(
  properties: Partial<WarAlert> = {},
  parent: ParentNode = document.body,
) {
  const alert = document.createElement('war-alert');
  Object.assign(alert, properties);
  alert.textContent = 'Message';
  parent.append(alert);
  await alert.updateComplete;
  return alert;
}

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  vi.useRealTimers();
});

test('ALER-A05-F01 keeps inline alerts in flow', async () => {
  const alert = await make();
  expect(alert.placement).toBe('inline');
  expect(alert.style.position).toBe('');
});

test('ALER-A05-F02 stretches banners into their target', async () => {
  const target = document.createElement('section');
  document.body.append(target);
  const alert = await make({ placement: 'banner', bannerTarget: target });
  expect(alert.parentElement).toBe(target);
  expect(alert.style.getPropertyValue('inline-size')).toBe('100%');
});

test('ALER-A05-F03 takes toasts out of flow', async () => {
  const alert = await make({ placement: 'toast', position: 'bottom-start' });
  expect(alert.style.position).toBe('fixed');
  expect(alert.style.getPropertyValue('inset-block-end')).toBe('0px');
  expect(alert.style.getPropertyValue('max-inline-size')).toContain('100%');
});

test('ALER-A05-F04 supports sticky and fixed with offsets', async () => {
  const alert = await make({ sticky: true, offset: 12 });
  expect(alert.style.position).toBe('sticky');
  expect(alert.style.getPropertyValue('inset-block-start')).toBe('12px');
  alert.sticky = false;
  alert.fixed = true;
  await alert.updateComplete;
  expect(alert.style.position).toBe('fixed');
});

test('ALER-A05-F05 offsets and reflows stacked alerts', async () => {
  const first = await make({ placement: 'toast', stack: 's', stackOffset: 40 });
  const second = await make({
    placement: 'toast',
    stack: 's',
    stackOffset: 40,
  });
  const top = () => second.style.getPropertyValue('inset-block-start');
  expect(top()).toBe('48px');
  first.dismiss();
  await first.updateComplete;
  await second.updateComplete;
  expect(top()).toBe('0px');
});

test('ALER-A05-F06 moves away from obstacles', async () => {
  const bar = document.createElement('nav');
  bar.getBoundingClientRect = () => ({ top: 0, bottom: 50 }) as DOMRect;
  document.body.append(bar);
  const alert = await make({
    placement: 'toast',
    avoidCollisions: 'nav',
    collisionPadding: 10,
  });
  expect(alert.style.getPropertyValue('inset-block-start')).toBe('60px');
});

test('ALER-A05-F07 switches placement per breakpoint', async () => {
  const alert = await make({ placementBreakpoints: { 0: 'toast' } });
  expect(alert.dataset.placement).toBe('toast');
  alert.placementBreakpoints = { 99999: 'banner' };
  await alert.updateComplete;
  expect(alert.dataset.placement).toBe('inline');
});

test('ALER-A05-F08 portals to a host and back', async () => {
  const origin = document.createElement('div');
  const host = document.createElement('div');
  host.id = 'host';
  document.body.append(origin, host);
  const alert = await make({ portal: true, portalHost: '#host' }, origin);
  expect(alert.parentElement).toBe(host);
  alert.portal = false;
  await alert.updateComplete;
  expect(alert.parentElement).toBe(origin);
});

test('ALER-A05-F09 caps width by length or measure', async () => {
  const alert = await make({ measure: 60 });
  expect(alert.style.getPropertyValue('max-inline-size')).toBe('60ch');
  alert.maxWidth = '300px';
  await alert.updateComplete;
  expect(alert.style.getPropertyValue('max-inline-size')).toBe('300px');
});

test('ALER-A05-F10 reflects content alignment', async () => {
  const alert = await make({ align: 'center', contentAlign: 'end' });
  expect(alert.getAttribute('align')).toBe('center');
  expect(alert.getAttribute('content-align')).toBe('end');
});

test('ALER-A05-F11 adds safe-area padding on request', async () => {
  const alert = await make({ safeArea: true, safeAreaPadding: 4 });
  expect(alert.style.cssText).toContain('safe-area-inset');
  const plain = await make();
  expect(plain.style.cssText).toBe('');
});

test('ALER-A05-F12 falls back to a side with room', async () => {
  const anchor = { top: 0, bottom: 20, left: 0, right: 20 };
  const size = { width: 50, height: 50 };
  const view = { width: 500, height: 500 };
  expect(fitSide('top', anchor, size, view)).toBe('bottom');
  const button = document.createElement('button');
  document.body.append(button);
  const alert = await make({ placement: 'contextual', anchor: button });
  expect(alert.style.position).toBe('fixed');
});
