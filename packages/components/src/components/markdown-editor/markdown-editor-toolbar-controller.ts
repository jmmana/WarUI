/** The behaviour of one editor's toolbar: states, clicks, keys and overflow. */
import { loadFeature, type WarFeatureController } from '../../base/features.js';
import { getStates } from './features/commands.js';
import { handleCommand } from './markdown-editor-command-run.js';
import {
  getCommandInfo,
  isCommandEnabled,
} from './markdown-editor-command-table.js';
import { getMarkdownEditorHost } from './markdown-editor-host.js';
import { getShortcutLabel } from './markdown-editor-keyboard.js';
import { getMessage } from './markdown-editor-messages.js';
import {
  getNextButton,
  getOverflowIds,
  getToolbarButtons,
} from './markdown-editor-toolbar-focus.js';
import {
  handleMenuDismiss,
  setMenuPlace,
} from './markdown-editor-toolbar-menu.js';
import {
  getToolbarEntries,
  getToolbarOptions,
  type ToolbarEntry,
} from './markdown-editor-toolbar-items.js';
import {
  renderBar,
  type ToolbarButton,
  type ToolbarView,
} from './markdown-editor-toolbar-view.js';
import type { WarMarkdownEditor } from './war-markdown-editor.js';

const EVENTS = ['war-selectionchange', 'war-change', 'war-modechange'];

const getIds = (entries: readonly ToolbarEntry[]): string[] =>
  entries.flatMap((entry) =>
    entry.kind === 'item'
      ? [entry.id]
      : entry.kind === 'group'
        ? getIds(entry.entries)
        : [],
  );

/** One editor's toolbar. */
export class MdToolbarController implements WarFeatureController, ToolbarView {
  overflowed: ReadonlySet<string> = new Set();
  isMenuOpen = false;
  active: string | undefined;
  #states: Record<string, boolean | 'mixed'> | undefined;
  #warned = new Set<string>();
  #frame = 0;
  #observer: ResizeObserver | undefined;
  #stopDismiss: (() => void) | undefined;

  constructor(readonly editor: WarMarkdownEditor) {}

