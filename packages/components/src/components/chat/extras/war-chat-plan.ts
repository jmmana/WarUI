import { WarChatExtra } from './base.js';
import { css, type TemplateResult, html, nothing } from 'lit';
import { type ChatPlanTask, planProgress } from './core.js';

/**
 * Plan and task checklist with progress (CHAT-A07-F06).
 * @tag war-chat-plan
 * @csspart summary - "2 of 5 done".
 * @csspart task - One task row.
 * @csspart state - The state mark.
 */
export class WarChatPlan extends WarChatExtra {
  static override styles = [
    WarChatExtra.styles,
    css`
      :host {
        display: block;
      }
      ul {
        list-style: none;
        margin: 0;
        padding-inline-start: var(--war-space-md, 1rem);
      }
      [data-state='done'] > [part='state'] {
        color: var(--war-color-success);
      }
      [data-state='doing'] > [part='state'] {
        color: var(--war-color-primary);
      }
      [data-state='error'] > [part='state'] {
        color: var(--war-color-error);
      }
    `,
  ];
  static override properties = { ...WarChatExtra.properties, tasks: { attribute: false } };
  declare tasks: ChatPlanTask[];

  constructor() {
    super();
    this.tasks = [];
  }

  private list(tasks: readonly ChatPlanTask[]): TemplateResult {
    const mark = { todo: '○', doing: '◐', done: '●', error: '✕' };
    const words = { todo: 'to do', doing: 'in progress', done: 'done', error: 'failed' };
    return html`<ul>
      ${tasks.map(
        (t) => html`<li part="task" data-state=${t.state}>
          <span part="state" role="img" aria-label=${words[t.state]}>${mark[t.state]}</span>
          ${t.label}${t.children?.length ? this.list(t.children) : nothing}
        </li>`,
      )}
    </ul>`;
  }

  protected override render() {
    const p = planProgress(this.tasks);
    return html`<div part="summary" role="status" aria-label=${this.t.planLabel}>
        ${this.f(this.t.planProgress, { done: p.done, total: p.total })}
      </div>
      ${this.list(this.tasks)}`;
  }
}
