import { LocalizeController } from '../../controllers/localize-controller.js';
import { SeverityContext } from './severity-context.js';
import { type RulesController } from './rules.js';
import { rules, placer, showCount, resetShowCount, suppress, clearSuppression, isSuppressed, showNow, cancelEscalation, replace, emitRule } from './alert-rules-api.js';
import { getAlertHost } from './alert-host.js';
import { type PlacementController } from './placement.js';
import { reannounce } from './alert-accessibility.js';
import { WarElement } from '../../base/war-element.js';

/** Holds the runtime state fields, public actions and accessibility helpers of the alert. */
export class AlertStateBase extends WarElement {
  protected readonly localize = new LocalizeController(this);

  protected readonly severityContext = new SeverityContext(this, () =>
    this.requestUpdate(),
  );

  protected readonly iconImages = new Set<HTMLImageElement>();

  protected readonly failedImages = new WeakSet<HTMLImageElement>();

  protected externalIndicator?: HTMLElement;

  protected get rules(): RulesController | undefined { return rules(getAlertHost(this)); }

  protected get placer(): PlacementController | undefined { return placer(getAlertHost(this)); }

  protected appliedTokens: string[] = [];

  protected returnFocus: HTMLElement | null = null;

  protected sizeObserver?: ResizeObserver;

  protected sizeFrame = 0;

  protected validated?: Element;

  protected pendingClose = false;

  protected wasVisible = false;

  protected realized = false;

  protected announceCount = 0;

  /** Times this alert was displayed (stored per suppression key or id). */
  get showCount(): number { return showCount(getAlertHost(this)); }

  resetShowCount(): void { resetShowCount(getAlertHost(this)); }

  /** Remembers that the user does not want to see this alert again. */
  suppress(): void { suppress(getAlertHost(this)); }

  clearSuppression(): void { clearSuppression(getAlertHost(this)); }

  isSuppressed(): boolean { return isSuppressed(getAlertHost(this)); }

  /** Ends a deferral and shows immediately. */
  showNow(): void { showNow(getAlertHost(this)); }

  cancelEscalation(): void { cancelEscalation(getAlertHost(this)); }

  /** Updates this alert in place, keeping its position and stack slot. */
  replace(content: { severity?: string; heading?: string; description?: string; message?: string; }): void { replace(getAlertHost(this), content); }

  /** @internal Used by the visibility rules. */
  emitRule(name: 'escalate', detail: { severity: string }): void { emitRule(getAlertHost(this), name, detail); }

  /** Forces screen readers to announce the current content again. */
  reannounce(): void { reannounce(getAlertHost(this)); }
}