  hostConnected(): void {
    for (const name of EVENTS)
      this.editor.addEventListener(name, this.#handleSchedule);
    this.editor.addEventListener('keydown', this.#handleShortcut);
    if (typeof ResizeObserver !== 'undefined') {
      this.#observer = new ResizeObserver(this.#handleSchedule);
      this.#observer.observe(this.editor);
    }
    // Its controller reports the pressed states as they change.
    void loadFeature(this.editor, 'commands');
  }

  hostDisconnected(): void {
    for (const name of EVENTS)
      this.editor.removeEventListener(name, this.#handleSchedule);
    this.editor.removeEventListener('keydown', this.#handleShortcut);
    this.#observer?.disconnect();
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
    this.isMenuOpen = false;
    this.#handleMenu();
  }

  hostUpdated(): void {
    const bar = this.editor.renderRoot.querySelector<HTMLElement>('.toolbar');
    this.#setOverflow(
      bar?.dataset['overflow'] === 'menu' ? getOverflowIds(bar) : [],
    );
    this.#handleMenu();
  }

  render(): unknown {
    const options = getToolbarOptions(this.editor.toolbar);
    if (!options) return null;
    const entries = getToolbarEntries(
      options,
      (id) => !!getCommandInfo(this.editor, id),
      (id, reason) => this.#emitWarning(id, reason),
    );
    const ids = getIds(entries).filter((id) => !this.overflowed.has(id));
    if (this.overflowed.size) ids.push('more');
    if (!this.active || !ids.includes(this.active)) this.active = ids[0];
    this.#states ??= getStates(this.editor);
    return renderBar(getMarkdownEditorHost(this.editor), this, entries, options);
  }

  getButton = (id: string): ToolbarButton => {
    const command = getCommandInfo(this.editor, id);
    const host = getMarkdownEditorHost(this.editor);
    const label = command?.label ?? id;
    return {
      label:
        command?.source === 'built-in'
          ? getMessage(host, `cmd_${id}`, label)
          : label,
      shortcut: command?.shortcut && getShortcutLabel(host, command.shortcut),
      pressed: command?.toggle ? (this.#states?.[id] ?? false) : undefined,
      disabled: !isCommandEnabled(this.editor, id),
    };
  };

  handleClick = (id: string): void => {
    if (!isCommandEnabled(this.editor, id)) return;
    this.active = this.overflowed.has(id) ? 'more' : id;
    this.isMenuOpen = false;
    void handleCommand(this.editor, id, undefined, { source: 'toolbar' }).then(
      this.#handleSchedule,
    );
    this.editor.requestUpdate();
    this.editor.focus();
  };

  handleMore = (open: boolean): void => {
    this.isMenuOpen = open;
    this.active = 'more';
    this.editor.requestUpdate();
    if (open) this.#focus('.toolbar-menu button');
  };

  handleKey = (event: KeyboardEvent): void => {
    const from = event.composedPath()[0] as HTMLButtonElement;
    const inMenu = !!from.closest?.('.toolbar-menu');
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (!inMenu) return this.editor.focus();
      this.handleMore(false);
      return this.#focus('.more');
    }
    const options = getToolbarOptions(this.editor.toolbar);
    const next = getNextButton(
      getToolbarButtons(this.editor.renderRoot, inMenu),
      from,
      event.key,
      {
        isRtl: getComputedStyle(this.editor).direction === 'rtl',
        isLooping: options?.loopNavigation !== false,
        isVertical: inMenu,
      },
    );
    if (!next) return;
    event.preventDefault();
    event.stopPropagation();
    if (!inMenu) {
      this.active = next.dataset['command'];
      this.isMenuOpen = false;
      this.editor.requestUpdate();
    }
    next.focus();
  };

  focusToolbar(): void {
    this.#focus(`.toolbar [data-command="${this.active}"]`);
  }

  /** Places an open menu and listens for what closes it, only while open. */
  #handleMenu(): void {
    if (!this.isMenuOpen) {
      this.#stopDismiss?.();
      this.#stopDismiss = undefined;
      return;
    }
    setMenuPlace(
      this.editor.renderRoot,
      getComputedStyle(this.editor).direction === 'rtl',
    );
    this.#stopDismiss ??= handleMenuDismiss(this.editor, () => {
      const active = this.editor.shadowRoot?.activeElement;
      this.handleMore(false);
      if (active?.closest('.toolbar-menu')) this.#focus('.more');
    });
  }

  /** Focuses a part of the toolbar once drawn, without scrolling the page. */
  #focus(selector: string): void {
    void this.editor.updateComplete.then(() =>
      this.editor.renderRoot
        .querySelector<HTMLElement>(selector)
        ?.focus({ preventScroll: true }),
    );
  }

  #handleShortcut = (event: KeyboardEvent): void => {
    const options = getToolbarOptions(this.editor.toolbar);
    if (!options) return;
    const parts = (options.focusShortcut ?? 'Alt+F10').split('+');
    const isMatch =
      event.key === parts.at(-1) &&
      event.altKey === parts.includes('Alt') &&
      event.shiftKey === parts.includes('Shift') &&
      (event.ctrlKey || event.metaKey) === parts.includes('Mod');
    if (!isMatch) return;
    event.preventDefault();
    this.focusToolbar();
  };

  /** Works the pressed states out again, at most once per frame. */
  #handleSchedule = (): void => {
    this.#frame ||= requestAnimationFrame(() => {
      this.#frame = 0;
      this.#states = undefined;
      this.editor.requestUpdate();
    });
  };

  #setOverflow(ids: string[]): void {
    if (ids.join() === [...this.overflowed].join()) return;
    const focused = (
      this.editor.shadowRoot?.activeElement as HTMLElement | null
    )?.dataset['command'];
    this.overflowed = new Set(ids);
    if (ids.length === 0) this.isMenuOpen = false;
    if (focused && ids.includes(focused)) {
      this.active = 'more';
      this.#focus('.more');
    }
    this.#emit('war-overflowchange', { ids });
    this.editor.requestUpdate();
  }

  #emitWarning(id: string, reason: 'unknown' | 'duplicate'): void {
    const key = `${reason}:${id}`;
    if (this.#warned.has(key)) return;
    this.#warned.add(key);
    this.#emit('war-toolbarwarning', { id, reason });
  }

  #emit(name: string, detail: unknown): void {
    this.editor.dispatchEvent(
      new CustomEvent(name, { detail, bubbles: true, composed: true }),
    );
  }
}
