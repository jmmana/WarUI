import type { WarForm } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a01f14-title', 'Title', 'title')}
<div><label for="a01f14-text">Description (Ctrl or Cmd + Z undoes, with Shift redoes)</label>
<textarea id="a01f14-text" name="text"></textarea></div>`;

const markButtons = (form: WarForm) => {
  const host = form.previousElementSibling!;
  for (const button of host.querySelectorAll('button')) {
    const isOn = button.textContent === 'Undo' ? form.canUndo : form.canRedo;
    button.setAttribute('aria-disabled', String(!isOn));
  }
};

const example: Example = {
  featureId: 'FORM-A01-F14',
  title: 'Undo and redo',
  description:
    'history.enabled records each change; typing closer than groupMs is one step and limit drops the oldest. Ctrl or Cmd + Z undoes and Shift + Z or Y redoes when history.shortcuts is on; they replace the undo of the text field.',
  expectedBehavior:
    'Type a word and pause: Undo reverts it and Redo brings it back. A new edit after an undo clears redo.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'groupMs',
      label: 'Group typing within (ms)',
      type: 'number',
      default: 500,
      min: 0,
      max: 3000,
    },
    {
      name: 'limit',
      label: 'Steps kept',
      type: 'number',
      default: 50,
      min: 0,
      max: 100,
    },
    {
      name: 'shortcuts',
      label: 'Keyboard shortcuts',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    'form.history = { enabled: true, limit: 50, groupMs: 500, shortcuts: true };\nawait form.undo();\nawait form.redo();\nconsole.log(form.canUndo, form.canRedo);',
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: {
        history: {
          enabled: true,
          groupMs: Number(values['groupMs'] ?? 500),
          limit: Number(values['limit'] ?? 50),
          shortcuts: values['shortcuts'] !== false,
        },
      },
      actions: {
        Undo: (form) => form.undo().then(() => markButtons(form)),
        Redo: (form) => form.redo().then(() => markButtons(form)),
      },
      panel: (form) => ({
        values: form.formState.values,
        canUndo: form.canUndo,
        canRedo: form.canRedo,
      }),
      setup: (form) => {
        markButtons(form);
        form.subscribe(() => markButtons(form));
      },
    });
  },
};

export default example;
