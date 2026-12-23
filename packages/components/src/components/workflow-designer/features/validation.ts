/** Checks the flow after each change: problem list, step badges and form validity. */
import { en } from '@warlockcode/warui-core/i18n/messages/workflow-designer-editing';
import { registerMessages } from '../../../base/messages.js';
import { html, type ReactiveController } from 'lit';
import { validateWorkflow } from '@warlockcode/warui-core/workflow-designer/validate';
import type { WorkflowProblem } from '@warlockcode/warui-core/workflow-designer/types';
import { getFeatureController } from '../../../base/features.js';
import { setInternalsValidity } from '../../../functions/form/set-internals-validity.js';
import { getStepName, type Translate } from '../texts.js';
import type { WarWorkflowDesigner } from '../war-workflow-designer.js';

export { problemStyles as styles } from '../panel-styles.js';

registerMessages('workflowDesigner', 'en', en);

export class ValidationController implements ReactiveController {
  #key = '[]';
  #checked: [unknown, unknown] | undefined;

  constructor(private readonly host: WarWorkflowDesigner) {}

  hostConnected(): void {}

  /** The problems of the flow as it is now. */
  run(): readonly WorkflowProblem[] {
    const { host } = this;
    if (this.#checked?.[0] === host.flow && this.#checked[1] === host.types)
      return host.ui.problems;
    this.#checked = [host.flow, host.types];
    const problems = validateWorkflow(host.flow, host.types);
    const key = JSON.stringify(problems);
    if (key !== this.#key) {
      this.#key = key;
      host.ui.problems = problems;
      // Outside the update, so a listener may change the host.
      queueMicrotask(() =>
        host.dispatchEvent(
          new CustomEvent('war-problems', {
            detail: { problems },
            bubbles: true,
            composed: true,
          }),
        ),
      );
    }
    return host.ui.problems;
  }

  willUpdate(): void {
    this.run();
    const { host } = this;
    const invalid =
      host.required &&
      host.ui.problems.some((problem) => problem.severity === 'error');
    setInternalsValidity(
      host.internals,
      invalid ? { customError: true } : {},
      invalid ? host.getText('workflowInvalid') : '',
    );
  }
}

/** Creates the validation of one designer. */
export function createController(
  host: WarWorkflowDesigner,
): ValidationController {
  return new ValidationController(host);
}

/** The sentence of one problem. */
export function getProblemText(
  host: WarWorkflowDesigner,
  problem: WorkflowProblem,
  t: Translate,
): string {
  const step = host.flow.steps.find((item) => item.id === problem.stepId);
  const port = {
    yes: t('workflowBranchYes'),
    no: t('workflowBranchNo'),
    body: t('workflowBranchBody'),
    done: t('workflowBranchDone'),
    out: t('workflowNext'),
  };
  const name =
    problem.code === 'danglingBranch'
      ? (port[problem.name as keyof typeof port] ?? problem.name)
      : problem.name;
  const text = t(`workflowProblem_${problem.code}`, {
    step: step ? getStepName(step, host.types, t) : (problem.stepId ?? ''),
    name: name ?? '',
  });
  return problem.detail ? `${text} ${problem.detail}` : text;
}

/** Renders the list of problems. */
export function render(host: WarWorkflowDesigner, t: Translate) {
  if (!getFeatureController(host, 'validation')) return undefined;
  const { problems } = host.ui;
  return html`<section
    class="problems"
    part="problems"
    aria-label=${t('workflowProblems')}
  >
    <h3 role="status">
      ${problems.length ? t('workflowProblemCount', { count: problems.length }) : t('workflowNoProblems')}
    </h3>
    <ul>
      ${problems.map(
        (problem) =>
          html`<li data-severity=${problem.severity}>
            <button
              type="button"
              ?disabled=${!problem.stepId}
              @click=${() => void host.focusStep(problem.stepId!)}
            >
              ${getProblemText(host, problem, t)}
            </button>
          </li>`,
      )}
    </ul>
  </section>`;
}
