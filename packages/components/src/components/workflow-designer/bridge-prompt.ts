/** The question of the `prompt` bridge strategy: which connections to keep. */
import type { WorkflowConnection } from '@warlockcode/warui-core/workflow-designer/types';
import { getStepName } from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

function createOption(label: string, value: string): HTMLLabelElement {
  const row = document.createElement('label');
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.checked = true;
  box.value = value;
  row.append(box, ` ${label}`);
  return row;
}

function createButton(text: string, value: string): HTMLButtonElement {
  const button = document.createElement('button');
  button.value = value;
  button.textContent = text;
  return button;
}

/** Resolves with the connections to add, or null when the user cancels. */
export function openBridgePrompt(
  host: WarWorkflowDesigner,
  edges: readonly WorkflowConnection[],
): Promise<readonly WorkflowConnection[] | null> {
  const t = host.getText;
  const name = (id: string | null) => {
    const step = host.flow.steps.find((item) => item.id === id);
    return step ? getStepName(step, host.types, t) : String(id);
  };
  const dialog = document.createElement('dialog');
  dialog.className = 'bridge-prompt';
  dialog.setAttribute('aria-label', t('workflowBridgeQuestion'));
  const form = document.createElement('form');
  form.method = 'dialog';
  const title = document.createElement('p');
  title.textContent = t('workflowBridgeQuestion');
  form.append(
    title,
    ...edges.map((edge) =>
      createOption(`${name(edge.from)} → ${name(edge.to)}`, edge.id),
    ),
    createButton(t('workflowDelete'), 'delete'),
    createButton(t('workflowCancel'), 'cancel'),
  );
  dialog.append(form);
  const focused = host.shadowRoot!.activeElement as HTMLElement | null;
  host.shadowRoot!.append(dialog);
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => {
      const kept = new Set(
        [...dialog.querySelectorAll<HTMLInputElement>('input:checked')].map(
          (box) => box.value,
        ),
      );
      dialog.remove();
      focused?.focus();
      resolve(
        dialog.returnValue === 'delete'
          ? edges.filter((edge) => kept.has(edge.id))
          : null,
      );
    });
    dialog.showModal();
  });
}
