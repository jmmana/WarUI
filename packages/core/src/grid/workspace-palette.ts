/**
 * The command palette of `<war-grid>`. It downloads the first time it opens.
 */
import type { WarGridElement } from './element.js';
import type { WarGridTexts } from './element-texts.js';
import type { WarGridCommand, WarGridCommandPaletteOptions } from './element-workspace.js';

type Row = Record<string, unknown>;

/** Closes the palette, giving the focus back unless told not to. */
type Shut = (refocus?: boolean) => void;

/** What the palette borrows from the workspace of its grid. */
export interface PaletteContext {
  readonly element: WarGridElement<Row>;
  words: () => WarGridTexts;
  make: <K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, content?: string) => HTMLElementTagNameMap[K];
  readonly options: WarGridCommandPaletteOptions;
  readonly uid: string;
  readonly recent: readonly string[];
  allCommands: () => readonly WarGridCommand[];
  commandScore: (query: string, text: string) => number;
  formatShortcut: (shortcut: string) => string;
  enabled: (command: WarGridCommand) => boolean;
  execute: (id: string, args: unknown, source: string) => boolean;
  closed: () => void;
}

export function open(deps: PaletteContext, frame: HTMLElement): Shut {
  const { element, words, make, options, recent, allCommands, commandScore, formatShortcut, enabled, execute } = deps;
  const doc = element.ownerDocument;
  const text = words();
  const before = doc.activeElement;
  const uid = deps.uid;
  const back = make('div', 'wg-palette-backdrop');
  const box = make('div', 'wg-palette');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', text.paletteLabel);
  const input = make('input');
  input.type = 'text';
  input.placeholder = text.palettePlaceholder;
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-label', text.paletteLabel);
  input.setAttribute('aria-expanded', 'true');
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-controls', `${uid}-list`);
  const list = make('ul');
  list.id = `${uid}-list`;
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', text.paletteLabel);
  let results: WarGridCommand[] = [];
  let active = 0;
  const mark = () => {
    [...list.children].forEach((node, index) =>
      node.setAttribute('aria-selected', String(index === active)),
    );
    const current = list.children[active] as HTMLElement | undefined;
    if (current) {
      input.setAttribute('aria-activedescendant', current.id);
      current.scrollIntoView?.({ block: 'nearest' });
    } else input.removeAttribute('aria-activedescendant');
  };
  const draw = () => {
    const all = allCommands();
    const query = input.value.trim();
    const count = options.recentCount ?? 5;
    const first = recent.slice(0, count);
    const ranked = all
      .map((command, order) => ({
        command,
        order,
        score: query ? commandScore(query, command.label) : 0,
        recent: first.indexOf(command.id),
      }))
      .filter((item) => item.score >= 0)
      .sort(
        (a, b) =>
          a.score - b.score ||
          (a.recent < 0 ? count : a.recent) -
            (b.recent < 0 ? count : b.recent) ||
          a.order - b.order,
      );
    results = ranked
      .slice(0, options.maxResults ?? 20)
      .map((item) => item.command);
    active = 0;
    list.replaceChildren(
      ...results.map((command, index) => {
        const item = make('li');
        item.id = `${uid}-${index}`;
        item.setAttribute('role', 'option');
        item.dataset['command'] = command.id;
        if (!enabled(command)) item.setAttribute('aria-disabled', 'true');
        item.append(make('span', 'wg-palette-label', command.label));
        const meta = [
          first.includes(command.id) && !query ? text.paletteRecent : '',
          command.category ?? text.catCustom,
        ]
          .filter(Boolean)
          .join(' · ');
        item.append(make('span', 'wg-palette-meta', meta));
        if (command.shortcut)
          item.append(make('kbd', '', formatShortcut(command.shortcut)));
        item.addEventListener('click', () => run(index));
        return item;
      }),
    );
    if (!results.length) {
      const none = make('li', 'wg-palette-empty', text.paletteEmpty);
      none.setAttribute('role', 'presentation');
      list.append(none);
    }
    mark();
  };
  const shut = (refocus = true) => {
    back.remove();
    box.remove();
    deps.closed();
    if (refocus && before instanceof HTMLElement && before.isConnected)
      before.focus();
    else if (refocus) element.focus();
  };
  const run = (index: number) => {
    const command = results[index];
    if (!command || !enabled(command)) return;
    shut();
    execute(command.id, undefined, 'palette');
  };
  input.addEventListener('input', draw);
  box.addEventListener('keydown', (event) => {
    event.stopPropagation();
    if (event.key === 'Escape') {
      event.preventDefault();
      shut();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!results.length) return;
      active =
        (active + (event.key === 'ArrowDown' ? 1 : -1) + results.length) %
        results.length;
      mark();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      run(active);
    } else if (event.key === 'Tab') event.preventDefault();
  });
  back.addEventListener('pointerdown', () => shut(false));
  box.append(input, list);
  frame.append(back, box);
  draw();
  input.focus();
  return shut;
}
