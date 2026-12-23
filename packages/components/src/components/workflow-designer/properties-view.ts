/** The generated form of the selected step: name, properties, branches and connections. */
import { html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import {
  canConnect,
  getConnectionOutput,
} from '@warlockcode/warui-core/workflow-designer/model';
import {
  getStepKind,
  getStepOutputs,
  isFanOut,
} from '@warlockcode/warui-core/workflow-designer/step-types';
import type {
  WorkflowConnection,
  WorkflowPort,
  WorkflowStep,
} from '@warlockcode/warui-core/workflow-designer/types';
import { renderFields } from './field-view.js';
import {
  getPortName,
  getStepName,
  getTypeName,
  type Translate,
} from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

interface Output {
  readonly step: WorkflowStep;
  readonly port: WorkflowPort;
  readonly label: string;
  readonly link?: WorkflowConnection;
}

/** A list of the steps a way out may lead to; choosing one connects, "None" disconnects. */
function renderTarget(
  host: WarWorkflowDesigner,
  { step, port, label, link }: Output,
  t: Translate,
) {
  const value = host.flow;
  const free = {
    steps: value.steps,
    connections: value.connections.filter((c) => c !== link),
  };
  const targets = value.steps.filter((other) =>
    canConnect(free, host.types, step.id, other.id, port.id),
  );
  const choose = (event: Event) => {
    const select = event.target as HTMLSelectElement;
    const to = select.value;
    if (!link) select.value = '';
    if (!to) return void (link && host.disconnect(link.id));
    void host.connect(step.id, to, port.id).then(() => host.requestUpdate());
  };
  return html`<label class="field">
    <span>${label}</span>
    <select ?disabled=${host.isLocked} @change=${choose}>
      <option value="" .selected=${live(!link)}>${t('workflowNone')}</option>
      ${targets.map((other) => html`<option value=${other.id} .selected=${live(other.id === link?.to)}>${getStepName(other, host.types, t)}</option>`)}
    </select>
  </label>`;
}

function renderConnections(
  host: WarWorkflowDesigner,
  step: WorkflowStep,
  t: Translate,
) {
  const type = host.types.get(step.type);
  const ports = getStepOutputs(step, type);
  if (!ports.length) return nothing;
  const rows: Output[] = ports.flatMap((port) => {
    const links = host.flow.connections.filter(
      (c) =>
        c.from === step.id &&
        getConnectionOutput(host.flow, host.types, c) === port.id,
    );
    const label =
      ports.length > 1 ? getPortName(port, t) : t('workflowNextStep');
    if (!isFanOut(type)) return [{ step, port, label, link: links[0] }];
    return [
      ...links.map((link) => ({ step, port, label, link })),
      { step, port, label: t('workflowAddConnection') },
    ];
  });
  return html`<fieldset>
    <legend>${t('workflowConnections')}</legend>
    ${rows.map((row) => renderTarget(host, row, t))}
  </fieldset>`;
}

/** The names of the branches of a decision, with buttons to add and remove them. */
function renderBranches(
  host: WarWorkflowDesigner,
  step: WorkflowStep,
  t: Translate,
) {
  const type = host.types.get(step.type);
  if (getStepKind(type) !== 'decision') return nothing;
  const ports = getStepOutputs(step, type);
  const save = (branches: readonly WorkflowPort[]) =>
    void host.updateStep(step.id, { branches });
  const add = () => {
    let number = ports.length + 1;
    while (ports.some((port) => port.id === `branch-${number}`)) number += 1;
    save([...ports, { id: `branch-${number}`, label: String(number) }]);
  };
  return html`<fieldset>
    <legend>${t('workflowBranches')}</legend>
    ${ports.map(
      (port, index) =>
        html`<div class="branch">
          <input
            type="text"
            aria-label=${t('workflowBranchName', { number: index + 1 })}
            .value=${live(getPortName(port, t))}
            ?readonly=${host.isLocked}
            @change=${(event: Event) => save(ports.map((other) => (other === port ? { id: port.id, label: (event.target as HTMLInputElement).value } : other)))}
          />
          <button
            type="button"
            aria-label=${t('workflowRemoveBranch', { name: getPortName(port, t) })}
            ?disabled=${host.isLocked || ports.length < 3}
            @click=${() => save(ports.filter((other) => other !== port))}
          >
            ×
          </button>
        </div>`,
    )}
    <button type="button" ?disabled=${host.isLocked} @click=${add}>
      ${t('workflowAddBranch')}
    </button>
  </fieldset>`;
}

/** The application's editor when it slots one, else the fields of the type. */
function renderEditor(
  host: WarWorkflowDesigner,
  step: WorkflowStep,
  t: Translate,
) {
  const slot = `editor-${step.type}`;
  if ([...host.children].some((child) => child.slot === slot))
    return html`<slot name=${slot}></slot>`;
  return renderFields(host, step, t);
}

/** Renders the panel of the last selected step. */
export function renderProperties(host: WarWorkflowDesigner, t: Translate) {
  const step = host.flow.steps.find(
    (item) => item.id === host.selectedIds.at(-1),
  );
  if (!step) return nothing;
  const type = host.types.get(step.type);
  const rename = (event: Event) =>
    void host.updateStep(step.id, {
      label: (event.target as HTMLInputElement).value,
    });
  return html`<section
    class="properties"
    part="properties"
    aria-label=${t('workflowProperties')}
  >
    <h3>
      <bdi>${getStepName(step, host.types, t)}</bdi>
      <small>${getTypeName(type, t)}</small>
    </h3>
    <label class="field">
      <span>${t('workflowStepLabel')}</span>
      <input
        type="text"
        name="step-label"
        .value=${live(step.label ?? '')}
        placeholder=${getTypeName(type, t)}
        ?readonly=${host.isLocked}
        @change=${rename}
      />
    </label>
    ${renderEditor(host, step, t)} ${renderBranches(host, step, t)}
    ${renderConnections(host, step, t)}
  </section>`;
}
