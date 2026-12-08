import { themes } from '@warlockcode/warui-themes';
import { html, nothing, svg, type PropertyValues } from 'lit';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { enumOr } from '../../base/variants.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import {
  resultPageMessages,
  type WarResultPageMessages,
} from './result-page-messages.js';
import { resultPageStyles } from './result-page-styles.js';

export { WarUIConfig };

const STATUSES = ['success', 'error', 'warning', 'info'] as const;
const PRESETS = [
  '404',
  '403',
  '401',
  '500',
  'empty',
  'offline',
  'maintenance',
] as const;
const ICON_SIZES: Readonly<Record<string, string>> = {
  sm: '2rem',
  md: '4rem',
  lg: '5rem',
  xl: '7rem',
};

export type WarResultPageStatus = (typeof STATUSES)[number];
export type WarResultPagePreset = (typeof PRESETS)[number];
export type WarResultPageLayout = 'centered' | 'compact';
export type WarResultPageVariant = 'plain' | 'card' | 'banner';
export type WarResultPageTheme = 'auto' | 'light' | 'dark' | 'high-contrast';
export type WarResultPageDensity = 'compact' | 'comfortable' | 'spacious';
export type WarResultPageAlign = 'center' | 'start' | 'end' | 'stretch';
export type WarResultPageLive = 'auto' | 'off';

export interface WarResultPageAction {
  id?: string;
  label: string;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  /** Renders a link instead of a button. `javascript:` and `data:` URLs are refused. */
  href?: string;
  target?: string;
  rel?: string;
  /** Decorative text icon, for example an arrow. */
  icon?: string;
  /** Returned untouched in the `war-action` detail. */
  payload?: unknown;
}

export interface WarResultPageMeta {
  label: string;
  value: string | number;
}

export interface WarResultPageActionDetail {
  id: string;
  index: number;
  label: string;
  payload: unknown;
}

export interface WarResultPageStatusDetail {
  status: WarResultPageStatus;
  previous: WarResultPageStatus;
  preset: WarResultPagePreset | '';
}

export interface WarResultPageDetailsDetail {
  expanded: boolean;
}

export interface WarResultPageCopyDetail {
  code: string;
  copied: boolean;
}

export interface WarResultPageWarningDetail {
  message: string;
}

const PRESET_DEFAULTS: Readonly<
  Record<
    WarResultPagePreset,
    {
      status: WarResultPageStatus;
      code: string;
      key: keyof WarResultPageMessages;
    }
  >
> = {
  '404': { status: 'info', code: '404', key: 'notFound' },
  '403': { status: 'warning', code: '403', key: 'forbidden' },
  '401': { status: 'warning', code: '401', key: 'unauthorized' },
  '500': { status: 'error', code: '500', key: 'serverError' },
  empty: { status: 'info', code: '', key: 'empty' },
  offline: { status: 'warning', code: '', key: 'offline' },
  maintenance: { status: 'info', code: '', key: 'maintenance' },
};

const ICON_PATHS: Readonly<Record<WarResultPageStatus, string>> = {
  success: 'M7.5 12.5l3 3 6-7',
  error: 'M8.5 8.5l7 7M15.5 8.5l-7 7',
  warning: 'M12 7v6M12 16.5v.5',
  info: 'M12 11v6M12 7v.5',
};

const text = (value: unknown): string =>
  typeof value === 'string'
    ? value
    : typeof value === 'number' || typeof value === 'boolean'
      ? String(value)
      : '';

/** Strings pass through; anything else is shown as indented JSON. */
function formatDetails(value: unknown): string {
  if (typeof value !== 'object' || value === null) return text(value);
  if (value instanceof Error) return value.stack ?? value.message;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return '[unserializable]';
  }
}

const safeHref = (href: string): boolean =>
  !/^(javascript|data|vbscript):/i.test(href.replace(/[\u0000- ]/g, ''));

let ids = 0;

