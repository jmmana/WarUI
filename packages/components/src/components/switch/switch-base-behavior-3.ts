import type { WarSwitch } from './war-switch.js';
import { announceState } from './switch-accessibility.js';
import { getSwitchHost, type SwitchHost } from './switch-host.js';
import './switch-toggle.js';
import { type SwitchModel } from './switch-state.js';
import { needsConfirm, gate, feedback, request, settle, answer } from './switch-confirmation.js';
import { type WarSwitchCause } from './switch-types.js';
import { getSwitchInternals } from './switch-internals.js';
import type * as Persistence from './features/persistence.js';
import type * as Schedule from './features/schedule.js';
import { watchWidth, adoptFallback } from './switch-theme.js';
import { onInvalid, missing, message, showInvalid, syncForm } from './switch-form.js';
import { type PropertyValues } from 'lit';
import { devWarn } from '../../base/dev-warn.js';
import { rtl } from './switch-locale.js';
import { onKeydown, onKeyup, onShortcut, onPointerdown, onPointermove, onPointerend } from './switch-interaction.js';
import { SwitchBaseBehavior2 } from './switch-base-behavior-2.js';

/** Behavior group 3 of the switch. */
export class SwitchBaseBehavior3 extends SwitchBaseBehavior2 {
  protected announceState(kind: 'reset' | 'change'): void { announceState(getSwitchHost(this), kind); }

  protected needsConfirm(next: SwitchModel): boolean { return needsConfirm(getSwitchHost(this), next); }

  /** Debounce, lock, `beforechange` and the async `beforeChange` hook; true when the change may proceed. */
  protected gate(next: SwitchModel, cause: WarSwitchCause,): boolean | Promise<boolean> { return gate(getSwitchHost(this), next, cause); }

  protected feedback(): void { feedback(getSwitchHost(this)); }

  protected async request(cause: WarSwitchCause, forced?: SwitchModel,): Promise<void> { return request(getSwitchHost(this), cause, forced); }

  protected settle(accepted: boolean, next: SwitchModel, cause: WarSwitchCause) { return settle(getSwitchHost(this), accepted, next, cause); }

  protected answer(accepted: boolean): void { answer(getSwitchHost(this), accepted); }

  override connectedCallback(): void {
    const internals = getSwitchInternals(this);
    super.connectedCallback();
    this.addEventListener('invalid', this.onInvalid);
    document.addEventListener('keydown', this.onShortcut);
    window.addEventListener('storage', getSwitchHost(this).onStorage);
    window.addEventListener('online', getSwitchHost(this).onOnline);
    internals.scheme = window.matchMedia?.('(prefers-color-scheme: dark)');
    internals.scheme?.addEventListener?.('change', getSwitchHost(this).onScheme);
    this.adoptFallback();
    if (this.hasUpdated && getSwitchHost(this).resizeMode === 'auto') this.watchWidth();
    this.feature<typeof Persistence>('persistence')?.restore(this as unknown as WarSwitch);
    if (getSwitchHost(this).autosave) {
      try {
        const saved = localStorage.getItem(getSwitchHost(this).autosave);
        if (saved === 'true' || saved === 'false') getSwitchHost(this).checked = saved === 'true';
      } catch {
        /* storage may be unavailable */
      }
    }
  }

  override disconnectedCallback(): void {
    const internals = getSwitchInternals(this);
    this.removeEventListener('invalid', this.onInvalid);
    document.removeEventListener('keydown', this.onShortcut);
    window.removeEventListener('storage', getSwitchHost(this).onStorage);
    window.removeEventListener('online', getSwitchHost(this).onOnline);
    internals.scheme?.removeEventListener?.('change', getSwitchHost(this).onScheme);
    clearTimeout(internals.holdTimer);
    this.feature<typeof Schedule>('schedule')?.stop(this as unknown as WarSwitch);
    clearTimeout(internals.autoOffTimer);
    clearTimeout(internals.announceTimer);
    internals.unwatch?.();
    internals.unwatch = undefined;
    super.disconnectedCallback();
  }

  protected watchWidth(): void { watchWidth(getSwitchHost(this)); }

  /** Takes over a server-rendered native checkbox when `progressive`. @exception default-path */
  protected adoptFallback(): void { adoptFallback(getSwitchHost(this)); }

  protected readonly onInvalid = (): void => onInvalid(getSwitchHost(this));

  protected override willUpdate(changed: PropertyValues): void {
    const internals = getSwitchInternals(this);
    internals.startedAt = performance.now();
    super.willUpdate(changed);
    if (changed.has('pattern')) getSwitchHost(this).applyPattern();
    if (changed.has('lazyParts')) getSwitchHost(this).partsShown = !getSwitchHost(this).lazyParts;
    if (!internals.baseline) {
      this.adoptFallback();
      internals.baseline = {
        checked: getSwitchHost(this).defaultChecked ?? getSwitchHost(this).checked,
        indeterminate: getSwitchHost(this).indeterminate,
      };
      if (getSwitchHost(this).defaultChecked !== undefined) getSwitchHost(this).checked = getSwitchHost(this).defaultChecked!;
    } else if (
      changed.has('defaultChecked') &&
      getSwitchHost(this).defaultChecked !== undefined
    ) {
      internals.baseline = { ...internals.baseline, checked: getSwitchHost(this).defaultChecked! };
      if (!internals.changed) getSwitchHost(this).checked = getSwitchHost(this).defaultChecked!;
    }
    if (
      !internals.warned &&
      getSwitchHost(this).onValue !== undefined &&
      getSwitchHost(this).onValue === getSwitchHost(this).offValue
    ) {
      internals.warned = true;
      devWarn(
        'war-switch',
        'on-value and off-value are equal; the form cannot tell the states apart.',
      );
    }
    this.syncForm();
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    syncRenderState(getSwitchHost(this), changed);
    syncChangedProperties(getSwitchHost(this), changed);
    syncCustomStates(getSwitchHost(this));
  }

