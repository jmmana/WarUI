import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { add, part } from './backdrop-test-utils.js';
import { backdropService } from './backdrop-integration.js';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('style');
});
const settle = async (ms = 300): Promise<void> => {
  await vi.advanceTimersByTimeAsync(ms);
};
const click = (el: Element): void => {
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
};

test('BACKD-A04-F01 registered dialogs are asked before a user dismissal', async () => {
  const el = await add({ open: '', modal: '', 'dismiss-on-click': '' });
  await settle();
  const dialog = document.createElement('div');
  document.body.append(dialog);
  el.registerDialog(dialog);
  dialog.addEventListener('war-dialog-dismiss', (e) => e.preventDefault(), {
    once: true,
  });
  click(part(el, 'dim'));
  await settle();
  expect(el.state).toBe('open');
  click(part(el, 'dim'));
  await settle();
  expect(el.state).toBe('hidden');
  const again = await add({ open: '', 'dismiss-on-click': '' });
  await settle();
  const auto = document.createElement('div');
  document.body.append(auto);
  auto.dispatchEvent(
    new CustomEvent('war-backdrop-register', {
      bubbles: true,
      detail: { dialog: auto },
    }),
  );
  auto.addEventListener('war-dialog-dismiss', (e) => e.preventDefault());
  click(part(again, 'dim'));
  await settle();
  expect(again.state).toBe('open');
});

test('BACKD-A04-F02 edge aligns the content and adds the slide class', async () => {
  const el = await add({ open: '', edge: 'end' });
  expect(part(el, 'base').classList.contains('edge-end')).toBe(true);
  expect(part(el, 'base').classList.contains('align-end')).toBe(true);
});

test('BACKD-A04-F03 adaptive dim leaves small content undimmed', async () => {
  const el = await add({ 'adaptive-dim': '0.2', 'adaptive-threshold': '100' });
  void el.show();
  await settle();
  expect(part(el, 'base').style.getPropertyValue('--_opacity')).toBe('0');
});

test('BACKD-A04-F04 tour steps move the spotlight', async () => {
  const el = await add({ open: '' });
  el.tour = [
    { target: '#a', title: 'One' },
    { target: '#b', title: 'Two' },
  ];
  void el.hide();
  await settle();
  void el.show();
  await settle();
  const steps: number[] = [];
  el.addEventListener('war-tour-step', (e) =>
    steps.push((e as CustomEvent<{ index: number }>).detail.index),
  );
  el.nextStep();
  await el.updateComplete;
  expect(el.spotlight).toBe('#b');
  expect(part(el, 'tour-title').textContent).toBe('Two');
  expect(steps).toEqual([1]);
  part(el, 'tour-next').click();
  await settle();
  expect(el.state).toBe('hidden');
});

test('BACKD-A04-F05 focus moves into the content and back', async () => {
  const outside = document.createElement('button');
  document.body.append(outside);
  outside.focus();
  const el = await add({ 'focus-content': '' });
  const inner = document.createElement('button');
  el.append(inner);
  void el.show();
  await settle();
  expect(document.activeElement).toBe(inner);
  void el.hide('method');
  await settle();
  expect(document.activeElement).toBe(outside);
});

test('BACKD-A04-F06 page is inert while shown and restored after', async () => {
  const page = document.createElement('main');
  document.body.append(page);
  const el = await add({ 'inert-page': '' });
  void el.show();
  await settle();
  expect(page.hasAttribute('inert')).toBe(true);
  void el.hide();
  await settle();
  expect(page.hasAttribute('inert')).toBe(false);
  const keep = document.createElement('aside');
  keep.setAttribute('inert', '');
  document.body.append(keep);
  void el.show();
  await settle();
  void el.hide();
  await settle();
  expect(keep.hasAttribute('inert')).toBe(true);
});

test('BACKD-A04-F07 portal moves to the body and restores the spot', async () => {
  const wrap = document.createElement('div');
  document.body.append(wrap);
  const el = await add({ portal: '' }, wrap);
  void el.show();
  await settle();
  expect(el.parentElement).toBe(document.body);
  void el.hide();
  await settle();
  expect(el.parentElement).toBe(wrap);
});

test('BACKD-A04-F08 service counts requests on one shared backdrop', () => {
  const end1 = backdropService.show({ message: 'Saving' });
  const end2 = backdropService.show();
  expect(backdropService.count()).toBe(2);
  end1();
  end1();
  expect(backdropService.count()).toBe(1);
  end2();
  expect(backdropService.count()).toBe(0);
  expect(document.querySelectorAll('war-backdrop')).toHaveLength(1);
});

test('BACKD-A04-F09 route rule closes on route changes only when asked', async () => {
  const keep = await add({ open: '' });
  const close = await add({ open: '', 'route-rule': 'close' });
  await settle();
  window.dispatchEvent(new Event('popstate'));
  await settle();
  expect(keep.state).toBe('open');
  expect(close.state).toBe('hidden');
});

test('BACKD-A04-F10/F11 click and use events carry plain typed payloads; methods are safe before mount', async () => {
  const el = document.createElement('war-backdrop') as HTMLElement & {
    toggle(): Promise<boolean>;
    show(): Promise<boolean>;
  };
  void el.show();
  const clicks: unknown[] = [];
  const uses: Record<string, unknown>[] = [];
  el.addEventListener('war-click', (e) =>
    clicks.push((e as CustomEvent).detail),
  );
  el.addEventListener('war-use', (e) =>
    uses.push((e as CustomEvent<Record<string, unknown>>).detail),
  );
  document.body.append(el);
  await settle();
  click(part(el as never, 'dim'));
  expect(clicks[0]).toMatchObject({ target: 'dim' });
  expect(uses.map((u) => u.kind)).toEqual(['show', 'click']);
  expect(JSON.parse(JSON.stringify(uses)) as unknown).toEqual(uses);
  void el.toggle();
  await settle();
  expect(uses.at(-1)?.kind).toBe('hide');
});

test('BACKD-A04-F12 print hides the layer unless opted out', async () => {
  const el = await add({ open: '' });
  expect(part(el, 'base').classList.contains('print-show')).toBe(false);
  el.setAttribute('print', 'show');
  await el.updateComplete;
  expect(part(el, 'base').classList.contains('print-show')).toBe(true);
});
