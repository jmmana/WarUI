import { css, html } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarCountdown } from './war-countdown.js';

/**
 * Renders many countdowns from data on one shared clock, optionally one after another.
 *
 * @tag war-countdown-list
 * @fires war-item-finish - One item ended: `{ id }`.
 * @fires war-sequence-end - The last item of a sequence ended.
 * @attr {boolean} sequence - Start each item when the previous one finishes.
 * @attr {number} interval - Shared tick in ms (default 1000).
 */
export class WarCountdownList extends WarElement {
  static override properties = {
    items: { attribute: false },
    sequence: { type: Boolean, reflect: true },
    interval: { type: Number },
    autostart: { type: Boolean },
    clock: { state: true },
  };

  static override styles = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      ul {
        margin: 0;
        padding: 0;
        list-style: none;
        display: grid;
        gap: var(--war-space-xs);
      }
      li {
        display: flex;
        gap: var(--war-space-sm);
        align-items: baseline;
        justify-content: space-between;
      }
    `,
  ];

  declare items:
    | readonly {
        id: string;
        label: string;
        duration: string | number;
      }[]
    | undefined;
  declare sequence: boolean;
  declare interval: number;
  declare autostart: boolean;
  declare private clock: number;
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor() {
    super();
    this.sequence = false;
    this.interval = 1000;
    this.autostart = false;
    this.clock = Date.now();
  }

  /** Every countdown rendered by the list, in order. */
  get countdowns(): WarCountdown[] {
    return Array.from(
      this.shadowRoot?.querySelectorAll<WarCountdown>('war-countdown') ?? [],
    );
  }

  /** Starts the first item (a sequence) or all of them. */
  start(): void {
    const all = this.countdowns;
    if (this.sequence) all[0]?.start();
    else for (const c of all) c.start();
  }

  reset(): void {
    for (const c of this.countdowns) c.reset();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const ms = Math.max(Number(this.interval) || 1000, 50);
    this.timer = setInterval(() => (this.clock = Date.now()), ms);
    this.disposables.add(() => clearInterval(this.timer));
  }

  protected override firstUpdated(): void {
    if (this.autostart) this.start();
  }

  private readonly onFinish = (id: string, index: number): void => {
    this.emit('item-finish', { id });
    if (!this.sequence) return;
    const next = this.countdowns[index + 1];
    if (next) next.start();
    else this.emit('sequence-end', {});
  };

  protected override render() {
    const items = this.items ?? [];
    return html`<ul>
      ${repeat(
        items,
        (i) => i.id,
        (item, index) =>
          html`<li>
            <span part="label">${item.label}</span>
            <war-countdown
              .duration=${item.duration}
              .now=${this.clock}
              label=${item.label}
              @war-finish=${() => this.onFinish(item.id, index)}
            ></war-countdown>
          </li>`,
      )}
    </ul>`;
  }
}

// The list draws countdowns from `items`, so it registers them itself: by name,
// which a bundler keeps when it drops side-effect imports.
defineWarElement('countdown', WarCountdown);
defineWarElement('countdown-list', WarCountdownList);

declare global {
  interface HTMLElementTagNameMap {
    'war-countdown-list': WarCountdownList;
  }
}