  protected get missing(): boolean { return missing(getSwitchHost(this)); }

  protected get message(): string { return message(getSwitchHost(this)); }

  protected get showInvalid(): boolean { return showInvalid(getSwitchHost(this)); }

  protected syncForm(): void { syncForm(getSwitchHost(this)); }

  protected get rtl(): boolean { return rtl(getSwitchHost(this)); }

  protected readonly onKeydown = (event: KeyboardEvent): void => onKeydown(getSwitchHost(this), event);

  protected readonly onKeyup = (event: KeyboardEvent): void => onKeyup(getSwitchHost(this), event);

  protected readonly onShortcut = (event: KeyboardEvent): void => onShortcut(getSwitchHost(this), event);

  protected readonly onPointerdown = (event: PointerEvent): void => onPointerdown(getSwitchHost(this), event);

  protected readonly onPointermove = (event: PointerEvent): void => onPointermove(getSwitchHost(this), event);

  protected readonly onPointerend = (event: PointerEvent): void => onPointerend(getSwitchHost(this), event);
}

/** Records render performance and syncs the state, hydration and test attributes. @exception default-path */
function syncRenderState(host: SwitchHost, changed: PropertyValues): void {
  const internals = getSwitchInternals(host);
    const elapsed = performance.now() - internals.startedAt;
    internals.perf.renders += 1;
    internals.perf.lastRenderMs = elapsed;
    internals.perf.maxRenderMs = Math.max(internals.perf.maxRenderMs, elapsed);
    if (elapsed > host.renderBudget) internals.perf.overBudget += 1;
    if (changed.has('resizeMode') || changed.has('minSize')) host.watchWidth();
    if (!internals.unnamedWarned && !host.accessibleName) {
      internals.unnamedWarned = true;
      devWarn('war-switch', 'a switch needs a label or aria-label.');
    }
    host.dataset.state = host.state;
    if (host.ssr && !host.hasAttribute('data-hydrated')) {
      host.setAttribute('data-hydrated', '');
      host.emit('hydrated', { state: host.state });
    }
    if (host.testing) {
      host.setAttribute('data-testid', host.getAttribute('data-testid') ?? (host.name || 'war-switch'));
      host.animation = 'none';
    }
}

/** Syncs theme, locale, writing, duration, filter, persistence and touch target changes. @exception default-path */
function syncChangedProperties(host: SwitchHost, changed: PropertyValues): void {
    if (
      ['theme', 'brand', 'palette', 'fontScale', 'tokens', 'color'].some((key) =>
        changed.has(key),
      )
    )
      host.applyTheme();
    if (changed.has('locale') && (host.locale || changed.get('locale'))) {
      if (host.locale) host.lang = host.locale;
      else host.removeAttribute('lang');
      host.emit('localechange', { locale: host.activeLocale });
    }
    if (changed.has('writingMode')) {
      host.dataset.writing = host.writingMode;
      host.style.setProperty('--war-switch-writing-mode', host.writingMode);
    }
    if (changed.has('lineHeight'))
      host.style.lineHeight =
        host.lineHeight > 0 ? String(host.lineHeight) : '';
    if (changed.has('duration')) {
      host.style.setProperty('--war-switch-duration', String(host.duration));
    }
    if (changed.has('filter') && host.filter !== undefined) {
      const query = host.filter.trim().toLowerCase();
      for (const m of host.group ? host.members() : [host as unknown as WarSwitch])
        m.toggleAttribute(
          'data-filtered-out',
          query !== '' && !(m.textContent ?? '').toLowerCase().includes(query),
        );
    }
    if (changed.has('persistKey'))
      host.feature<typeof Persistence>('persistence')?.restore(host as unknown as WarSwitch);
    if (changed.has('schedule'))
      host.feature<typeof Schedule>('schedule')?.sync(host as unknown as WarSwitch);
    if (changed.has('touchTarget'))
      host.style.setProperty(
        '--war-switch-touch-target',
        host.touchTarget > 0 ? `${host.touchTarget}px` : '',
      );
}

/** Mirrors the switch flags into the custom element states. @exception default-path */
function syncCustomStates(host: SwitchHost): void {
  const internals = getSwitchInternals(host);
    const flags: Record<string, boolean> = {
      [host.state]: true,
      readonly: host.readOnly,
      invalid: host.showInvalid,
      dirty: host.dirty,
      touched: internals.touched,
      disabled: host.effectivelyDisabled,
      loading: host.loading,
    };
    const states = host.internals?.states;
    for (const [name, on] of Object.entries(flags)) {
      try {
        if (on) states?.add(name);
        else states?.delete(name);
      } catch {
        // custom states are unavailable in this browser
      }
    }
    for (const name of ['on', 'off', 'mixed'])
      if (name !== host.state) {
        try {
          states?.delete(name);
        } catch {
          // ignore
        }
      }
}
