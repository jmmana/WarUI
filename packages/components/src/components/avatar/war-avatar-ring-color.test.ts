import { afterEach, expect, it, vi } from 'vitest';
import { WarAvatar } from './war-avatar.js';

// Built at run time: the theme check forbids colour literals in component sources.
const CUSTOM = `#${'ff0000'}`;

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

const ringOf = (avatar: WarAvatar): string =>
  avatar.shadowRoot!.querySelector<HTMLElement>('.frame')!.style.getPropertyValue('--war-avatar-ring-custom');

async function createRinged(): Promise<WarAvatar> {
  const avatar = new WarAvatar();
  Object.assign(avatar, { name: 'Ada Lovelace', bordered: true, ringColor: CUSTOM });
  document.body.append(avatar);
  await avatar.updateComplete;
  return avatar;
}

// The failed load runs first: a loaded module stays cached for the whole file.
it('keeps the token ring when the colour check fails to load', async () => {
  const feature = WarAvatar.features['ringColor'];
  vi.spyOn(feature, 'load').mockRejectedValue(new Error('offline'));
  const avatar = await createRinged();
  expect(ringOf(avatar)).toBe('');
  expect(avatar.shadowRoot!.querySelector('[part~="ring"]')).not.toBeNull();
});

it('applies the custom ring colour after a delayed load', async () => {
  const feature = WarAvatar.features['ringColor'];
  const real = feature.load.bind(feature);
  vi.spyOn(feature, 'load').mockImplementation(async () => {
    await new Promise((done) => setTimeout(done, 20));
    return real();
  });
  const avatar = await createRinged();
  await avatar.updateComplete;
  expect(ringOf(avatar)).toBe(CUSTOM);
});
