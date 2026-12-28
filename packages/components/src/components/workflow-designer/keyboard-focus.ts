/**
 * Moving the focus without a pointer: war-diagram keeps one tab stop and moves
 * by the arrows; this adds the modes, the names, the connections and the event.
 */
import type { WorkflowDirection } from '@warlockcode/warui-core/workflow-designer/types';
import { getLocked } from './lock.js';
import { getGraphTarget, getNearest, getNeighbours } from './focus-order.js';
import { getStepName, getTypeName } from './texts.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

interface Canvas extends HTMLElement {
  a11yArrowNavigation: 'spatial' | 'order' | 'off';
  a11yNodeRoleDescription: string;
  a11yGetNodeLabel: ((node: { id: string }) => string | undefined) | undefined;
  model: { nodes: readonly { id: string; x: number; y: number }[] };
  updateComplete: Promise<unknown>;
}

const ARROWS: Readonly<Record<string, WorkflowDirection>> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

export class KeyboardFocus {
  focusedId: string | null = null;
  /** The last step that had the focus, and where it was. */
  #last: { id: string; x: number; y: number } | undefined;
  readonly #getLabel: (node: { id: string }) => string | undefined;

  constructor(private readonly host: WarWorkflowDesigner) {
    this.#getLabel = (node) => this.#getStepDescription(node.id);
  }