/**
 * Full-page or embedded outcome view: status, messaging, diagnostics and recovery actions.
 * @tag war-result-page
 *
 * @slot - Body content under the subtitle.
 * @slot icon - Replaces the status icon.
 * @slot extra - Supplementary content before the actions.
 * @slot actions - Custom buttons or links, after the generated actions.
 * @csspart base - Outer section.
 * @csspart icon - Status icon.
 * @csspart heading - Title.
 * @csspart subtitle - Subtitle.
 * @csspart code - Reference code badge.
 * @csspart copy - Copy code button.
 * @csspart meta - Key and value list.
 * @csspart details-toggle - Disclosure button.
 * @csspart details - Diagnostic text.
 * @csspart actions - Action row.
 * @csspart action - Each generated action.
 *
 * @fires {CustomEvent<WarResultPageActionDetail>} war-action - An action was activated. Cancelable; canceling stops link navigation.
 * @fires {CustomEvent<WarResultPageStatusDetail>} war-status-change - The resolved status changed after the first render.
 * @fires {CustomEvent<WarResultPageDetailsDetail>} war-details-toggle - The details disclosure changed.
 * @fires {CustomEvent<WarResultPageCopyDetail>} war-code-copy - The copy button finished.
 * @fires {CustomEvent<WarResultPageWarningDetail>} war-a11y-warning - Development mode found no accessible title.
 */
export class WarResultPage extends WarElement {
  static override styles = [WarElement.styles, resultPageStyles];

  static override properties = {
    status: { type: String, reflect: true },
    preset: { type: String, reflect: true },
    heading: { type: String },
    headingLevel: { type: Number, attribute: 'heading-level' },
    subtitle: { type: String },
    code: { type: String },
    details: { type: String },
    detailsLabel: { type: String, attribute: 'details-label' },
    detailsExpanded: {
      type: Boolean,
      reflect: true,
      attribute: 'details-expanded',
    },
    icon: { type: String },
    iconLabel: { type: String, attribute: 'icon-label' },
    iconSize: { type: String, attribute: 'icon-size' },
    showIcon: {
      attribute: 'show-icon',
      converter: { fromAttribute: (value: string | null) => value !== 'false' },
    },
    meta: { type: Array },
    actions: { type: Array },
    actionsAlign: { type: String, reflect: true, attribute: 'actions-align' },
    layout: { type: String, reflect: true },
    variant: { type: String, reflect: true },
    fullPage: { type: Boolean, reflect: true, attribute: 'full-page' },
    maxWidth: { type: String, attribute: 'max-width' },
    gap: { type: String },
    theme: { type: String, reflect: true },
    density: { type: String },
    unstyled: { type: Boolean, reflect: true },
    copyableCode: { type: Boolean, attribute: 'copyable-code' },
    locale: { type: String },
    messages: { type: Object },
    label: { type: String },
    live: { type: String },
    focusOnShow: { type: Boolean, attribute: 'focus-on-show' },
    copied: { state: true },
  };

  declare status: WarResultPageStatus | '';
  declare preset: WarResultPagePreset | '';
  declare heading: string;
  declare headingLevel: number;
  declare subtitle: string;
  declare code: string;
  declare details: string;
  declare detailsLabel: string;
  declare detailsExpanded: boolean;
  declare icon: string;
  declare iconLabel: string;
  declare iconSize: string;
  declare showIcon: boolean;
  declare meta: readonly WarResultPageMeta[] | null;
  declare actions: readonly WarResultPageAction[] | null;
  declare actionsAlign: WarResultPageAlign;
  declare layout: WarResultPageLayout;
  declare variant: WarResultPageVariant;
  declare fullPage: boolean;
  declare maxWidth: string;
  declare gap: string;
  declare theme: WarResultPageTheme | '';
  declare density: WarResultPageDensity | '';
  declare unstyled: boolean;
  declare copyableCode: boolean;
  declare locale: string;
  declare messages: Partial<WarResultPageMessages> | null;
  declare label: string;
  declare live: WarResultPageLive;
  declare focusOnShow: boolean;
  declare private copied: boolean;

  private readonly uid = `war-resu-${++ids}`;
  private lastStatus: WarResultPageStatus | undefined;
  private warned = false;
  private applied: string[] = [];

  constructor() {
    super();
    this.defaults();
  }

  private defaults(): void {
    this.status = '';
    this.preset = '';
    this.heading = '';
    this.headingLevel = 2;
    this.subtitle = '';
    this.code = '';
    this.details = '';
    this.detailsLabel = '';
    this.detailsExpanded = false;
    this.icon = '';
    this.iconLabel = '';
    this.iconSize = '';
    this.showIcon = true;
    this.meta = null;
    this.actions = null;
    this.actionsAlign = 'center';
    this.layout = 'centered';
    this.variant = 'plain';
    this.fullPage = false;
    this.maxWidth = '';
    this.gap = '';
    this.theme = '';
    this.density = '';
    this.unstyled = false;
    this.copyableCode = false;
    this.locale = '';
    this.messages = null;
    this.label = '';
    this.live = 'auto';
    this.focusOnShow = false;
    this.copied = false;
  }

