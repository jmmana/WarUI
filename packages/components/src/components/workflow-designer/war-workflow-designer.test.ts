import { afterEach, describe, expect, it, vi } from 'vitest';
import type {
  WorkflowStepType,
  WorkflowValue,
} from '@warlockcode/warui-core/workflow-designer/types';
import './full.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

const types: WorkflowStepType[] = [
  {
    id: 'mail',
    label: 'Send mail',
    category: 'Messages',
    properties: {
      to: { label: 'To', required: true },
      urgent: { type: 'boolean' },
      channel: { type: 'select', options: ['a', 'b'] },
    },
  },
];
const flow: WorkflowValue = {
  steps: [
    { id: 's', type: 'start' },
    { id: 'd', type: 'decision', label: 'Approved?' },
    { id: 'e', type: 'end' },
  ],
  connections: [
    { id: 'a', from: 's', to: 'd' },
    { id: 'b', from: 'd', to: 'e', output: 'yes' },
    { id: 'c', from: 'd', to: 'e', output: 'no' },
  ],
};

async function mount(
  value: WorkflowValue = flow,
  attributes: Record<string, string> = {},
) {
  const element = document.createElement('war-workflow-designer');
  element.stepTypes = types;
  element.value = value;
  element.view = 'outline';
  for (const [name, text] of Object.entries(attributes))
    element.setAttribute(name, text);
  document.body.append(element);
  await element.updateComplete;
  await element.updateComplete;
  return element;
}

const all = <T extends Element = HTMLElement>(
  element: WarWorkflowDesigner,
  selector: string,
) => [...element.shadowRoot!.querySelectorAll<T>(selector)];
const names = (element: WarWorkflowDesigner) =>
  all(element, '.outline-step .name').map((node) => node.textContent!.trim());
const press = (target: Element, key: string, init: KeyboardEventInit = {}) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );

afterEach(() => (document.body.innerHTML = ''));

