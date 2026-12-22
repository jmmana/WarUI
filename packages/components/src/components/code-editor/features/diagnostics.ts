/** Markers given by the application, their list and next and previous. */
import { getBridge } from '../code-editor-shared.js';
import type { CodeDiagnostic } from '@warlockcode/warui-core/code-view';
import { css, html, type TemplateResult } from 'lit';
import type { WarFeatureController } from '../../../base/features.js';
import type { CodeEditorHost } from '../code-editor-bridge.js';
import {
  formatDiagnostic,
  getDiagnosticMarks,
  getDiagnostics,
  focusDiagnostic,
} from '../code-editor-diagnostics-model.js';

export { applyDiagnosticStep } from '../code-editor-diagnostics-model.js';

export const styles = css`
  .problems {
    margin: 0;
    padding: 0.25rem;
    max-block-size: 8rem;
    overflow: auto;
    border-block-start: 1px solid var(--war-color-border-subtle);
    list-style: none;
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  .problems button {
    inline-size: 100%;
    padding: 0.125rem 0.5rem;
    border: 0;
    border-inline-start: 3px solid var(--war-color-danger);
    background: transparent;
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }
  .problems button:hover,
  .problems button:focus-visible {
    background: color-mix(in srgb, currentColor 8%, transparent);
  }
  .problems [data-severity='warning'] {
    border-inline-start-color: var(--war-color-warning);
  }
  .problems [data-severity='info'] {
    border-inline-start-color: var(--war-color-info);
  }
`;

const LISTS = new WeakMap<CodeEditorHost, CodeDiagnostic[]>();

/** The list under the text; nothing when there is nothing to report. */
export function render(host: CodeEditorHost): TemplateResult | '' {
  const list = LISTS.get(host);
  if (!list?.length) return '';
  return html`<ul
    class="problems"
    part="problems"
    aria-label=${getBridge(host).text('codeEditorProblems')}
  >
    ${list.map(
      (d) =>
        html`<li>
          <button
            type="button"
            part="problem"
            data-severity=${d.severity}
            @click=${() => focusDiagnostic(host, d)}
          >
            ${formatDiagnostic(host, d)}
          </button>
        </li>`,
    )}
  </ul>`;
}

/** Recomputes the marks when the diagnostics or the text change. */
export function createController(host: CodeEditorHost): WarFeatureController {
  let source: unknown;
  let text: string | undefined;
  const sync = (): void => {
    if (source === host.diagnostics && text === host.value) return;
    source = host.diagnostics;
    text = host.value;
    const list = getDiagnostics(host);
    LISTS.set(host, list);
    const lines = String(text ?? '').split(/\r\n?|\n/);
    getBridge(host).marks.set('diagnostics', getDiagnosticMarks(list, lines));
  };
  return {
    willUpdate: sync,
    hostConnected: () => host.requestUpdate(),
  };
}
