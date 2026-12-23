import { type PropertyValues } from 'lit';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { type WarResultPageMessages } from './result-page-messages.js';
import { parseShowIcon } from './result-page-values.js';
import { resultPageStyles } from './result-page-styles.js';
import { defineFeatures } from '../../base/features.js';
import { type WarResultPageStatus, type WarResultPagePreset, type WarResultPageLayout, type WarResultPageVariant, type WarResultPageTheme, type WarResultPageDensity, type WarResultPageAlign, type WarResultPageLive, type WarResultPageAction, type WarResultPageMeta, type WarResultPageStatusDetail, type WarResultPageWarningDetail } from './result-page-types.js';

export { WarUIConfig };

let ids = 0;

import { renderResultPage } from './result-page-view.js';
import { getResultPageHost } from './result-page-host.js';
import { ResultPageBaseRender } from './result-page-base-render.js';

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
export class WarResultPage extends ResultPageBaseRender {
  /** Applies the default property values. @exception default-path */
  constructor() {
    super();
    this.defaults();
  }

  static override styles = [WarElement.styles, resultPageStyles];

  /** Loaded when one of their properties is set; `result-page/full` loads all. */
  static override features = defineFeatures({
    actions: { props: { actions: null }, load: () => import('./features/actions.js') },
    copyableCode: { props: { copyableCode: false }, load: () => import('./features/copyable-code.js') },
    details: { props: { details: '', detailsLabel: '', detailsExpanded: false }, load: () => import('./features/details.js') },
    meta: { props: { meta: null }, load: () => import('./features/meta.js') },
  });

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
    showIcon: { attribute: 'show-icon', converter: { fromAttribute: parseShowIcon } },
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

  /** Watches locale, config and color scheme changes and requests an update. @exception default-path */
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

  /** The stylesheets Lit shares only work in the document that created them. @exception default-path */
  protected override createRenderRoot(): HTMLElement | DocumentFragment {
    if (this.ownerDocument === document) return super.createRenderRoot();
    const root =
      this.shadowRoot ??
      this.attachShadow(
        (this.constructor as typeof WarResultPage).shadowRootOptions,
      );
    this.renderOptions.renderBefore ??= root.firstChild;
    this.adoptedCallback();
    return root;
  }
  /**
   * Rebuilds the sheets in the current document when the page moves to another one; allowed by a strict CSP.
   * @exception sync-public-contract: a synchronous browser lifecycle callback, run on the move before any lazy module can download.
   */
  adoptedCallback(): void {
    const root = this.shadowRoot;
    const view = this.ownerDocument.defaultView;
    if (!root || !view?.CSSStyleSheet) return;
    root.adoptedStyleSheets = (this.constructor as typeof WarResultPage).elementStyles.map((style) => {
      const sheet = new view.CSSStyleSheet();
      sheet.replaceSync('cssText' in style ? style.cssText : '');
      return sheet;
    });
  }

  /** Clears the copied flag when the code or preset changes. @exception default-path */
  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has('code') || changed.has('preset')) this.copied = false;
  }

  /** Applies styles and sets the status and density data attributes after each render. @exception default-path */
  protected override updated(): void {
    const host = getResultPageHost(this);
    host.applyStyles();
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
      !host.presetConfig
    ) {
      this.warned = true;
      const message = 'set heading, preset or label so the result has a name.';
      devWarn('war-result-page', message);
      this.emit<WarResultPageWarningDetail>('a11y-warning', { message });
    }
  }

  override render() {
    return renderResultPage(getResultPageHost(this));
  }
}

defineWarElement('result-page', WarResultPage);

declare global {
  interface HTMLElementTagNameMap {
    'war-result-page': WarResultPage;
  }
}

export { type WarResultPageStatus, type WarResultPagePreset, type WarResultPageLayout, type WarResultPageVariant, type WarResultPageTheme, type WarResultPageDensity, type WarResultPageAlign, type WarResultPageLive, type WarResultPageAction, type WarResultPageMeta, type WarResultPageActionDetail, type WarResultPageStatusDetail, type WarResultPageDetailsDetail, type WarResultPageCopyDetail, type WarResultPageWarningDetail } from './result-page-types.js';
