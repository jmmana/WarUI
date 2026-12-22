/** Stored state, sync and captions loading come with their options, set at creation or later. */
import { afterEach, expect, it, vi } from 'vitest';
import { WarAudioPlayer } from './war-audio-player.js';

async function mount(props: Record<string, unknown> = {}): Promise<WarAudioPlayer> {
  const element = document.createElement('war-audio-player');
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
  vi.restoreAllMocks();
});

it('loads no memory code for a plain player', async () => {
  const load = vi.spyOn(WarAudioPlayer.features['memory'], 'load');
  await mount();
  expect(load).not.toHaveBeenCalled();
});

// Before the tests that load the memory code, so here it still has to arrive.
it('opens no channel when the player is removed before the code arrives', async () => {
  let arrive = (): void => {};
  const gate = new Promise<void>((resolve) => (arrive = resolve));
  const load = vi
    .spyOn(WarAudioPlayer.features['memory'], 'load')
    .mockImplementation(() => gate.then(() => import('./features/memory.js')));
  const element = await mount();
  const channel = () => (element as unknown as { channel?: BroadcastChannel }).channel;
  element.crossTabSync = true;
  // updateComplete would wait for the gate.
  await vi.waitFor(() => expect(load).toHaveBeenCalled());
  await Promise.resolve();
  element.remove();
  arrive();
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(channel()).toBeUndefined();
});

it('restores the stored volume when storage-key is set at creation', async () => {
  localStorage.setItem('war-audio:k', JSON.stringify({ volume: 0.25 }));
  const element = await mount({ storageKey: 'k' });
  await vi.waitFor(() => expect(element.volume).toBe(0.25));
});

it('listens to other players when cross-tab sync is set later', async () => {
  const element = await mount();
  const channel = () => (element as unknown as { channel?: BroadcastChannel }).channel;
  expect(channel()).toBeUndefined();
  element.crossTabSync = true;
  await element.updateComplete;
  await vi.waitFor(() => expect(channel()).toBeDefined());
  element.crossTabSync = false;
  await element.updateComplete;
  expect(channel()).toBeUndefined();
});
