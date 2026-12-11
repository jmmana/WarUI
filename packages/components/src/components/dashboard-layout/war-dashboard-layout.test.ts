import { afterEach, describe, expect, it } from 'vitest';
import './war-dashboard-layout.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

afterEach(() => document.body.replaceChildren());

async function make(attrs: Record<string, string> = {}, width = 1200) {
  const el = document.createElement(
    'war-dashboard-layout',
  ) as WarDashboardLayout;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.containerWidth = width;
  el.items = [
    { id: 'a', x: 0, y: 0, w: 4, h: 2, title: 'A' },
    { id: 'b', x: 4, y: 0, w: 4, h: 2, title: 'B' },
    { id: 'c', x: 8, y: 0, w: 4, h: 2, title: 'C', hiddenAt: ['xs', 'sm'] },
  ];
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const key = (el: Element, k: string, shiftKey = false) =>
  el.dispatchEvent(
    new KeyboardEvent('keydown', { key: k, shiftKey, bubbles: true }),
  );

describe('war-dashboard-layout', () => {
  it('renders one tile per item and picks the breakpoint', async () => {
    const el = await make({}, 1200);
    expect(el.shadowRoot!.querySelectorAll('.tile')).toHaveLength(3);
    expect(el.activeBreakpoint).toBe('lg');
    expect(el.activeColumns).toBe(12);
  });

  it('reads widget children', async () => {
    const el = document.createElement(
      'war-dashboard-layout',
    ) as WarDashboardLayout;
    el.containerWidth = 1200;
    el.innerHTML =
      '<war-dashboard-widget widget-id="w" x="2" y="1" w="3" h="2" heading="W">hi</war-dashboard-widget>';
    document.body.append(el);
    await el.updateComplete;
    expect(el.getPanel('w')).toMatchObject({ x: 2, w: 3 });
  });

  it('derives layouts per breakpoint and hides panels', async () => {
    const el = await make({}, 300);
    expect(el.activeBreakpoint).toBe('xs');
    expect(el.activeColumns).toBe(2);
    expect(el.hiddenPanels.map((p) => p.id)).toEqual(['c']);
  });

  it('stacks below a breakpoint', async () => {
    const el = await make({ 'stack-below': 'md' }, 500);
    expect(el.stacked).toBe(true);
    expect(el.getLayout().map((p) => p.x)).toEqual([0, 0]);
  });

  it('moves panels with the keyboard in edit mode', async () => {
    const el = await make({ editable: '' }, 1200);
    const tile =
      el.shadowRoot!.querySelector<HTMLElement>('.tile[data-id="a"]')!;
    key(tile, ' ');
    key(tile, 'ArrowDown');
    key(tile, ' ');
    expect(el.getPanel('a')!.y).toBeGreaterThanOrEqual(1);
  });

  it('cancels a keyboard move with Escape', async () => {
    const el = await make({ editable: '' }, 1200);
    const tile =
      el.shadowRoot!.querySelector<HTMLElement>('.tile[data-id="a"]')!;
    key(tile, ' ');
    key(tile, 'ArrowDown');
    key(tile, 'Escape');
    expect(el.getPanel('a')!.y).toBe(0);
  });

  it('does not move when not editable or locked', async () => {
    const el = await make({}, 1200);
    el.toggleLock('a');
    await el.updateComplete;
    expect(el.moveItem('a', 0, 3)).toBe(false);
    const tile =
      el.shadowRoot!.querySelector<HTMLElement>('.tile[data-id="a"]')!;
    key(tile, ' ');
    expect(el.getEventLog().some((e) => e.type === 'war-drag-start')).toBe(
      false,
    );
  });

  it('serializes responsive state', async () => {
    const el = await make({ editable: '' }, 1200);
    el.resizeItem('a', 6, 2);
    const state = el.getResponsiveState();
    expect(state.layouts['lg']).toBeDefined();
    expect(el.setResponsiveState(state)).toBe(true);
    expect(el.setResponsiveState({ version: 9 })).toBe(false);
  });
});

describe('war-dashboard-layout panel chrome', () => {
  it('renders icon, subtitle, actions with overflow and chrome parts', async () => {
    const el = await make();
    el.maxHeaderActions = 1;
    el.items = [
      {
        id: 'a',
        x: 0,
        y: 0,
        w: 4,
        h: 2,
        title: 'A',
        icon: 'i',
        subtitle: 'sub',
        chrome: 'flat',
        bodyOverflow: 'hidden',
        actions: [
          { id: 'one', label: 'One' },
          { id: 'two', label: 'Two' },
        ],
      },
    ];
    await el.updateComplete;
    const root = el.shadowRoot!;
    expect(root.querySelector('.icon')).not.toBeNull();
    expect(root.querySelector('.subtitle')?.textContent).toBe('sub');
    expect(root.querySelector('.tile')?.hasAttribute('data-no-border')).toBe(
      true,
    );
    expect(root.querySelector('.body')?.classList.contains('overflow-hidden')).toBe(
      true,
    );
    expect(root.querySelectorAll('header > .action')).toHaveLength(1);
    expect(root.querySelectorAll('.overflow .action')).toHaveLength(1);
    const seen: unknown[] = [];
    el.addEventListener('war-panel-action', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    root.querySelector<HTMLButtonElement>('header > .action')!.click();
    expect(seen).toEqual([{ id: 'a', action: 'one' }]);
  });

  it('hides the header for headerless chrome', async () => {
    const el = await make();
    el.items = [{ id: 'a', x: 0, y: 0, w: 4, h: 2, title: 'A', chrome: 'headerless' }];
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('header')).toBeNull();
  });

  it('ignores pointer types not allowed to drag', async () => {
    const el = await make();
    el.editable = true;
    el.dragOptions = { pointerTypes: ['mouse'] };
    await el.updateComplete;
    const grip = el.shadowRoot!.querySelector('.grip') as HTMLElement;
    const ev = new Event('pointerdown', { bubbles: true }) as unknown as PointerEvent;
    Object.defineProperties(ev, {
      button: { value: 0 },
      pointerType: { value: 'touch' },
      clientX: { value: 0 },
      clientY: { value: 0 },
    });
    let started = false;
    el.addEventListener('war-drag-start', () => (started = true));
    grip.dispatchEvent(ev);
    expect(started).toBe(false);
  });
});
