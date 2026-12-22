import { es } from '@warlockcode/warui-core/i18n/messages/dashboard-layout';
import { afterEach, expect, it } from 'vitest';
import { registerMessages } from '../../base/messages.js';
import './war-dashboard-layout.js';

afterEach(() => document.body.replaceChildren());

async function readRoles(language: string) {
  document.body.innerHTML = `<war-dashboard-layout lang="${language}"></war-dashboard-layout>`;
  const layout = document.querySelector<
    HTMLElement & { updateComplete: Promise<unknown> }
  >('war-dashboard-layout')!;
  Object.assign(layout, {
    editable: true,
    items: [{ id: 'a', x: 0, y: 0, w: 2, h: 2 }],
  });
  await layout.updateComplete;
  await new Promise((done) => setTimeout(done, 20));
  return [...layout.shadowRoot!.querySelectorAll('[aria-roledescription]')].map(
    (node) => node.getAttribute('aria-roledescription'),
  );
}

it('keeps the English role descriptions', async () => {
  expect(await readRoles('en')).toEqual(['dashboard', 'movable panel']);
});

it('writes the role descriptions in Spanish', async () => {
  registerMessages('dashboard-layout', 'es', es);
  expect(await readRoles('es')).toEqual(['tablero', 'panel movible']);
});
