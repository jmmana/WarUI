import { html, nothing, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import { parseStrokes } from './signature-model.js';
import { signaturePadReferenceStates } from './signature-extras.js';
import { en as signaturePadMessages } from '@warlockcode/warui-core/i18n/messages/signature-pad';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures, loadFeature } from '../../base/features.js';
import { signaturePadStyles } from './signature-pad-styles.js';

registerMessages('signature-pad', 'en', signaturePadMessages);

export type { WarSignaturePadExport } from './signature-pad-types.js';

import { getSignaturePadHost } from './signature-pad-host.js';
import { SignaturePadBaseInkProperties } from './signature-pad-base-ink-properties.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { setInternalsValidity } from '../../functions/form/set-internals-validity.js';

/**
 * A pad that records handwriting as strokes and exports it, with typed and
 * uploaded alternatives. Nothing leaves the page unless the host sends it.
 * @tag war-signature-pad
 * @fires war-begin - Cancelable; a stroke is about to start.
 * @fires war-end - A stroke finished. Detail: `{ points, pointerType }`.
 * @fires war-change - The ink changed. Detail: `{ strokes, empty }`.
 * @fires war-clear - Cancelable; the pad is about to be cleared.
 * @fires war-accept - The reviewed signature was accepted.
 * @csspart canvas - The drawing surface.
 * @csspart baseline - The signature line.
 * @csspart toolbar - Tool buttons.
 * @csspart placeholder - Placeholder text.
 */
export class WarSignaturePad extends SignaturePadBaseInkProperties {
  static readonly suffix = 'signature-pad';

  static readonly formAssociated = true;

  /** Loaded when one of their properties leaves its default. */
  static override features = defineFeatures({
    handoff: {
      props: { handoff: undefined, handoffTimeout: 120_000 },
      load: () => import('./features/handoff.js'),
    },
    onboarding: {
      props: ['onboarding'],
      load: () => import('./features/onboarding.js'),
    },
    consent: {
      props: ['consent'],
      load: () => import('./features/consent.js'),
    },
    assisted: {
      props: ['assisted'],
      load: () => import('./features/assisted.js'),
    },
    stylusHint: {
      props: ['stylusHint'],
      load: () => import('./features/stylus-hint.js'),
    },
    diagnosticsPanel: {
      props: ['diagnosticsPanel'],
      load: () => import('./features/diagnostics-panel.js'),
    },
    review: { props: ['review'], load: () => import('./features/review.js') },
    signer: { props: ['signer'], load: () => import('./features/signer.js') },
    modes: { props: { mode: 'draw' }, load: () => import('./features/modes.js') },
    export: { props: [], load: () => import('./features/export.js') },
  });

  static override styles = [WarKitElement.styles, signaturePadStyles];

  /** `pen`, `touch` or `mouse`, from the last stroke. */
  pointerType = '';

  /** Attribute sets that cover the visual states, for screenshot tests. */
  static readonly referenceStates = signaturePadReferenceStates;

  /** Aborts any handoff in progress when the element disconnects. @exception default-path */
  override disconnectedCallback(): void {
    const host = getSignaturePadHost(this);
    host.handoffAbort?.abort();
    super.disconnectedCallback();
  }

  /** Removes server-rendered static content on first render. @exception default-path */
  protected override firstUpdated(changed: PropertyValues): void {
    super.firstUpdated(changed);
    // The picture a server put inside the element gives way to the live ink.
    for (const node of this.querySelectorAll(':scope > [slot="static"]'))
      node.remove();
  }

  /** Restores the saved signature when the element connects. @exception default-path */
  override connectedCallback(): void {
    const host = getSignaturePadHost(this);
    super.connectedCallback();
    const saved = this.load<string>('');
    if (saved) this.value = saved;
    if (this.load(false, ':hint')) host.hintDismissed = true;
  }

  /** Applies value changes from outside before each render. @exception default-path */
  protected override willUpdate(changed: PropertyValues): void {
    const host = getSignaturePadHost(this);
    super.willUpdate(changed);
    // A value set from outside, as stroke JSON, replaces the ink.
    if (
      this.mode === 'draw' &&
      this.value !== host.loaded &&
      !this.value.startsWith('data:')
    ) {
      host.loaded = this.value;
      try {
        host.strokes = parseStrokes(this.value);
      } catch (error) {
        this.fail(error);
      }
    }
    this.empty = this.isEmpty();
    // Fetched once there is ink, so a later download() keeps the click's user gesture.
    if (!this.empty) void loadFeature(this, 'export');
    const problem = this.validationText;
    this.invalid = Boolean(problem);
    setInternalsFormValue(
      host.internals,
      this.effectivelyDisabled ? null : this.value,
    );
    setInternalsValidity(
      host.internals,
      problem ? { customError: true } : {},
      problem || undefined,
    );
  }

  /** Renders the signature pad. @exception default-path */
  override render() {
    const host = getSignaturePadHost(this);
    const status = this.renderStatus(false);
    if (this.loading && status) return this.kit(status);
    const problem =
      this.touched || this.error || this.expired ? this.validationText : '';
    return this.kit(html`
      ${this.label ? html`<span part="label">${this.isolate(this.label)}</span>` : nothing}
      ${this.onboarding ? this.renderFeature('onboarding') : nothing}
      ${this.consent ? this.renderFeature('consent') : nothing}
      ${this.assisted ? this.renderFeature('assisted') : nothing}
      ${this.expanded ? html`<p class="rotate">${this.text('signatureRotate')}</p>` : nothing}
      ${this.toolbar === 'top' ? host.renderToolbar() : nothing}
      ${host.renderSurface()}
      ${this.toolbar === 'bottom' ? host.renderToolbar() : nothing}
      ${this.stylusHint ? this.renderFeature('stylusHint') : nothing}
      ${this.renderFeature('handoff')}
      ${this.diagnosticsPanel ? this.renderFeature('diagnosticsPanel') : nothing}
      ${this.review ? this.renderFeature('review') : nothing}
      ${this.signer ? this.renderFeature('signer') : nothing}
      ${problem ? html`<p part="error" role="alert">${problem}</p>` : nothing}
      ${this.renderExtras()}
    `);
  }
}

defineWarElement('signature-pad', WarSignaturePad);

declare global {
  interface HTMLElementTagNameMap {
    'war-signature-pad': WarSignaturePad;
  }
}
