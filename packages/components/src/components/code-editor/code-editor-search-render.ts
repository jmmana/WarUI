import { css, html, type TemplateResult } from 'lit';
import type { SearchOptions } from '@warlockcode/warui-core/code-view';
import type { EditorBridge } from './code-editor-bridge.js';
import type { SearchState } from './code-editor-search-model.js';

/** What the find bar asks of its controller. */
export interface SearchActions {
  setQuery(query: string): void;
  setReplacement(text: string): void;
  toggleOption(name: keyof SearchOptions): void;
  step(by: number): void;
  replace(isAll: boolean): void;
  goTo(line: number): void;
  close(): void;
  handleKey(event: KeyboardEvent): void;
}

export const codeEditorSearchStyles = css`
  .find {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;
    padding: 0.25rem 0.5rem;
    border-block-end: 1px solid var(--war-color-border-subtle);
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  .find input {
    flex: 1 1 8rem;
  }
  .find .count {
    min-inline-size: 5rem;
    text-align: center;
  }
  .find .break {
    flex-basis: 100%;
  }
`;

/** A button with a short picture and its name. */
function renderButton(
  label: string,
  glyph: string,
  run: () => void,
  pressed?: boolean,
): TemplateResult {
  return html`<button
    type="button"
    aria-label=${label}
    title=${label}
    aria-pressed=${pressed === undefined ? 'false' : String(pressed)}
    @click=${run}
  >
    ${glyph}
  </button>`;
}

/** The "go to line" bar. */
function renderGoTo(
  bridge: EditorBridge,
  actions: SearchActions,
): TemplateResult {
  const total = bridge.state().text.split('\n').length;
  const label = bridge.text('codeEditorGoToLine', { total });
  return html`<form
    class="find"
    part="find"
    @keydown=${(e: KeyboardEvent) => actions.handleKey(e)}
    @submit=${(e: Event) => {
      e.preventDefault();
      const field = (e.target as HTMLFormElement).querySelector('input')!;
      actions.goTo(Number(field.value));
    }}
  >
    <input type="number" min="1" max=${total} aria-label=${label}
      placeholder=${label} />
    <button type="submit">${bridge.text('codeEditorGo')}</button>
    ${renderButton(bridge.text('codeEditorClose'), '✕', () => actions.close())}
  </form>`;
}

/** The count of matches, or why there are none. */
function getCount(bridge: EditorBridge, state: SearchState): string {
  if (!state.query) return '';
  if (state.isBadPattern) return bridge.text('codeEditorBadPattern');
  if (!state.matches.length) return bridge.text('codeEditorNoMatches');
  return bridge.text('codeEditorMatch', {
    index: state.index + 1,
    total: state.matches.length,
  });
}

/** The replace field and its two buttons. */
function renderReplace(
  bridge: EditorBridge,
  state: SearchState,
  actions: SearchActions,
): TemplateResult {
  const label = bridge.text('codeEditorReplaceWith');
  return html`<span class="break"></span>
    <input
      class="replacement"
      aria-label=${label}
      placeholder=${label}
      .value=${state.replacement}
      @input=${(e: Event) =>
        actions.setReplacement((e.target as HTMLInputElement).value)}
    />
    <button type="button" class="one" @click=${() => actions.replace(false)}>
      ${bridge.text('codeEditorReplace')}
    </button>
    <button type="button" class="all" @click=${() => actions.replace(true)}>
      ${bridge.text('codeEditorReplaceAll')}
    </button>`;
}

/** The find, replace or go-to-line bar; nothing while closed. */
export function renderSearchPanel(
  bridge: EditorBridge,
  state: SearchState,
  actions: SearchActions,
): TemplateResult | '' {
  if (!state.mode) return '';
  if (state.mode === 'goto') return renderGoTo(bridge, actions);
  const label = bridge.text('codeEditorFind');
  const toggle = (name: keyof SearchOptions, key: string, glyph: string) =>
    renderButton(
      bridge.text(key),
      glyph,
      () => actions.toggleOption(name),
      !!state.options[name],
    );
  return html`<div
    class="find"
    part="find"
    role="search"
    @keydown=${(e: KeyboardEvent) => actions.handleKey(e)}
  >
    <input
      class="query"
      aria-label=${label}
      placeholder=${label}
      .value=${state.query}
      @input=${(e: Event) =>
        actions.setQuery((e.target as HTMLInputElement).value)}
    />
    ${toggle('caseSensitive', 'codeEditorMatchCase', 'Aa')}
    ${toggle('wholeWord', 'codeEditorWholeWord', 'W')}
    ${toggle('regex', 'codeEditorRegex', '.*')}
    <span class="count" role="status">${getCount(bridge, state)}</span>
    ${renderButton(bridge.text('codeEditorPrevious'), '↑', () => actions.step(-1))}
    ${renderButton(bridge.text('codeEditorNext'), '↓', () => actions.step(1))}
    ${renderButton(bridge.text('codeEditorClose'), '✕', () => actions.close())}
    ${state.mode === 'replace' ? renderReplace(bridge, state, actions) : ''}
  </div>`;
}