describe('war-workflow-designer', () => {
  it('lists the steps in order with their branches', async () => {
    const element = await mount();
    expect(names(element)).toEqual(['1. Start', '2. Approved?', '3. End']);
    expect(
      all(element, '.links li').map((node) =>
        node.textContent!.replace(/\s+/g, ' ').trim(),
      ),
    ).toEqual(['Next: 2. Approved?', 'Yes: 3. End', 'No: 3. End']);
  });

  it('takes the value from the attribute, also before the element is defined', async () => {
    const element = document.createElement('war-workflow-designer');
    element.setAttribute('value', JSON.stringify(flow));
    element.view = 'outline';
    document.body.append(element);
    await element.updateComplete;
    expect(all(element, '.outline-step')).toHaveLength(3);
  });

  it('adds from the palette after the selected step, and undoes and redoes it', async () => {
    const element = await mount();
    const selections: unknown[] = [];
    element.addEventListener('war-select', (event) =>
      selections.push((event as CustomEvent).detail),
    );
    await element.focusStep('s');
    all<HTMLButtonElement>(
      element,
      '.palette-item[data-type="mail"]',
    )[0]!.click();
    await element.updateComplete;
    expect(element.value.steps.map((step) => step.id)).toContain('mail-1');
    expect(element.value.connections.find((c) => c.from === 's')!.to).toBe(
      'mail-1',
    );
    expect(selections.at(-1)).toEqual({
      stepIds: ['mail-1'],
      connectionId: null,
    });
    await element.undo();
    expect(element.value).toEqual(flow);
    await element.redo();
    expect(element.value.steps).toHaveLength(4);
  });

  it('keeps the flow when the application cancels the change', async () => {
    const element = await mount();
    element.addEventListener('war-change', (event) => event.preventDefault());
    await element.removeSteps(['d']);
    expect(element.value).toBe(flow);
    await element.undo();
    expect(element.value).toBe(flow);
  });

  it('deletes, copies and pastes with the keyboard, and leaves fields alone', async () => {
    const element = await mount();
    await element.focusStep('d');
    await element.updateComplete;
    const step = all(element, '.outline-step')[1]!;
    press(step, 'c', { ctrlKey: true });
    press(step, 'v', { ctrlKey: true });
    await element.updateComplete;
    expect(element.value.steps).toHaveLength(4);
    press(
      all(element, '.properties input[name="step-label"]')[0]!,
      'Backspace',
    );
    expect(element.value.steps).toHaveLength(4);
    press(all(element, '.outline-step')[0]!, 'Delete');
    expect(element.value.steps).toHaveLength(3);
    press(all(element, '.outline-step')[0]!, 'z', { ctrlKey: true });
    expect(element.value.steps).toHaveLength(4);
  });

  it('moves between steps with the arrow keys', async () => {
    const element = await mount();
    const [first, second] = all<HTMLButtonElement>(element, '.outline-step');
    first!.focus();
    press(first!, 'ArrowDown');
    expect(element.shadowRoot!.activeElement).toBe(second);
    expect([first!.tabIndex, second!.tabIndex]).toEqual([-1, 0]);
  });

  it('connects with the C key and then a step', async () => {
    const element = await mount({ steps: flow.steps, connections: [] });
    await element.focusStep('s');
    press(all(element, '.outline-step')[0]!, 'c');
    await element.updateComplete;
    expect(
      element.shadowRoot!.querySelector('.connect-hint')!.textContent,
    ).toContain('Start');
    element
      .shadowRoot!.querySelector<HTMLButtonElement>('[data-step="d"]')!
      .click();
    await vi.waitFor(() =>
      expect(element.value.connections).toMatchObject([{ from: 's', to: 'd' }]),
    );
  });

  it('edits the properties of the schema and reports the required ones', async () => {
    const element = await mount({
      steps: [{ id: 'm', type: 'mail' }],
      connections: [],
    });
    const problems = () =>
      all(element, '.problems li').map((node) => node.textContent!.trim());
    expect(problems()).toContain('Send mail: check “To”.');
    await element.focusStep('m');
    await element.updateComplete;
    const to = element.shadowRoot!.querySelector<HTMLInputElement>(
      '[data-field="to"] input',
    )!;
    expect(to.getAttribute('aria-invalid')).toBe('true');
    to.value = 'team';
    to.dispatchEvent(new Event('change'));
    const channel = element.shadowRoot!.querySelector<HTMLSelectElement>(
      '[data-field="channel"] select',
    )!;
    channel.value = '1';
    channel.dispatchEvent(new Event('change'));
    await vi.waitFor(() =>
      expect(element.value.steps[0]!.properties).toBeDefined(),
    );
    await element.updateComplete;
    expect(element.value.steps[0]!.properties).toEqual({
      to: 'team',
      channel: 'b',
    });
    expect(problems()).not.toContain('Send mail: check “To”.');
  });

  it('connects and disconnects from the panel, and edits branches', async () => {
    const element = await mount();
    await element.focusStep('d');
    await element.updateComplete;
    const select = all<HTMLSelectElement>(
      element,
      '.properties fieldset select',
    )[0]!;
    select.value = '';
    select.dispatchEvent(new Event('change'));
    await vi.waitFor(() =>
      expect(element.value.connections.map((c) => c.id)).toEqual(['a', 'c']),
    );
    await element.updateComplete;
    all<HTMLButtonElement>(
      element,
      '.properties fieldset > button',
    )[0]!.click();
    await vi.waitFor(() =>
      expect(element.value.steps[1]!.branches).toBeDefined(),
    );
    expect(
      element.value.steps[1]!.branches?.map((branch) => branch.id),
    ).toEqual(['yes', 'no', 'branch-3']);
  });

  it('shows the slotted editor of a type instead of the fields', async () => {
    const element = await mount({
      steps: [{ id: 'm', type: 'mail' }],
      connections: [],
    });
    const editor = document.createElement('div');
    editor.slot = 'editor-mail';
    element.append(editor);
    await element.focusStep('m');
    await element.updateComplete;
    expect(all(element, 'slot[name="editor-mail"]')).toHaveLength(1);
    expect(all(element, '[data-field]')).toHaveLength(0);
  });

  it('is read-only with readonly or a run status', async () => {
    const element = await mount(flow, { readonly: '' });
    expect(all(element, '.palette')).toHaveLength(0);
    element.readOnly = false;
    element.runStatus = { s: 'done', d: 'running' };
    await element.updateComplete;
    await element.updateComplete;
    expect(all(element, '.palette')).toHaveLength(0);
    expect(
      all(element, '.outline .status').map((node) => node.textContent),
    ).toEqual(['Done', 'Running']);
  });

  it('writes labels as text', async () => {
    const element = await mount({
      steps: [{ id: 'x', type: 'start', label: '<img src=x>' }],
      connections: [],
    });
    expect(all(element, 'img')).toHaveLength(0);
    expect(names(element)[0]).toContain('<img src=x>');
  });

  it('speaks Spanish inside lang="es"', async () => {
    await import('@warlockcode/warui-core/i18n/messages/workflow-designer').then(
      async ({ es }) => {
        const { registerMessages } = await import('../../base/messages.js');
        registerMessages('workflowDesigner', 'es', es);
      },
    );
    const element = await mount(flow, { lang: 'es' });
    expect(names(element)[0]).toBe('1. Inicio');
  });

  it('draws the flow on war-diagram and selects from its cards', async () => {
    const element = await mount();
    element.view = 'canvas';
    await element.updateComplete;
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('war-diagram')).not.toBeNull();
    expect(all(element, 'war-diagram .card')).toHaveLength(3);
    all(element, 'war-diagram .card')[1]!.click();
    expect(element.selectedIds).toEqual(['d']);
    all(element, 'war-diagram .insert')[0]!.click();
    expect(element.selectedConnection).toBe('a');
  });
});
