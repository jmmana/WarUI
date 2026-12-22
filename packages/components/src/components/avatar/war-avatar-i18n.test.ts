import { es } from '@warlockcode/warui-core/i18n/messages/avatar';
import { afterEach, expect, it } from 'vitest';
import { registerMessages } from '../../base/messages.js';
import './war-avatar.js';
import './war-avatar-group.js';
import type { WarAvatar } from './war-avatar.js';
import type { WarAvatarGroup } from './war-avatar-group.js';

afterEach(() => document.body.replaceChildren());

async function readTexts(language: string) {
  document.body.innerHTML = `<war-avatar lang="${language}" name="Ana Lima" status="busy"></war-avatar>
    <war-avatar-group lang="${language}" add-button label="Team"></war-avatar-group>`;
  const avatar = document.querySelector<WarAvatar>('war-avatar')!;
  const group = document.querySelector<WarAvatarGroup>('war-avatar-group')!;
  await avatar.updateComplete;
  await group.updateComplete;
  return [
    avatar.describe(),
    group.shadowRoot!.querySelector('[part="add"]')!.getAttribute('aria-label'),
  ];
}

it('keeps the English texts', async () => {
  expect(await readTexts('en')).toEqual([
    'Showing initials AL. Status: Busy.',
    'Add person',
  ]);
});

it('writes the texts in Spanish', async () => {
  registerMessages('avatar', 'es', es);
  expect(await readTexts('es')).toEqual([
    'Se muestran las iniciales AL. Estado: Ocupado.',
    'Añadir persona',
  ]);
});
