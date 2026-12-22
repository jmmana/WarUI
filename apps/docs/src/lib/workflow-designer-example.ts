import type {
  WarWorkflowDesigner,
  WorkflowStepType,
  WorkflowValue,
} from '@warlockcode/warui';
import { agentsIcon } from '@warlockcode/warui/components/icon/icons/agents';
import { chatIcon } from '@warlockcode/warui/components/icon/icons/chat';
import type { Example } from './examples.js';

export const WORKFLOW_STEP_TYPES: WorkflowStepType[] = [
  {
    id: 'request',
    label: 'Ask for approval',
    category: 'People',
    icon: agentsIcon,
    properties: {
      approver: { label: 'Approver', required: true },
      days: {
        label: 'Days to answer',
        type: 'number',
        min: 1,
        max: 30,
        defaultValue: 3,
      },
      urgent: { label: 'Urgent', type: 'boolean' },
    },
  },
  {
    id: 'mail',
    label: 'Send email',
    category: 'Messages',
    icon: chatIcon,
    properties: {
      subject: { label: 'Subject', required: true },
      body: { label: 'Body', type: 'multiline' },
      channel: {
        label: 'Channel',
        type: 'select',
        options: ['Email', 'Chat'],
        defaultValue: 'Email',
      },
    },
  },
];

export const APPROVAL_FLOW: WorkflowValue = {
  steps: [
    { id: 'start', type: 'start', label: 'Invoice received' },
    {
      id: 'ask',
      type: 'request',
      properties: { approver: 'Manager', days: 3 },
    },
    { id: 'check', type: 'decision', label: 'Approved?' },
    { id: 'pay', type: 'action', label: 'Schedule payment' },
    {
      id: 'reject',
      type: 'mail',
      label: 'Explain rejection',
      properties: { subject: 'Rejected' },
    },
    { id: 'end', type: 'end' },
  ],
  connections: [
    { id: 'c1', from: 'start', to: 'ask' },
    { id: 'c2', from: 'ask', to: 'check' },
    { id: 'c3', from: 'check', to: 'pay', output: 'yes' },
    { id: 'c4', from: 'check', to: 'reject', output: 'no' },
    { id: 'c5', from: 'pay', to: 'end' },
    { id: 'c6', from: 'reject', to: 'end' },
  ],
};

/** The same markup for every framework. */
export function workflowDesignerSources(
  attributes = '',
  script = 'designer.stepTypes = stepTypes;\n  designer.value = value;',
): Example['sources'] {
  return {
    html: `<war-workflow-designer${attributes}></war-workflow-designer>\n<script type="module">\n  const designer = document.querySelector('war-workflow-designer');\n  ${script}\n</script>`,
    react: `<WarWorkflowDesigner stepTypes={stepTypes} value={value}${attributes} />`,
    angular: `<war-workflow-designer-angular [stepTypes]="stepTypes" [value]="value"${attributes}></war-workflow-designer-angular>`,
    vue: `<WarWorkflowDesigner :stepTypes="stepTypes" :value="value"${attributes} />`,
    blazor: `<WarWorkflowDesigner StepTypes="stepTypes" Value="value"${attributes} />`,
  };
}

/** Puts a designer with the sample approval flow and a line for the last event in `target`. */
export async function renderWorkflowDesigner(
  target: HTMLElement,
  properties: Partial<WarWorkflowDesigner> = {},
): Promise<WarWorkflowDesigner> {
  await import('@warlockcode/warui/components/workflow-designer/war-workflow-designer');
  const document = target.ownerDocument;
  const designer = document.createElement('war-workflow-designer');
  const output = document.createElement('p');
  output.setAttribute('aria-live', 'polite');
  Object.assign(designer, {
    stepTypes: WORKFLOW_STEP_TYPES,
    value: APPROVAL_FLOW,
    ...properties,
  });
  designer.addEventListener('war-value-change', (event) => {
    const { value } = (event as CustomEvent<{ value: WorkflowValue }>).detail;
    output.textContent = `${value.steps.length} steps, ${value.connections.length} connections`;
  });
  target.replaceChildren(designer, output);
  await designer.updateComplete;
  return designer;
}
