import { css, html, nothing } from 'lit';
import type { WarTextBox } from '../war-text-box.js';
import { runRules, TextBoxAsyncRun } from '../text-box-validation.js';
import type { TextBoxInternals } from './internals.js';

export const styles = css`
  .note[data-severity='warning'] {
    color: var(--war-textbox-warning-color, var(--war-color-warning, Mark));
  }
  .note[data-severity='success'] {
    color: var(
      --war-textbox-success-color,
      var(--war-color-success, CanvasText)
    );
  }
  .note[data-severity='info'] {
    color: var(--war-textbox-info-color, var(--war-color-on-surface-muted));
  }
  :host([data-validation-state='warning']) .field {
    border-color: var(
      --war-textbox-warning-border-color,
      var(--war-color-warning, Mark)
    );
  }
  :host([data-validation-state='success']) .field {
    border-color: var(
      --war-textbox-valid-border-color,
      var(--war-color-success, GrayText)
    );
  }
`;

const runs = new WeakMap<WarTextBox, TextBoxAsyncRun>();

function run(host: WarTextBox): TextBoxAsyncRun {
  let found = runs.get(host);
  if (!found) {
    const self = host as unknown as TextBoxInternals;
    found = new TextBoxAsyncRun(() => {
      self.sync();
      self.requestUpdate();
    });
    runs.set(host, found);
  }
  return found;
}

function other(host: WarTextBox, name: string): string {
  const root = host.form ?? (host.getRootNode() as ParentNode);
  const field = root.querySelector<HTMLInputElement>(`[name="${name}"]`);
  return field?.value ?? '';
}

/** Results of `rules` for the current value, most severe first. */
export function messages(host: WarTextBox) {
  return runRules(
    host.rules ?? [],
    (host as unknown as TextBoxInternals).text,
    (name) => other(host, name),
  );
}

export function error(host: WarTextBox): string {
  return runs.get(host)?.error ?? '';
}

export function pending(host: WarTextBox): boolean {
  return runs.get(host)?.pending ?? false;
}

/** Runs `asyncValidator` for the current value when it is eligible. */
export function update(host: WarTextBox, eligible: boolean): void {
  run(host).update(
    (host as unknown as TextBoxInternals).text,
    host.asyncValidator,
    host.testMode ? 0 : host.asyncDebounce,
    eligible,
  );
}

export function cancel(host: WarTextBox): void {
  runs.get(host)?.cancel();
}

/** Notes of the warning, info and success rules, and the pending note. */
export function render(host: WarTextBox) {
  return html`${messages(host)
    .filter((item) => item.severity !== 'error')
    .map(
      (item) =>
        html`<div
          class="note"
          part=${`message message-${item.severity}`}
          data-severity=${item.severity}
          role="status"
        >
          ${item.message}
        </div>`,
    )}${pending(host) ? html`<div class="note" part="pending" role="status">Checking…</div>` : nothing}`;
}
