import { es as group } from '@warlockcode/warui-core/i18n/messages/chip-group';
import { es as input } from '@warlockcode/warui-core/i18n/messages/chip-input';
import { afterEach, expect, it } from 'vitest';
import { registerMessages } from '../../base/messages.js';
import './war-chip-group.js';
import './war-chip-input.js';
import { getChipInputText } from './chip-input-text.js';

type Updating = HTMLElement & { updateComplete: Promise<unknown> };

afterEach(() => document.body.replaceChildren());

async function readTexts(language: string) {
  document.body.innerHTML = `<war-chip-group lang="${language}" max-visible="1"><war-chip>A</war-chip><war-chip>B</war-chip></war-chip-group>
    <war-chip-input lang="${language}"></war-chip-input>`;
  const groupElement = document.querySelector<Updating>('war-chip-group')!;
  const inputElement = document.querySelector<Updating>('war-chip-input')!;
  await new Promise((done) => setTimeout(done, 20));
  await groupElement.updateComplete;
  await inputElement.updateComplete;
  return [
    groupElement
      .shadowRoot!.querySelector('[part="more"]')!
      .getAttribute('aria-label'),
    getChipInputText(inputElement as never, 'clearAll'),
  ];
}

it('keeps the English texts', async () => {
  expect(await readTexts('en')).toEqual(['Show more (1)', 'Clear all']);
});

it('writes the texts in Spanish', async () => {
  registerMessages('chip-group', 'es', group);
  registerMessages('chip-input', 'es', input);
  expect(await readTexts('es')).toEqual(['Ver más (1)', 'Borrar todo']);
});
