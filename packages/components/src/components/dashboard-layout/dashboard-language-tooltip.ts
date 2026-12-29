/** One tooltip for the chrome: shown on hover and focus, closed with Escape. */
import type { DashboardLanguageView } from './dashboard-language-panels.js';

export interface DashboardTooltips {
  open(target: Element): void;
  /** Writes the open tooltip again: the language may have changed. */
  sync(): void;
  close(): void;
  dispose(): void;
}

const TARGETS =
  '.grip, .handle, .lock, .overflow > summary, .action, .war-more, .war-dash__restore, .hidden-open > button, [slot^="actions-"], .title, .tile';

/** The keys a control answers to, as catalog keys: alternatives of chords. */
const KEYS: readonly (readonly [string, readonly (readonly string[])[]])[] = [
  ['.grip', [['dashKeySpace'], ['dashKeyCtrl', 'dashKeyArrows']]],
  ['.handle', [['dashKeyShift', 'dashKeyArrows']]],
  ['.war-more, summary', [['dashKeyEnter']]],
  ['.war-dash__restore, .hidden-open > button', [['dashKeyEscape']]],
];

/** True when the text does not fit in its box. */
const isCut = (node: HTMLElement) =>
  node.scrollWidth > node.clientWidth || node.scrollHeight > node.clientHeight;

/** The name of a control, with its keys when hints are on. */
function formatTip(view: DashboardLanguageView, target: Element): string {
  const name = (
    target.getAttribute('aria-label') ??
    target.textContent ??
    ''
  ).trim();
  const keys = KEYS.find(([selector]) => target.matches(selector))?.[1];
  if (!keys || view.options.showShortcutHints === false) return name;
  const values = {
    text: name,
    keys: keys
      .map((chord) => chord.map((key) => view.formatText(key)).join('+'))
      .join(', '),
  };
  const own = view.options.tooltipShortcutFormat;
  return own
    ? own.replace('{text}', values.text).replace('{keys}', values.keys)
    : view.formatText('dashTipShortcut', values);
}

/** What the tooltip of this element would say; empty for no tooltip. */
function getTip(view: DashboardLanguageView, target: HTMLElement): string {
  // A panel or its title speaks only when the title is cut.
  const title = target.matches('.tile')
    ? target.querySelector<HTMLElement>('header .title')
    : target.matches('.title')
      ? target
      : undefined;
  if (title === undefined) return formatTip(view, target);
  return title && isCut(title) ? `\u2068${title.textContent}\u2069` : '';
}

/** The control an event happened on, through the shadow root. */
function getTarget(event: Event): HTMLElement | undefined {
  const [first] = event.composedPath() as HTMLElement[];
  const target = first?.closest?.<HTMLElement>(TARGETS) ?? undefined;
  // What a panel holds is not the panel: only the panel itself shows its title.
  return target?.matches('.tile') && target !== first ? undefined : target;
}

class Tooltips implements DashboardTooltips {
  private bubble: HTMLElement | undefined;
  private target: Element | undefined;
  private attribute = '';
  private readonly abort = new AbortController();

  constructor(private readonly view: DashboardLanguageView) {
    const { host } = view;
    const { signal } = this.abort;
    const show = (event: Event) => {
      const target = getTarget(event);
      if (target) this.open(target);
    };
    host.addEventListener('pointerover', show, { signal });
    host.addEventListener('focusin', show, { signal });
    for (const type of ['pointerout', 'focusout', 'pointerdown'])
      host.addEventListener(type, () => this.close(), { signal });
    host.addEventListener(
      'keydown',
      (event) => {
        if (event.key === 'Escape') this.close();
      },
      { signal, capture: true },
    );
  }

  private createBubble(): HTMLElement {
    const bubble = this.view.host.ownerDocument.createElement('div');
    bubble.className = 'war-tooltip';
    bubble.id = 'war-dash-tooltip';
    bubble.setAttribute('role', 'tooltip');
    this.view.host.shadowRoot!.append(bubble);
    return bubble;
  }

  open(target: Element): void {
    this.close();
    const text = getTip(this.view, target as HTMLElement);
    if (!text) return;
    this.bubble = this.createBubble();
    this.bubble.textContent = text;
    this.target = target;
    // An id does not reach out of a shadow root: a slotted control gets the text.
    const isInside = target.getRootNode() === this.view.host.shadowRoot;
    this.attribute = isInside ? 'aria-describedby' : 'aria-description';
    if (!target.hasAttribute(this.attribute))
      target.setAttribute(
        this.attribute,
        isInside ? this.bubble.id : this.bubble.textContent,
      );
    else this.attribute = '';
    const box = this.view.host.getBoundingClientRect();
    const at = target.getBoundingClientRect();
    this.bubble.style.setProperty('top', `${at.bottom - box.top}px`);
    this.bubble.style.setProperty(
      'inset-inline-start',
      `${Math.max(0, this.view.getDir() === 'rtl' ? box.right - at.right : at.left - box.left)}px`,
    );
  }

  sync(): void {
    if (!this.bubble) return;
    const text = getTip(this.view, this.target as HTMLElement);
    if (this.bubble.textContent === text) return;
    this.bubble.textContent = text;
    if (this.attribute === 'aria-description')
      this.target?.setAttribute(this.attribute, text);
  }

  close(): void {
    if (this.attribute) this.target?.removeAttribute(this.attribute);
    this.bubble?.remove();
    this.bubble = this.target = undefined;
    this.attribute = '';
  }

  dispose(): void {
    this.close();
    this.abort.abort();
  }
}

/** Creates the tooltips of one dashboard. */
export function createTooltips(view: DashboardLanguageView): DashboardTooltips {
  return new Tooltips(view);
}
