/** Modifier clicks, selection commands, their keys and their announcement. */
import type { WorkflowModifierAction } from '@warlockcode/warui-core/workflow-designer/types';
import type { ReactiveController } from 'lit';
import { KeyboardFocus } from './keyboard-focus.js';
import { getSelectableIds } from './lock.js';
import { createMarqueeListener } from './marquee.js';
import { getScope } from './selection-scope.js';
import { computeSelectable, getSelected } from './selection-state.js';
import { isTypingTarget } from './typing-target.js';
import { getStepName } from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

export interface SelectOptions {
  /** Adds to the selection instead of replacing it. */
  readonly append?: boolean;
  /** Moves the keyboard focus to the first selected step. */
  readonly focus?: boolean;
  /** Brings the first selected step into view. */
  readonly scroll?: boolean;
}

export type Modifiers = Pick<MouseEvent, 'shiftKey' | 'ctrlKey' | 'metaKey'>;

function isMac(host: WarWorkflowDesigner): boolean {
  const platform = host.options.platform ?? 'auto';
  if (platform !== 'auto') return platform === 'mac';
  return /Mac|iP(hone|ad|od)/.test(navigator.platform);
}

export class SelectionController implements ReactiveController {
  announcement = '';
  #dispose: (() => void) | undefined;
  readonly keyboard: KeyboardFocus;

  constructor(private readonly host: WarWorkflowDesigner) {
    this.keyboard = new KeyboardFocus(host);
  }

  hostUpdated(): void {
    this.keyboard.apply();
  }

  hostConnected(): void {
    const { host } = this;
    const root = host.shadowRoot!;
    const press = (event: Event) => this.handleKey(event as KeyboardEvent);
    const say = (event: Event) =>
      this.#setAnnouncement(
        (event as CustomEvent<{ current: string[] }>).detail,
      );
    root.addEventListener('keydown', press, true);
    host.addEventListener('war-selection-change', say);
    const closeMarquee = createMarqueeListener(host);
    const closeKeyboard = this.keyboard.listen();
    this.keyboard.apply();
    this.#dispose = () => {
      closeMarquee();
      closeKeyboard();
      root.removeEventListener('keydown', press, true);
      host.removeEventListener('war-selection-change', say);
    };
  }

  hostDisconnected(): void {
    this.#dispose?.();
  }

  get #isMultiple(): boolean {
    return this.host.options.multiSelect !== false;
  }

  /** What a click with these keys does; null when it must be ignored. */
  getAction(keys: Modifiers): WorkflowModifierAction | 'replace' | null {
    const mac = isMac(this.host);
    // Control-click opens the context menu of macOS.
    if (mac && keys.ctrlKey && !keys.metaKey) return null;
    if (!this.#isMultiple) return 'replace';
    const map = {
      shift: 'add',
      ctrl: 'toggle',
      meta: 'toggle',
      ...this.host.options.modifierMap,
    } as const;
    if (keys.shiftKey) return map.shift;
    if (mac && keys.metaKey) return map.meta;
    return !mac && keys.ctrlKey ? map.ctrl : 'replace';
  }

  /** A click on elements while a modifier key is down. */
  handleModified(ids: readonly string[], keys: Modifiers): void {
    const action = this.getAction(keys);
    if (action === 'add') this.add(ids, 'user');
    else if (action === 'toggle') this.toggle(ids, 'user');
    else if (action) this.host.choose(ids);
  }

  add(ids: readonly string[], source: 'user' | 'api' = 'api'): void {
    const next = this.#isMultiple
      ? [...getSelected(this.host), ...ids]
      : ids.slice(-1);
    this.host.choose(next, source);
  }

  toggle(ids: readonly string[], source: 'user' | 'api' = 'api'): void {
    const before = getSelected(this.host);
    const kept = before.filter((id) => !ids.includes(id));
    const added = ids.filter((id) => !before.includes(id));
    const next = [...kept, ...added];
    this.host.choose(this.#isMultiple ? next : added.slice(-1), source);
  }

  async select(
    ids: readonly string[],
    { append, focus, scroll }: SelectOptions = {},
  ): Promise<void> {
    await this.host.updateComplete;
    const known = getSelectableIds(
      this.host.flow,
      this.host.options,
      computeSelectable(this.host, ids),
    );
    const unknown = ids.filter((id) => !known.includes(id));
    if (unknown.length)
      console.warn(
        `war-workflow-designer: cannot select ${unknown.join(', ')}`,
      );
    if (append) this.add(known);
    else this.host.choose(this.#isMultiple ? known : known.slice(0, 1), 'api');
    const [first] = known;
    if (first === undefined) return;
    if (focus) await this.host.focusElement(first);
    else if (scroll) await this.host.reveal(first);
  }

  deselect(ids: readonly string[]): void {
    const next = getSelected(this.host).filter((id) => !ids.includes(id));
    this.host.choose(next, 'api');
  }

  selectAll(source: 'user' | 'api' = 'api'): void {
    if (this.#isMultiple) this.host.choose(getScope(this.host), source);
  }

  invert(source: 'user' | 'api' = 'api'): void {
    if (!this.#isMultiple) return;
    const before = new Set(getSelected(this.host));
    const next = getScope(this.host).filter((id) => !before.has(id));
    this.host.choose(next, source);
  }

  /** The command of a key, with the keys of the application first. */
  #getCommand(key: string): (() => void) | undefined {
    const keys = {
      selectAll: 'mod+a',
      invertSelection: [],
      clearSelection: 'escape',
      ...this.host.options.keyBindings,
    };
    const is = (name: keyof typeof keys) => [keys[name]].flat().includes(key);
    if (is('selectAll')) return () => this.selectAll('user');
    if (is('invertSelection')) return () => this.invert('user');
    if (is('clearSelection') && getSelected(this.host).length)
      return () => this.host.choose([]);
    return undefined;
  }

  handleKey(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.altKey || isTypingTarget(event)) return;
    if (event.key === ' ') return this.#handleSpace(event);
    const { connectingFrom, resizing } = this.host.ui;
    // Escape first leaves what is in progress.
    if (event.key === 'Escape' && (connectingFrom ?? resizing) !== null) return;
    const mod = event.ctrlKey || event.metaKey ? 'mod+' : '';
    const run = this.#getCommand(`${mod}${event.key.toLowerCase()}`);
    if (!run) return;
    event.preventDefault();
    event.stopPropagation();
    run();
  }

  /** Space toggles the focused step and Shift+Space adds it. */
  #handleSpace(event: KeyboardEvent): void {
    const data = (event.composedPath()[0] as HTMLElement).dataset;
    const id = data?.nodeId ?? data?.step;
    if (id === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.shiftKey) this.add([id], 'user');
    else this.toggle([id], 'user');
  }

  #setAnnouncement({ current }: { current: readonly string[] }): void {
    const t = this.host.getText;
    const step = this.host.flow.steps.find((item) => item.id === current[0]);
    if (!current.length) this.announcement = t('workflowSelectionCleared');
    else if (current.length === 1 && step)
      this.announcement = t('workflowSelected', {
        name: getStepName(step, this.host.types, t),
      });
    else
      this.announcement = t('workflowSelectedCount', { count: current.length });
    this.host.requestUpdate();
  }
}
