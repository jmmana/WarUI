import type { WarWorkflowDesigner, WorkflowValue } from '@warlockcode/warui';
import type { Example } from './examples.js';
import {
  renderWorkflowDesigner,
  workflowDesignerSources,
} from './workflow-designer-example.js';

type Options = WarWorkflowDesigner['options'];

/** A chain of named steps, and optional extra ways between them. */
export function createChain(
  labels: readonly string[],
  extra: readonly (readonly [number, number])[] = [],
): WorkflowValue {
  const steps = labels.map((label, index) => ({
    id: `n${index}`,
    type:
      index === 0 ? 'start' : index === labels.length - 1 ? 'end' : 'action',
    label,
  }));
  const pairs = [
    ...labels.slice(1).map((_, index) => [index, index + 1] as const),
    ...extra,
  ];
  const connections = pairs.map(([from, to], index) => ({
    id: `c${index}`,
    from: `n${from}`,
    to: `n${to}`,
  }));
  return { steps, connections };
}

export const editingSources = (options: string): Example['sources'] =>
  workflowDesignerSources(
    '',
    `designer.stepTypes = stepTypes;\n  designer.value = value;\n  designer.options = ${options};`,
  );

/** A designer with buttons for its methods and a log of the events named. */
export async function renderEditing(
  target: HTMLElement,
  setup: {
    value: WorkflowValue;
    options?: Options;
    selected?: readonly string[];
    events: readonly string[];
    actions: Readonly<
      Record<string, (designer: WarWorkflowDesigner) => unknown>
    >;
  },
): Promise<WarWorkflowDesigner> {
  const designer = await renderWorkflowDesigner(target, {
    value: setup.value,
    options: setup.options ?? {},
    selectedIds: [...(setup.selected ?? [])],
  });
  const document = target.ownerDocument;
  const log = document.createElement('p');
  log.setAttribute('aria-live', 'polite');
  for (const name of setup.events)
    designer.addEventListener(`war-${name}`, (event) => {
      log.textContent = `war-${name} ${JSON.stringify((event as CustomEvent).detail)}`;
    });
  const buttons = Object.entries(setup.actions).map(([label, run]) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', async () => {
      try {
        await run(designer);
      } catch (error) {
        log.textContent = String(error);
      }
    });
    return button;
  });
  target.append(...buttons, log);
  return designer;
}