  /** Status after the preset and the fallback are applied. */
  get resolvedStatus(): WarResultPageStatus {
    return enumOr(
      this.status,
      STATUSES,
      this.presetConfig?.status ?? ('info' as const),
    );
  }

  private get presetConfig() {
    const preset = enumOr(this.preset, PRESETS, undefined);
    return preset ? PRESET_DEFAULTS[preset] : undefined;
  }

  private get resolvedLocale(): string {
    return (
      this.locale ||
      WarUIConfig.get().locale ||
      closestAttribute(this, 'lang') ||
      'en'
    );
  }

  private get strings(): WarResultPageMessages {
    return {
      ...resultPageMessages(this.resolvedLocale),
      ...this.messages,
    };
  }

  /** Restores every property to its default, for reusing one element across outcomes. */
  reset(): void {
    this.defaults();
  }

  /** Opens, closes or flips the details section. */
  toggleDetails(expanded = !this.detailsExpanded): void {
    if (expanded === this.detailsExpanded) return;
    this.detailsExpanded = expanded;
    this.emit<WarResultPageDetailsDetail>('details-toggle', { expanded });
  }

  /** Activates an action by id or position, exactly like a click. Returns false when it cannot run. */
  async triggerAction(idOrIndex: string | number): Promise<boolean> {
    await this.updateComplete;
    const list = this.actionList;
    const index =
      typeof idOrIndex === 'number'
        ? idOrIndex
        : list.findIndex((action) => action.id === idOrIndex);
    const action = list[index];
    if (!action || action.disabled || action.loading) return false;
    this.renderRoot
      .querySelector<HTMLElement>(`[data-war-action-index="${index}"]`)
      ?.click();
    return true;
  }

  /** Copies the reference code with the Clipboard API of the owning window. */
  async copyCode(): Promise<boolean> {
    const code = text(this.code) || this.presetConfig?.code || '';
    let copied = false;
    try {
      const clipboard = this.ownerDocument.defaultView?.navigator.clipboard;
      if (code && clipboard) {
        await clipboard.writeText(code);
        copied = true;
      }
    } catch {
      copied = false;
    }
    this.copied = copied;
    this.emit<WarResultPageCopyDetail>('code-copy', { code, copied });
    return copied;
  }

