import { afterEach, expect, it } from 'vitest';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';

afterEach(() => document.body.replaceChildren());

async function mount(set: (box: WarComboBox) => void): Promise<WarComboBox> {
  const box = document.createElement('war-combo-box') as WarComboBox;
  set(box);
  document.body.append(box);
  await box.updateComplete;
  return box;
}

const labels = (box: WarComboBox) =>
  [...box.shadowRoot!.querySelectorAll('[role=option]')].map((o) =>
    o.textContent.trim(),
  );

it('resolves messages through the locale chain with plurals', async () => {
  const box = await mount((b) => {
    b.locale = 'es-MX';
    b.catalog = {
      es: { results: { one: '{count} uno', other: '{count} más' } },
    };
  });
  expect(box.t('results', { count: 1 })).toBe('1 uno');
  expect(box.t('results', { count: 3 })).toBe('3 más');
  expect(box.t('clear')).toBe('Clear');
});

it('sorts by locale, reads native options and mounts rows lazily', async () => {
  const box = await mount((b) => {
    b.locale = 'sv';
    b.sort = 'asc';
    b.lazy = true;
    b.innerHTML = '<option>Örebro</option><option>Oslo</option>';
  });
  expect(labels(box)).toEqual([]);
  box.show();
  await box.updateComplete;
  expect(labels(box)).toEqual(['Oslo', 'Örebro']);
});
