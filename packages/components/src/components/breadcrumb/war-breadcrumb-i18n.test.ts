import { es } from '@warlockcode/warui-core/i18n/messages/breadcrumb';
import { afterEach, expect, it } from 'vitest';
import { registerMessages } from '../../base/messages.js';
import './war-breadcrumb.js';

afterEach(() => document.body.replaceChildren());

async function readHiddenTexts(language: string) {
  document.body.innerHTML = `<war-breadcrumb lang="${language}"></war-breadcrumb>`;
  const trail = document.querySelector('war-breadcrumb')!;
  Object.assign(trail, {
    externalIcon: true,
    shortcuts: true,
    shortcutHelp: true,
    items: [
      { label: 'Docs', href: 'https://example.org/docs' },
      { label: 'Page' },
    ],
  });
  await trail.updateComplete;
  trail.dispatchEvent(new KeyboardEvent('keydown', { key: '?' }));
  await trail.updateComplete;
  return trail.shadowRoot!.textContent.replace(/\s+/g, ' ');
}

it('keeps the English texts', async () => {
  const text = await readHiddenTexts('en');
  expect(text).toContain('(external)');
  expect(text).toContain('Go to parent');
  expect(text).toContain('Show shortcuts');
});

it('writes the texts in Spanish', async () => {
  registerMessages('breadcrumb', 'es', es);
  const text = await readHiddenTexts('es');
  expect(text).toContain('(externo)');
  expect(text).toContain('Ir al nivel superior');
  expect(text).toContain('Mostrar atajos');
});
