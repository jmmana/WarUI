import { LocalizeController } from '../../controllers/localize-controller.js';
import { SeverityContext } from './severity-context.js';
import { type RulesController } from './rules.js';
import { getRules, getPlacer, renderCount, applyShowCount, applySuppress, applySuppression, isSuppressed, renderNow, handleEscalation, applyValue, emitRule } from './alert-rules-api.js';
import { getAlertHost } from './alert-host.js';
import { type PlacementController } from './placement.js';
import { applyReannounce } from './alert-accessibility.js';
import { WarElement } from '../../base/war-element.js';

/** Holds the runtime state fields, public actions and accessibility helpers of the alert. */
export class AlertStateBase extends WarElement {
  protected readonly localize = new LocalizeController(this);

  protected readonly severityContext = new SeverityContext(this, () =>
    this.requestUpdate(),
  );

  protected readonly iconImages = new Set<HTMLImageElement>();

  protected readonly failedImages = new WeakSet<HTMLImageElement>();

  /** JSON array of exact-match contextual rules; never evaluated as code. */
  protected get rules(): RulesController | undefined { return getRules(getAlertHost(this)); }

  /** Placement controller of the alert, once the placement feature has loaded. */
  protected get placer(): PlacementController | undefined { return getPlacer(getAlertHost(this)); }

  protected appliedTokens: string[] = [];

  protected returnFocus: HTMLElement | null = null;

  protected pendingClose = false;

  protected wasVisible = false;

  protected realized = false;

  protected announceCount = 0;

  /** Times this alert was displayed (stored per suppression key or id). */
  get showCount(): number { return renderCount(getAlertHost(this)); }

  resetShowCount(): void { applyShowCount(getAlertHost(this)); }

  /** Remembers that the user does not want to see this alert again. */
  suppress(): void { applySuppress(getAlertHost(this)); }

  clearSuppression(): void { applySuppression(getAlertHost(this)); }

  isSuppressed(): boolean { return isSuppressed(getAlertHost(this)); }

  /** Ends a deferral and shows immediately. */
  showNow(): void { renderNow(getAlertHost(this)); }

  cancelEscalation(): void { handleEscalation(getAlertHost(this)); }

  /** Updates this alert in place, keeping its position and stack slot. */
  replace(content: { severity?: string; heading?: string; description?: string; message?: string; }): void { applyValue(getAlertHost(this), content); }

  /** @internal Used by the visibility rules. */
  emitRule(name: 'escalate', detail: { severity: string }): void { emitRule(getAlertHost(this), name, detail); }

  /** Forces screen readers to announce the current content again. */
  reannounce(): void { applyReannounce(getAlertHost(this)); }
}
