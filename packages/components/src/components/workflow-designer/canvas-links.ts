/** What the canvas draws for a connection: its button and its missing end. */
import { html, nothing } from 'lit';
import type { WorkflowConnection } from '@warlockcode/warui-core/workflow-designer/types';
import { getMissingId } from './canvas-model.js';
import { getStepName, type Translate } from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

/** The branch name of a connection and the button that inserts a step on it. */
export function renderLink(
  host: WarWorkflowDesigner,
  link: WorkflowConnection,
  branch: string,
  t: Translate,
) {
  const name = (id: string | null) => {
    const step = host.flow.steps.find((item) => item.id === id);
    return step ? getStepName(step, host.types, t) : t('workflowMissingStep');
  };
  const insert = () => {
    host.choose([link.id]);
    void host.updateComplete.then(() =>
      host.shadowRoot
        ?.querySelector<HTMLInputElement>('.palette input')
        ?.focus(),
    );
  };
  return html`<div slot=${`edge:${link.id}`} class="link" data-edge=${link.id}>
    ${branch ? html`<bdi class="branch-name">${branch}</bdi>` : nothing}
    ${
      host.isLocked || link.from === null || link.to === null
        ? nothing
        : html`<button
            type="button"
            class="insert"
            tabindex=${host.options.keyboardNavigation === false ? 0 : -1}
            aria-pressed=${host.ui.selectedConnections.includes(link.id)}
            aria-label=${t('workflowInsert', { from: name(link.from), to: name(link.to) })}
            @click=${insert}
          >
            +
          </button>`
    }
  </div>`;
}

/** The dashed stand-in for the deleted end of a connection. */
export function renderMissing(
  host: WarWorkflowDesigner,
  link: WorkflowConnection,
  t: Translate,
) {
  const id = getMissingId(link.id);
  const other = link.from ?? link.to;
  const step = host.flow.steps.find((item) => item.id === other);
  const name = step ? getStepName(step, host.types, t) : String(other);
  return html`<div
    slot=${`node:${id}`}
    class="card missing"
    data-place=${id}
    role="img"
    aria-label=${t(link.to === null ? 'workflowMissingTarget' : 'workflowMissingSource', { name })}
  >
    <span class="name">${t('workflowMissingStep')}</span>
  </div>`;
}