  get #canvas(): Canvas | null {
    return this.host.renderRoot.querySelector<Canvas>('war-diagram');
  }

  /** Listens for the keys and the focus; returns what undoes it. */
  listen(): () => void {
    const root = this.host.shadowRoot!;
    const press = (event: Event) => this.#handleKey(event as KeyboardEvent);
    const move = (event: Event) =>
      this.#handleFocus(event as CustomEvent<{ next: string | null }>);
    root.addEventListener('keydown', press, true);
    root.addEventListener('war-focus-change', move);
    return () => {
      root.removeEventListener('keydown', press, true);
      root.removeEventListener('war-focus-change', move);
    };
  }

  /** Gives the drawn diagram its mode and names, after each update. */
  apply(): void {
    const canvas = this.#canvas;
    if (!canvas) return;
    const { keyboardNavigation, navigationMode, showFocusRing } =
      this.host.options;
    const order = (navigationMode ?? 'spatial') === 'spatial';
    canvas.a11yArrowNavigation =
      keyboardNavigation === false ? 'off' : order ? 'spatial' : 'order';
    canvas.a11yNodeRoleDescription = this.host.getText('workflowStepRole');
    canvas.a11yGetNodeLabel = this.#getLabel;
    canvas.toggleAttribute('data-no-focus-ring', showFocusRing === false);
    void canvas.updateComplete.then(() => {
      canvas.shadowRoot
        ?.querySelector('svg[part="surface"]')
        ?.setAttribute(
          'aria-roledescription',
          this.host.getText('workflowDiagramRole'),
        );
      this.#handleRemoval(canvas);
    });
  }

  /** The name of a step: what it is and what it is connected to. */
  #getStepDescription(id: string): string | undefined {
    const { flow, types, getText: t } = this.host;
    const name = (stepId: string) => {
      const step = flow.steps.find((item) => item.id === stepId);
      return step ? getStepName(step, types, t) : t('workflowMissingStep');
    };
    const step = flow.steps.find((item) => item.id === id);
    if (!step) return undefined;
    const { next, previous } = getNeighbours(flow, id);
    const list = (ids: string[]) =>
      ids.map(name).join(', ') || t('workflowNone');
    const isLocked = getLocked(flow).has(id);
    return t('workflowNodeLabel', {
      name: isLocked ? `${name(id)}, ${t('workflowLockedState')}` : name(id),
      type: getTypeName(types.get(step.type), t),
      from: list(previous),
      to: list(next),
    });
  }

  #handleFocus(event: CustomEvent<{ next: string | null }>): void {
    event.stopPropagation();
    const previous = this.focusedId;
    const { next } = event.detail;
    const isStep = this.host.flow.steps.some((step) => step.id === next);
    this.focusedId = next;
    const node = this.#canvas?.model.nodes.find((item) => item.id === next);
    if (node && isStep) this.#last = { id: node.id, x: node.x, y: node.y };
    this.#setFocusedCard(next);
    // The ring of the card stands for the outline the browser draws.
    const drawn = next === null || !isStep ? null : this.#getDrawnNode(next);
    if (drawn) drawn.style.outline = 'none';
    if (previous !== next)
      this.host.notify('focus-change', { focusedId: next, previous });
  }

  #getDrawnNode(id: string): SVGElement | null | undefined {
    return this.#canvas?.shadowRoot?.querySelector<SVGElement>(
      `[data-node-id="${CSS.escape(id)}"]`,
    );
  }

  #setFocusedCard(id: string | null): void {
    for (const card of this.host.renderRoot.querySelectorAll<HTMLElement>(
      '.card',
    ))
      card.toggleAttribute('data-focused', card.dataset.place === id);
  }

  /** The focused step was removed: the nearest one takes the focus. */
  #handleRemoval(canvas: Canvas): void {
    const last = this.#last;
    if (!last || this.host.flow.steps.some((step) => step.id === last.id))
      return;
    this.#last = undefined;
    const doc = this.host.ownerDocument;
    // Never takes the focus away from something else.
    const isLost =
      doc.activeElement === doc.body ||
      (doc.activeElement === this.host && !this.host.shadowRoot?.activeElement);
    const steps = new Set(this.host.flow.steps.map((step) => step.id));
    const places = canvas.model.nodes.filter((node) => steps.has(node.id));
    const nearest = getNearest(places, last);
    if (isLost && nearest !== undefined) void this.host.focusElement(nearest);
  }

  #handleKey(event: KeyboardEvent): void {
    if (
      event.defaultPrevented ||
      this.host.ui.resizing !== null ||
      this.host.options.keyboardNavigation === false
    )
      return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.composedPath()[0] as HTMLElement;
    const link = target.closest?.<HTMLElement>('.link[data-edge]');
    const id = target.dataset?.nodeId;
    const isDone = link
      ? this.#handleLinkKey(link.dataset.edge!, event)
      : id !== undefined && this.#handleStepKey(id, event);
    if (!isDone) return;
    event.preventDefault();
    event.stopPropagation();
  }

  /** True when the key was used on a step. */
  #handleStepKey(id: string, event: KeyboardEvent): boolean {
    const { options, flow } = this.host;
    const arrow = ARROWS[event.key];
    if (arrow && options.navigationMode === 'graph-order') {
      const horizontal = this.host.orientation === 'horizontal';
      const to = getGraphTarget(flow, id, arrow, horizontal);
      if (to !== undefined) void this.host.focusElement(to);
      return true;
    }
    if (event.key === 'Tab' && options.navigationMode === 'tab-order')
      return this.#handleTab(id, event.shiftKey ? -1 : 1);
    if (event.key === 'l') return this.#focusLink(id);
    if (event.key !== 'Enter' || this.host.ui.connectingFrom !== null)
      return false;
    void this.#openEditor(id);
    return true;
  }

  /** The next step in document order; past the last one Tab leaves. */
  #handleTab(id: string, step: number): boolean {
    const ids = this.#canvas?.model.nodes.map((node) => node.id) ?? [];
    const next = ids[ids.indexOf(id) + step];
    if (next === undefined) return false;
    void this.host.focusElement(next);
    return true;
  }

  /** Focuses the button of a connection that leaves `id`, after `after`. */
  #focusLink(id: string, after?: string): boolean {
    const links = this.host.flow.connections.filter((c) => c.from === id);
    const start = links.findIndex((c) => c.id === after) + 1;
    for (let offset = 0; offset < links.length; offset++) {
      const { id: link } = links[(start + offset) % links.length]!;
      const button = this.host.renderRoot.querySelector<HTMLElement>(
        `.link[data-edge="${CSS.escape(link)}"] .insert`,
      );
      if (!button) continue;
      button.focus();
      return true;
    }
    return false;
  }

  #handleLinkKey(edge: string, event: KeyboardEvent): boolean {
    const from = this.host.flow.connections.find((c) => c.id === edge)?.from;
    if (typeof from !== 'string') return false;
    if (event.key === 'l') return this.#focusLink(from, edge);
    if (event.key !== 'Escape') return false;
    void this.host.focusElement(from);
    return true;
  }

  /** Enter edits the name where that is on, and the properties elsewhere. */
  async #openEditor(id: string): Promise<void> {
    this.host.choose([id]);
    const { options, isLocked } = this.host;
    if (options.labelEditing?.enabled && !isLocked) {
      await this.host.startLabelEdit(id);
      return;
    }
    await this.host.updateComplete;
    this.host.renderRoot
      .querySelector<HTMLElement>(
        '[part="properties"] :is(input, select, textarea)',
      )
      ?.focus();
  }
}
