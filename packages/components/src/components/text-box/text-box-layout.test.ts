import { afterEach, expect, it } from 'vitest';
import { textBoxContrast, registerTextBoxTheme } from './text-box-theme.js';
import { WarTextBox } from './war-text-box.js';

afterEach(() => document.body.replaceChildren());

async function mount(
  properties: Partial<WarTextBox> = {},
  parent: HTMLElement = document.body,
) {
  const field = new WarTextBox();
  Object.assign(field, { label: 'Name', ...properties });
  parent.append(field);
  await field.updateComplete;
  const find = (selector: string) =>
    field.shadowRoot!.querySelector<HTMLElement>(selector);
  return { field, find };
}

it('floats the label once the field has text', async () => {
  const { field, find } = await mount({ labelPlacement: 'floating' });
  expect(find('.root')!.hasAttribute('data-floated')).toBe(false);
  field.setValue('Ada');
  await field.updateComplete;
  expect(find('.root')!.hasAttribute('data-floated')).toBe(true);
  expect(find('label')!.getAttribute('for')).toBe(find('input')!.id);
});

it('inherits layout defaults and keeps local overrides', async () => {
  const group = document.createElement('div');
  group.setAttribute('data-war-label-placement', 'left');
  group.setAttribute('data-war-density', 'compact');
  document.body.append(group);
  const { field } = await mount({ density: 'comfortable' }, group);
  expect(field.labelPlacement).toBe('left');
  await field.updateComplete;
  expect(field.getAttribute('density')).toBe('comfortable');
});

it('toggles the info hint', async () => {
  const { field, find } = await mount({ infoHint: 'As on your passport' });
  find('[part~="info-hint"]')!.click();
  await field.updateComplete;
  expect(find('[part="info-text"]')!.textContent).toBe('As on your passport');
});

it('reflects states, part classes and registered themes', async () => {
  registerTextBoxTheme('brand', { '--war-textbox-radius': '12px' });
  const { field, find } = await mount({
    theme: 'brand',
    partClasses: { field: 'ring shadow' },
    readonly: true,
  });
  expect(field.style.getPropertyValue('--war-textbox-radius')).toBe('12px');
  expect(find('[part="field"]')!.classList.contains('shadow')).toBe(true);
  expect(field.hasAttribute('data-readonly')).toBe(true);
  expect(field.hasAttribute('data-filled')).toBe(false);
  field.theme = 'auto';
  await field.updateComplete;
  expect(field.style.getPropertyValue('--war-textbox-radius')).toBe('');
});

it('computes WCAG contrast', () => {
  const black = `#${'0'.repeat(6)}`;
  const white = `#${'f'.repeat(6)}`;
  expect(textBoxContrast(black, white)).toBeCloseTo(21);
});