  /** Moves focus to the title. */
  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector<HTMLElement>('.heading')?.focus(options);
  }

  private get actionList(): (WarResultPageAction & { id: string })[] {
    if (!Array.isArray(this.actions)) return [];
    return (this.actions as unknown[])
      .filter(
        (action): action is WarResultPageAction =>
          typeof action === 'object' && action !== null,
      )
      .map((action, index) => ({
        ...action,
        label: text(action.label),
        id: action.id || `action-${index + 1}`,
      }));
  }

  override connectedCallback(): void {
    super.connectedCallback();
    const update = () => this.requestUpdate();
    this.disposables.add(watchLocale(this, update));
    this.disposables.add(WarUIConfig.subscribe(update));
    const query = this.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-color-scheme: dark)',
    );
    if (query?.addEventListener) {
      query.addEventListener('change', update);
      this.disposables.add(() => query.removeEventListener('change', update));
    }
    this.requestUpdate();
  }

  /** The stylesheets Lit shares only work in the document that created them. */
  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    if (this.ownerDocument === document) return super.createRenderRoot();
    const root =
      this.shadowRoot ??
      this.attachShadow(
        (this.constructor as typeof WarResultPage).shadowRootOptions,
      );
    this.renderOptions.renderBefore ??= root.firstChild;
    this.restyle(root);
    return root;
  }

  adoptedCallback(): void {
    if (this.shadowRoot) this.restyle(this.shadowRoot);
  }

  /** Rebuilds the sheets in the current document; allowed by a strict CSP. */
  private restyle(root: ShadowRoot): void {
    const view = this.ownerDocument.defaultView;
    if (!view?.CSSStyleSheet) return;
    root.adoptedStyleSheets = (
      this.constructor as typeof WarResultPage
    ).elementStyles.map((style) => {
      const sheet = new view.CSSStyleSheet();
      sheet.replaceSync('cssText' in style ? style.cssText : '');
      return sheet;
    });
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('code') || changed.has('preset')) this.copied = false;
  }

  /** Set through CSSOM, so a strict CSP never sees a `style` attribute. */
  private applyStyles(): void {
    const base = this.renderRoot.querySelector<HTMLElement>('.base');
    if (!base) return;
    const size = ICON_SIZES[this.iconSize] ?? this.iconSize;
    const next: Record<string, string> = {
      ...this.themeStyles(),
      ...(this.gap ? { '--war-resu-gap': this.gap } : {}),
      ...(this.maxWidth ? { '--war-resu-max-width': this.maxWidth } : {}),
      ...(size ? { '--war-resu-icon-size': size } : {}),
    };
    for (const name of this.applied)
      if (!(name in next)) base.style.removeProperty(name);
    for (const [name, value] of Object.entries(next))
      base.style.setProperty(name, value);
    this.applied = Object.keys(next);
  }

  protected override updated(): void {
    this.applyStyles();
    const status = this.resolvedStatus;
    this.dataset.status = status;
    this.dataset.density =
      this.density || WarUIConfig.get().density || 'comfortable';
    const previous = this.lastStatus;
    this.lastStatus = status;
    if (previous && previous !== status)
      this.emit<WarResultPageStatusDetail>('status-change', {
        status,
        previous,
        preset: this.preset,
      });
    if (this.focusOnShow && previous !== status) this.focus();
    if (
      isDevMode() &&
      !this.warned &&
      !this.heading &&
      !this.label &&
      !this.presetConfig
    ) {
      this.warned = true;
      const message = 'set heading, preset or label so the result has a name.';
      devWarn('war-result-page', message);
      this.emit<WarResultPageWarningDetail>('a11y-warning', { message });
    }
  }

  private themeStyles(): Record<string, string> {
    let name: string = this.theme;
    if (name === 'auto')
      name = this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-color-scheme: dark)',
      ).matches
        ? 'dark'
        : 'light';
    const colors = (themes as Record<string, Record<string, string>>)[name];
    if (!colors) return {};
    return {
      ...Object.fromEntries(
        Object.entries(colors).map(([key, value]) => [
          `--war-color-${key}`,
          value,
        ]),
      ),
      color: 'var(--war-resu-color, var(--war-color-on-surface))',
      background: 'var(--war-resu-background, var(--war-color-surface))',
    };
  }

  private onAction(
    event: Event,
    action: WarResultPageAction & { id: string },
    index: number,
  ): void {
    if (action.disabled || action.loading) {
      event.preventDefault();
      return;
    }
    const proceed = this.emit<WarResultPageActionDetail>(
      'action',
      {
        id: action.id,
        index,
        label: action.label,
        payload: action.payload,
      },
      { cancelable: true },
    );
    if (!proceed) event.preventDefault();
  }

  private renderAction(
    action: WarResultPageAction & { id: string },
    index: number,
  ) {
    const inactive = Boolean(action.disabled || action.loading);
    const variant = enumOr(
      action.variant,
      ['primary', 'secondary', 'ghost'] as const,
      index === 0 ? ('primary' as const) : ('secondary' as const),
    );
    const content = html`${
        action.loading
          ? html`<span class="spinner" aria-hidden="true"></span
              ><span class="sr">${this.strings.loading}</span>`
          : action.icon
            ? html`<span aria-hidden="true">${action.icon}</span>`
            : nothing
      }<span dir="auto">${action.label}</span>`;
    if (action.href && safeHref(action.href))
      return html`<a
        class="action"
        part="action"
        data-variant=${variant}
        data-war-action=${action.id}
        data-war-action-index=${index}
        href=${inactive ? nothing : action.href}
        target=${action.target || nothing}
        rel=${
          action.rel ||
          (action.target === '_blank' ? 'noopener noreferrer' : nothing)
        }
        role=${inactive ? 'link' : nothing}
        aria-disabled=${inactive ? 'true' : nothing}
        aria-busy=${action.loading ? 'true' : nothing}
        @click=${(event: Event) => this.onAction(event, action, index)}
        >${content}</a
      >`;
    return html`<button
      type="button"
      class="action"
      part="action"
      data-variant=${variant}
      data-war-action=${action.id}
      data-war-action-index=${index}
      ?disabled=${action.disabled}
      aria-disabled=${inactive ? 'true' : nothing}
      aria-busy=${action.loading ? 'true' : nothing}
      @click=${(event: Event) => this.onAction(event, action, index)}
    >
      ${content}
    </button>`;
  }

  private renderIcon(status: WarResultPageStatus) {
    if (!this.showIcon) return nothing;
    return html`<div
      class="icon"
      part="icon"
      data-war-icon=${status}
      role=${this.iconLabel ? 'img' : nothing}
      aria-label=${this.iconLabel || nothing}
      aria-hidden=${this.iconLabel ? nothing : 'true'}
    >
      <slot name="icon"
        >${
          this.icon
            ? html`<span>${this.icon}</span>`
            : svg`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false">${
                status === 'warning'
                  ? svg`<path d="M12 3L22 20H2Z"></path>`
                  : svg`<circle cx="12" cy="12" r="10"></circle>`
              }<path d=${ICON_PATHS[status]}></path></svg>`
        }</slot
      >
    </div>`;
  }

  override render() {
    const status = this.resolvedStatus;
    const preset = this.presetConfig;
    const strings = this.strings;
    const heading =
      text(this.heading) || (preset ? text(strings[preset.key]) : '');
    const code = text(this.code) || preset?.code || '';
    const subtitle = text(this.subtitle);
    const details = formatDetails(this.details);
    const level = Math.min(6, Math.max(1, Math.trunc(this.headingLevel) || 2));
    const meta: readonly WarResultPageMeta[] = Array.isArray(this.meta)
      ? (this.meta as WarResultPageMeta[]).filter(
          (row) => row && text(row.label),
        )
      : [];
    const number = (value: string | number) => {
      if (typeof value !== 'number') return text(value);
      try {
        return new Intl.NumberFormat(this.resolvedLocale).format(value);
      } catch {
        return String(value);
      }
    };
    return html`<section
      class="base"
      part="base"
      aria-label=${this.label || nothing}
      aria-labelledby=${
        !this.label && heading ? `${this.uid}-heading` : nothing
      }
      data-war-result=${status}
    >
      ${this.renderIcon(status)}
      <div class="content">
        <div
          class="message"
          role=${
            this.live === 'off'
              ? nothing
              : status === 'error'
                ? 'alert'
                : 'status'
          }
        >
          <span class="sr">${strings[status]}</span>
          ${
            code
              ? html`<div class="code-row">
                  <bdi class="code" part="code" dir="ltr" data-war-code
                    >${code}</bdi
                  >
                  ${
                    this.copyableCode
                      ? html`<button
                          type="button"
                          class="copy"
                          part="copy"
                          data-war-copy
                          @click=${() => void this.copyCode()}
                        >
                          ${this.copied ? strings.copied : strings.copy}
                        </button>`
                      : nothing
                  }
                </div>`
              : nothing
          }
          ${
            heading
              ? html`<div
                  class="heading"
                  part="heading"
                  id=${`${this.uid}-heading`}
                  role="heading"
                  aria-level=${level}
                  tabindex="-1"
                  dir="auto"
                >
                  ${heading}
                </div>`
              : nothing
          }
          ${
            subtitle
              ? html`<p class="subtitle" part="subtitle" dir="auto">
                  ${subtitle}
                </p>`
              : nothing
          }
        </div>
        <slot></slot>
        ${
          meta.length
            ? html`<dl part="meta">
                ${meta.map(
                  (row) =>
                    html`<dt dir="auto">${row.label}</dt>
                      <dd dir="auto">${number(row.value)}</dd>`,
                )}
              </dl>`
            : nothing
        }
        <slot name="extra"></slot>
        <div class="actions" part="actions">
          ${this.actionList.map((action, index) =>
            this.renderAction(action, index),
          )}
          <slot name="actions"></slot>
        </div>
        ${
          details
            ? html`<button
                  type="button"
                  class="details-toggle"
                  part="details-toggle"
                  data-war-details-toggle
                  aria-expanded=${this.detailsExpanded ? 'true' : 'false'}
                  aria-controls=${`${this.uid}-details`}
                  @click=${() => this.toggleDetails()}
                >
                  ${this.detailsLabel || strings.details}
                </button>
                <pre
                  class="details"
                  part="details"
                  id=${`${this.uid}-details`}
                  dir="ltr"
                  tabindex="0"
                  ?hidden=${!this.detailsExpanded}
                >
${details}</pre>`
            : nothing
        }
      </div>
      <span class="sr" role="status">${this.copied ? strings.copied : ''}</span>
    </section>`;
  }
}

defineWarElement('result-page', WarResultPage);

declare global {
  interface HTMLElementTagNameMap {
    'war-result-page': WarResultPage;
  }
}
