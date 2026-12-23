import { afterEach, describe, expect, it } from 'vitest';
import {
  flow,
  resolveUpdates,
  createDesigner,
  getHistory,
  getElement,
  handlePress,
  getEvents,
} from './editing-test-setup.js';

afterEach(() => (document.body.innerHTML = ''));

describe('label editing', () => {
  const open = async (options = {}) => {
    const element = await createDesigner({
      labelEditing: { enabled: true, ...options },
    });
    getElement(element, '[data-step="a"]').dispatchEvent(
      new MouseEvent('dblclick', { bubbles: true }),
    );
    await new Promise((done) => setTimeout(done));
    await resolveUpdates(element);
    return element;
  };

  it('commits one entry named Rename node and returns the focus', async () => {
    const element = await open({ maxLength: 20 });
    const seen = getEvents(element, ['label-edit-commit']);
    const field = getElement<HTMLInputElement>(element, '.label-field');
    expect(field.getAttribute('aria-label')).toBe('Edit label for Review');
    expect(field.maxLength).toBe(20);
    expect(getElement(element, '.label-left').textContent).toBe('14');
    field.value = 'Approve';
    handlePress(field, 'Enter');
    await resolveUpdates(element);
    expect(element.value.steps[1]!.label).toBe('Approve');
    expect(element.getHistory().map((entry) => entry.label)).toEqual([
      'Rename node',
    ]);
    expect(seen).toHaveLength(1);
    expect(element.shadowRoot!.activeElement?.getAttribute('data-step')).toBe(
      'a',
    );
  });

  it('records nothing for the same text or Escape', async () => {
    const element = await open();
    handlePress(getElement(element, '.label-field'), 'Enter');
    await resolveUpdates(element);
    element.selectedIds = ['a'];
    await resolveUpdates(element);
    handlePress(getElement(element, '[data-step="a"]'), 'F2');
    await new Promise((done) => setTimeout(done));
    await resolveUpdates(element);
    const field = getElement<HTMLInputElement>(element, '.label-field');
    field.value = 'Other';
    handlePress(field, 'Escape');
    await resolveUpdates(element);
    expect(element.value).toBe(flow);
    expect(getHistory(element).depth.undo).toBe(0);
  });

  it('takes a new line with Enter when multiline', async () => {
    const element = await open({ multiline: true });
    const field = getElement<HTMLTextAreaElement>(
      element,
      'textarea.label-field',
    );
    field.value = 'Two\nlines';
    handlePress(field, 'Enter');
    expect(element.value).toBe(flow);
    handlePress(field, 'Enter', { ctrlKey: true });
    expect(element.value.steps[1]!.label).toBe('Two\nlines');
  });

  it('can discard the text on blur', async () => {
    const element = await open({ commitOnBlur: false });
    const field = getElement<HTMLInputElement>(element, '.label-field');
    field.value = 'Lost';
    field.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    await resolveUpdates(element);
    expect(element.value).toBe(flow);
    expect(element.shadowRoot!.querySelector('.label-field')).not.toBe(field);
  });
});
