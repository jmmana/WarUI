import { html, nothing } from 'lit';
import { registerMessages } from '../../base/messages.js';
import { en } from '@warlockcode/warui-core/i18n/messages/stat';
import { defineFeatures, renderFeature } from '../../base/features.js';
import { watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { formatStatValue, type WarStatFormatter } from './stat-format.js';
import { statStyles } from './stat-styles.js';

registerMessages('stat', 'en', en);

export type { WarStatFormatKind, WarStatFormatter } from './stat-format.js';

export type WarStatDirection = 'up' | 'down';

/**
 * KPI card: a label, a big value and, optionally, its change against the
 * earlier period. Spanish texts: `@warlockcode/warui/locales/es`.
 * @tag war-stat
 *
 * @slot icon - Decorative or named icon next to the label.
 * @slot footer - Content under the value, such as the period or a link.
 * @csspart base - Card.
 * @csspart header - Icon and label row.
 * @csspart label - Label.
 * @csspart value - Big value.
 * @csspart delta - Change row (also `delta-good`, `delta-bad` or `delta-neutral`).
 * @csspart loading - Placeholder while loading.
 */
export class WarStat extends WarElement {
  static override styles = [WarElement.styles, statStyles];

  static override features = defineFeatures({
    delta: {
      props: {
        delta: undefined,
        previous: undefined,
        positiveDirection: 'up',
      },
      load: () => import('./features/delta.js'),
    },
    loading: {
      props: { loading: false },
      load: () => import('./features/loading.js'),
    },
  });

  static override properties = {
    value: { type: String },
    label: { type: String },
    delta: { type: Number },
    previous: { type: String },
    positiveDirection: { type: String, attribute: 'positive-direction' },
    formatter: { attribute: false },
    loading: { type: Boolean, reflect: true },
  };

  /** A number or numeric text is formatted; other text is shown as is. */
  declare value: number | string | null;
  declare label: string;
  /** Change as a ratio (0.12 is +12 %); wins over `previous`. */
  declare delta: number | undefined;
  /** Value of the earlier period, to compute the change. */
  declare previous: number | string | undefined;
  /** Which direction is good news. */
  declare positiveDirection: WarStatDirection;
  /** Replaces the number format of the value and of the change. */
  declare formatter: WarStatFormatter | null;
  declare loading: boolean;

  constructor() {
    super();
    this.value = null;
    this.label = '';
    this.delta = undefined;
    this.previous = undefined;
    this.positiveDirection = 'up';
    this.formatter = null;
    this.loading = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
  }

  override render() {
    return html`<div
      part="base"
      role="group"
      aria-labelledby="label"
      aria-busy=${this.loading ? 'true' : nothing}
    >
      <div part="header">
        <slot name="icon"></slot>
        <div part="label" id="label">${this.label}</div>
      </div>
      ${this.loading
        ? renderFeature(this, 'loading', [])
        : html`<div part="value">${formatStatValue(this, this.value)}</div>
            ${renderFeature(this, 'delta', [])}`}
      <slot name="footer"></slot>
    </div>`;
  }
}

defineWarElement('stat', WarStat);

declare global {
  interface HTMLElementTagNameMap {
    'war-stat': WarStat;
  }
}
