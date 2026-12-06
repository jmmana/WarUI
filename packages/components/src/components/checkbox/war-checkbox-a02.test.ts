import { afterEach, describe, expect, it } from 'vitest';
import { WarCheckbox } from './war-checkbox.js';

async function mount(options: Partial<WarCheckbox> = {}) {
  const checkbox = new WarCheckbox();
  Object.assign(checkbox, options);
  document.body.append(checkbox);
  await checkbox.updateComplete;
  const button =
    checkbox.shadowRoot!.querySelector<HTMLButtonElement>('[part="control"]')!;
  const label =
    checkbox.shadowRoot!.querySelector<HTMLElement>('[part="label"]')!;
  return { checkbox, button, label };
}

afterEach(() => document.body.replaceChildren());

describe('WarCheckbox A02 label and content', () => {
  it('CHEC-A02-F01 displays the label, associates it by ID and toggles from its text', async () => {
    const { checkbox, button, label } = await mount({ label: 'Email updates' });
    expect(label.textContent).toContain('Email updates');
    expect(button.getAttribute('aria-labelledby')).toBe(label.id);
    label.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    expect(checkbox.checked).toBe(true);
  });

  it('CHEC-A02-F02 positions the label at the logical start or end', async () => {
    const { checkbox } = await mount({ labelPosition: 'start' });
    expect(checkbox.getAttribute('label-position')).toBe('start');
    const row =
      checkbox.shadowRoot!.querySelector<HTMLElement>('[part="row"]')!;
    expect(getComputedStyle(row).flexDirection).toBe('row-reverse');
    checkbox.labelPosition = 'end';
    await checkbox.updateComplete;
    expect(getComputedStyle(row).flexDirection).not.toBe('row-reverse');
  });

  it('CHEC-A02-F03 exposes the description through aria-describedby', async () => {
    const { checkbox, button } = await mount({
      description: 'Uses aggregate data.',
    });
    const id = button.getAttribute('aria-describedby');
    expect(id).toBeTruthy();
    expect(checkbox.shadowRoot!.getElementById(id!)?.textContent).toContain(
      'Uses aggregate data.',
    );
    checkbox.description = '';
    await checkbox.updateComplete;
    expect(button.hasAttribute('aria-describedby')).toBe(false);
  });

  it('CHEC-A02-F04 preserves rich links and toggles only noninteractive label content', async () => {
    const { checkbox, label } = await mount();
    const rich = document.createElement('span');
    rich.slot = 'label';
    rich.append(document.createTextNode('Accept the '));
    const link = document.createElement('a');
    link.href = '#terms';
    link.textContent = 'terms';
    rich.append(link);
    checkbox.append(rich);
    await checkbox.updateComplete;
    link.dispatchEvent(
      new MouseEvent('click', { bubbles: true, composed: true, detail: 1 }),
    );
    expect(checkbox.checked).toBe(false);
    label.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }));
    expect(checkbox.checked).toBe(true);
  });

  it('CHEC-A02-F05 marks the label required and sets required semantics', async () => {
    const { checkbox, button, label } = await mount({ required: true });
    expect(button.getAttribute('aria-required')).toBe('true');
    expect(label.querySelector('[part="required"]')?.textContent).toBe('*');
    expect(checkbox.required).toBe(true);
  });

  it('CHEC-A02-F06 hides label visually while retaining an explicit accessible name', async () => {
    const { button, label } = await mount({
      hideLabel: true,
      ariaLabel: 'Select all rows',
    });
    expect(label.classList.contains('visually-hidden')).toBe(true);
    expect(button.getAttribute('aria-label')).toBe('Select all rows');
    expect(button.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('CHEC-A02-F07 wraps long labels and supports first-line or centered alignment', async () => {
    const { checkbox } = await mount({ labelWrap: true, align: 'center' });
    expect(checkbox.getAttribute('label-wrap')).toBe('');
    expect(checkbox.getAttribute('align')).toBe('center');
    const row =
      checkbox.shadowRoot!.querySelector<HTMLElement>('[part="row"]')!;
    expect(getComputedStyle(row).alignItems).toBe('center');
  });

  it('CHEC-A02-F08 projects the named label slot inside the labelled-by target', async () => {
    const { checkbox, button, label } = await mount({ label: 'Fallback text' });
    const content = document.createElement('strong');
    content.slot = 'label';
    content.textContent = 'Custom label';
    checkbox.append(content);
    await checkbox.updateComplete;
    expect(label.querySelector('slot[name="label"]')).not.toBeNull();
    expect(button.getAttribute('aria-labelledby')).toBe(label.id);
    expect(content.getAttribute('slot')).toBe('label');
  });

  it('CHEC-A02-F09 associates helper and error text and exposes invalid state', async () => {
    const { checkbox, button } = await mount({
      helperText: 'Select one option.',
      error: 'Selection required.',
    });
    const ids = button.getAttribute('aria-describedby')!.split(' ');
    expect(ids).toHaveLength(2);
    expect(
      ids.map((id) => checkbox.shadowRoot!.getElementById(id)?.textContent),
    ).toEqual(['Select one option.', 'Selection required.']);
    expect(button.getAttribute('aria-invalid')).toBe('true');
  });

  it('CHEC-A02-F10 changes between inline and stacked content layouts', async () => {
    const { checkbox, label } = await mount({
      layout: 'inline',
      description: 'Supporting note.',
    });
    const content =
      checkbox.shadowRoot!.querySelector<HTMLElement>('[part="content"]')!;
    expect(checkbox.getAttribute('layout')).toBe('inline');
    expect(getComputedStyle(content).flexDirection).toBe('row');
    expect(label.nextElementSibling?.getAttribute('part')).toBe('description');
  });

  it('CHEC-A02-F11 keeps the accessible label and description when visual label is hidden', async () => {
    const { checkbox, button } = await mount({
      hideLabel: true,
      ariaLabel: 'Product updates',
      description: 'Optional announcements.',
    });
    expect(button.getAttribute('aria-label')).toBe('Product updates');
    const described = button.getAttribute('aria-describedby')!;
    expect(checkbox.shadowRoot!.getElementById(described)?.textContent).toBe(
      'Optional announcements.',
    );
  });

  it('CHEC-A02-F12 allows long label and description text to wrap inside the row', async () => {
    const { label } = await mount({
      label:
        'A long consent label that should remain readable at narrow widths.',
      description:
        'A supporting sentence that must wrap without forcing horizontal scrolling.',
    });
    expect(label.textContent).toContain('A long consent label');
    expect(getComputedStyle(label).overflowWrap).toBe('anywhere');
  });
});
