import { describe, expect, it, vi } from 'vitest';
import { OpenState, type OpenChangeDetail } from './open-state.js';
import { Visibility } from './visibility.js';

function setup() {
  const visibility = new Visibility(() => 0);
  const notify = vi.fn<(detail: OpenChangeDetail) => void>();
  const state = new OpenState(visibility, notify);
  return { visibility, notify, state };
}

describe('OpenState (uncontrolled)', () => {
  it('renders open on mount when defaultOpen is true', () => {
    const { state, visibility } = setup();
    state.initialize(undefined, true);
    expect(visibility.phase).toBe('open');
    expect(state.isControlled).toBe(false);
  });

  it('applies requests and reports value and reason', async () => {
    const { state, visibility, notify } = setup();
    state.initialize(undefined, false);
    await state.request(true, 'hotkey');
    expect(visibility.isOpen).toBe(true);
    expect(notify).toHaveBeenCalledWith({ open: true, reason: 'hotkey' });
  });

  it('does not fire duplicate events for no-op requests', async () => {
    const { state, notify } = setup();
    state.initialize(undefined, false);
    await state.request(false, 'api');
    await state.request(true, 'api');
    await state.request(true, 'api');
    expect(notify).toHaveBeenCalledTimes(1);
  });
});

describe('OpenState (controlled)', () => {
  it('only announces requests and keeps following the prop', async () => {
    const { state, visibility, notify } = setup();
    state.initialize(false, false);
    expect(state.isControlled).toBe(true);
    await state.request(true, 'hotkey');
    expect(notify).toHaveBeenCalledWith({ open: true, reason: 'hotkey' });
    expect(visibility.isOpen).toBe(false);
  });

  it('opens once the parent updates the prop', async () => {
    const { state, visibility } = setup();
    state.initialize(false, false);
    await state.request(true, 'api');
    state.sync(true);
    expect(visibility.isOpen).toBe(true);
  });

  it('ignores defaultOpen when open is provided', () => {
    const { state, visibility } = setup();
    state.initialize(false, true);
    expect(visibility.isOpen).toBe(false);
  });

  it('reverses when the parent sets open during a transition', async () => {
    const visibility = new Visibility(() => 100);
    const state = new OpenState(visibility, () => {});
    state.initialize(true, false);
    void visibility.set(false);
    state.sync(true);
    expect(visibility.isOpen).toBe(true);
    visibility.finish();
    expect(visibility.phase).toBe('open');
  });

  it('reports switches between controlled and uncontrolled', () => {
    const { state } = setup();
    state.initialize(false, false);
    expect(state.sync(true)).toBeUndefined();
    expect(state.sync(undefined)).toBe('uncontrolled');
    expect(state.sync(false)).toBe('controlled');
  });
});