import { afterEach, expect, it } from 'vitest';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';
import { placePopup } from './combo-popup.js';

afterEach(() => document.body.replaceChildren());

it('flips and shifts the list to stay inside the boundary', () => {
  const spot = placePopup(
    { top: 560, left: 750, width: 100, height: 30 },
    { width: 200, height: 150 },
    { top: 0, left: 0, width: 800, height: 600 },
    {
      side: 'bottom',
      align: 'start',
      offset: 4,
      flip: true,
      shift: true,
      rtl: false,
    },
  );
  expect(spot).toEqual({ side: 'top', top: 406, left: 600, maxHeight: 556 });
});

it('renders option decorations and lets selection be cancelled', async () => {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.options = [{ name: 'Ana', status: 'Away' }];
  box.textField = 'name';
  box.badgeField = 'status';
  box.addEventListener('war-selecting', (e) => e.preventDefault());
  document.body.append(box);
  await box.updateComplete;
  box.show();
  await box.updateComplete;
  const option = box.shadowRoot!.querySelector<HTMLElement>('[role=option]')!;
  expect(option.querySelector('[part=badge]')!.textContent).toBe('Away');
  option.click();
  expect(box.selectedValue).toBeNull();
});

it('keeps the list closed when war-before-open is cancelled', async () => {
  const box = document.createElement('war-combo-box') as WarComboBox;
  box.addEventListener('war-before-open', (e) => e.preventDefault());
  document.body.append(box);
  box.show();
  await box.updateComplete;
  expect(
    box.shadowRoot!.querySelector('[part=listbox]')!.hasAttribute('hidden'),
  ).toBe(true);
});
