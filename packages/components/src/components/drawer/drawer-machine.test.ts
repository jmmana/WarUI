import { afterEach, expect, it, vi } from 'vitest';
import './war-drawer.js';
import { createDrawer, createDrawerMachine } from './drawer-machine.js';

afterEach(() => document.body.replaceChildren());

it('A13-F01 the machine walks closed, opening, open, closing and back', () => {
  const machine = createDrawerMachine();
  const seen: string[] = [];
  machine.subscribe((snapshot) => seen.push(snapshot.state));
  machine.send('OPEN');
  machine.send('OPEN');
  machine.send('TRANSITION_END');
  machine.send('TOGGLE');
  machine.send('TRANSITION_END');
  machine.send('TRANSITION_END');
  expect(seen).toEqual(['opening', 'open', 'closing', 'closed']);
});

it('A13-F01 a vetoed close sets blocked, and the next accepted event clears it', () => {
  let allowed = false;
  const machine = createDrawerMachine({ canClose: () => allowed });
  machine.send('OPEN');
  machine.send('TRANSITION_END');
  expect(machine.send('CLOSE')).toEqual({ state: 'open', blocked: true });
  allowed = true;
  expect(machine.send('CLOSE')).toEqual({ state: 'closing', blocked: false });
});

it('A13-F01 transitionDuration ends the transition by itself', () => {
  vi.useFakeTimers();
  const machine = createDrawerMachine({ transitionDuration: 50 });
  machine.send('OPEN');
  vi.advanceTimersByTime(60);
  expect(machine.getSnapshot().state).toBe('open');
  vi.useRealTimers();
});

it('A06-F18 the headless getters carry the ARIA wiring and handlers', () => {
  const drawer = createDrawer({ id: 'd' });
  expect(drawer.getTriggerProps()['aria-expanded']).toBe('false');
  (drawer.getTriggerProps()['onclick'] as () => void)();
  expect(drawer.isOpen).toBe(true);
  expect(drawer.getTriggerProps()['aria-controls']).toBe('d');
  expect(drawer.getContentProps()).toMatchObject({
    id: 'd',
    role: 'dialog',
    'aria-labelledby': 'd-title',
    'aria-describedby': 'd-description',
  });
  (drawer.getContentProps()['onkeydown'] as (e: { key: string }) => void)({
    key: 'Escape',
  });
  expect(drawer.state.state).toBe('closing');
});

it('A13-F16 lazy content loads once on first open, with a fallback meanwhile', async () => {
  const drawer = document.createElement('war-drawer');
  drawer.mountStrategy = 'lazy';
  drawer.fallback = 'Loading plans';
  let calls = 0;
  drawer.loadContent = () => {
    calls += 1;
    return new Promise((resolve) =>
      setTimeout(() => resolve('Compare plans'), 20),
    );
  };
  document.body.append(drawer);
  await drawer.updateComplete;
  expect(calls).toBe(0);
  expect(drawer.contentState).toBe('idle');
  const opening = drawer.show();
  await new Promise((resolve) => setTimeout(resolve, 5));
  await drawer.updateComplete;
  expect(drawer.contentState).toBe('loading');
  expect(
    drawer.shadowRoot?.querySelector('[part="fallback"]')?.textContent,
  ).toContain('Loading plans');
  await opening;
  await drawer.prefetchContent();
  await drawer.updateComplete;
  expect(drawer.contentState).toBe('ready');
  expect(drawer.textContent).toContain('Compare plans');
  await drawer.hide();
  await drawer.show();
  expect(calls).toBe(1);
});
