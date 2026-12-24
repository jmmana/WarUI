/** `history.showPanel`: the list of the steps, to go to one of them. */
import { html, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { getState } from './grid-state.js';
import { getHistory } from './history-entries.js';
import { applyJump } from './history-jump.js';
import { getHistoryOptions } from './history-options.js';
import type { GridContext } from './features/grid.js';

/** Up, Down, Home and End move; Enter and Space go to the step. */
function handleKey(context: GridContext, event: KeyboardEvent): void {
  const option = event.target as HTMLElement;
  const all = [
    ...option.parentElement!.querySelectorAll<HTMLElement>('[role="option"]'),
  ];
  const at = all.indexOf(option);
  const next: Record<string, number> = {
    ArrowUp: at - 1,
    ArrowDown: at + 1,
    Home: 0,
    End: all.length - 1,
  };
  if (event.key === 'Enter' || event.key === ' ')
    void applyJump(context, Number(option.dataset['index']), false);
  else if (event.key in next) {
    const found = all[next[event.key]!];
    if (!found) return;
    for (const one of all) one.tabIndex = one === found ? 0 : -1;
    found.focus();
  } else return;
  event.preventDefault();
}

/** `main` with the list beside it; alone until there is a step to list. */
export function renderHistory(
  context: GridContext,
  main: TemplateResult,
): TemplateResult {
  const { host, text } = context;
  if (!getHistoryOptions(host).showPanel) return main;
  const entries = getHistory(host);
  if (!entries.length) return main;
  const now = getState(host).past.length;
  const stop = entries.some((entry) => entry.index === now)
    ? now
    : entries.at(-1)!.index;
  const list = html`<div
      class="history"
      part="history"
      role="listbox"
      aria-label=${text('propertyGridHistory')}
      @keydown=${(event: KeyboardEvent) => handleKey(context, event)}
    >
      ${repeat(
        entries,
        (entry) => entry.index,
        (entry) =>
          html`<div
            role="option"
            part="history-entry"
            data-index=${entry.index}
            tabindex=${entry.index === stop ? 0 : -1}
            title=${entry.label}
            aria-selected=${entry.index === now}
            aria-current=${entry.index === now ? 'step' : nothing}
            aria-describedby=${entry.kind === 'redo' ? 'history-undone' : nothing}
            @click=${() => applyJump(context, entry.index, false)}
          >
            ${entry.label}
          </div>`,
      )}
    </div>
    <span id="history-undone" class="hidden"
      >${text('propertyGridUndoneStep')}</span
    >`;
  // A list has to have options, so it shows with the first step.
  return html`<div class="with-history">${main}${list}</div>`;
}
