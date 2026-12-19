import { html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import {
  countries,
  formatColor,
  formatPhone,
  parseColor,
  patterns,
  phoneValid,
  pseudo,
  toE164,
  type WarInputGroupOption,
  type WarInputGroupPart,
  type WarInputGroupPatternDefinition,
  type WarInputGroupSuggestion,
  type WarInputGroupToggle,
  type WarInputGroupValues,
} from './input-group-model.js';
import { inputGroupStyles } from './input-group-styles.js';
import { en as inputGroupEnglish } from '@warlockcode/warui-core/i18n/messages/input-group';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import { logEvent } from '../../base/event-log.js';
import {
  type WarInputGroupStatus,
  type WarInputGroupValidator,
  type WarInputGroupTransform,
  type WarInputGroupSource,
  type WarInputGroupChangeDetail,
  type WarInputGroupActionDetail,
  type WarInputGroupState,
  type WarInputGroupSchema,
  type WarInputGroupPartView,
} from './input-group-types.js';
import { baseTag } from './input-group-tag.js';
import { WarInputGroupBaseStateProperties } from './input-group-base-state-properties.js';
import { WarInputGroupBaseRenderView } from './input-group-base-render-view.js';
import { getInputGroupHost } from './input-group-host.js';

registerMessages('input-group', 'en', inputGroupEnglish);

/**
 * Joins inputs, addons, buttons and menus into one field with one value,
 * validation state and form entry.
 * @tag war-input-group
 * @slot start - Custom content at the start of the group.
 * @slot - Extra controls placed after the inputs.
 * @slot end - Custom content at the end of the group.
 * @slot tooltip - Replaces the tooltip text.
 * @slot empty - Replaces the empty tags message.
 * @fires {CustomEvent<WarInputGroupChangeDetail>} war-input - A part is being edited.
 * @fires {CustomEvent<WarInputGroupChangeDetail>} war-change - A value was committed.
 * @fires {CustomEvent<WarInputGroupChangeDetail>} war-part-change - One part changed.
 * @fires {CustomEvent<WarInputGroupActionDetail>} war-before-action - Cancel it to stop an action.
 * @fires {CustomEvent<WarInputGroupActionDetail>} war-action - An action ran.
 * @fires {CustomEvent<{side: string}>} war-icon-click - A clickable icon was used.
 * @fires {CustomEvent<{value: string}>} war-complete - All code boxes are filled.
 * @fires {CustomEvent<{from: string, to: string, valid: boolean}>} war-range-change - A range pair changed.
 * @fires {CustomEvent<{id: string, pressed: boolean}>} war-toggle-change - A toggle changed.
 * @fires {CustomEvent<{locale: string}>} war-locale-change - The `locale` changed.
 * @fires {CustomEvent<{message: string}>} war-error - A handler failed.
 * @csspart label - Group label.
 * @csspart group - The joined box.
 * @csspart addon - Any static addon.
 * @csspart input - Any input or select.
 * @csspart button - Any built-in button.
 * @csspart message - Helper or status text.
 */
export class WarInputGroup extends WarInputGroupBaseRenderView {
  static formAssociated = true;

  /** Loaded when `pattern` is set; `full` loads all. */
  static override features = defineFeatures({
    extra: {
      props: { pattern: '' },
      load: () => import('./features/extra.js'),
    },
  });

  static override styles = [WarElement.styles, inputGroupStyles];

  /** Adds or replaces a named pattern for every group. */
  static registerPattern(
    name: string,
    definition: WarInputGroupPatternDefinition,
  ): void {
    patterns.set(name, definition);
  }

  /** Recent events, newest last, for tests and debugging. */
  readonly eventLog: { type: string; detail: unknown; at: number }[] = [];
  private resizer?: ResizeObserver;

  constructor() {
    super();
    Object.assign(this, {} satisfies Partial<Record<string, unknown>>);
  }

  // ---- lifecycle -----------------------------------------------------------

  override connectedCallback(): void {
    const host = getInputGroupHost(this);
    super.connectedCallback();
    const onKey = (event: KeyboardEvent) => host.onShortcut(event);
    this.ownerDocument.addEventListener('keydown', onKey);
    this.disposables.add(() =>
      this.ownerDocument.removeEventListener('keydown', onKey),
    );
    const view = this.ownerDocument.defaultView;
    if (view?.ResizeObserver) {
      this.resizer = new view.ResizeObserver(() => this.measure());
      this.resizer.observe(this);
      this.disposables.add(() => this.resizer?.disconnect());
    }
    this.disposables.add(() => {
      clearTimeout(host.timer);
      clearTimeout(host.announceTimer);
    });
    this.toggleAttribute(
      'data-nested',
      this.parentElement?.localName === this.localName,
    );
    host.restore();
  }

  private async loadPattern(name: string): Promise<void> {
    const host = getInputGroupHost(this);
    const load = this.patternLoader!;
    this.loading = true;
    try {
      patterns.set(name, await load(name));
    } catch (error) {
      this.errorState = error instanceof Error ? error.message : String(error);
      host.retried = '';
    } finally {
      this.loading = false;
    }
  }

  /** Re-checks the breakpoint against the current width. */
  measure(width = this.getBoundingClientRect().width): void {
    const host = getInputGroupHost(this);
    host.narrow = this.breakpoint > 0 && width > 0 && width < this.breakpoint;
  }

  protected override willUpdate(changed: PropertyValues): void {
    const host = getInputGroupHost(this);
    super.willUpdate(changed);
    if (changed.has('defaultValue') && this.defaultValue) {
      if (!Object.keys(host.data).length) this.value = this.defaultValue;
      host.initial = { ...this.values };
    }
    if (changed.has('toggles') && this.toggles)
      this.toggles = this.toggles.map((toggle) => ({ ...toggle }));
    if (changed.has('breakpoint')) this.measure();
    if (
      this.patternLoader &&
      this.pattern &&
      this.pattern !== 'otp' &&
      !patterns.has(this.pattern)
    )
      void this.loadPattern(this.pattern);
  }

  protected override updated(changed: PropertyValues): void {
    const host = getInputGroupHost(this);
    super.updated(changed);
    host.renders++;
    host.syncForm();
    const state = this.state;
    this.setAttribute('data-status', state.status);
    this.toggleAttribute('data-filled', this.value !== '');
    this.toggleAttribute('data-dirty', state.dirty);
    this.toggleAttribute('data-touched', state.touched);
    this.toggleAttribute('data-narrow', host.narrow);
    if (changed.has('locale') && this.locale) {
      this.lang = this.locale;
      if (changed.get('locale') !== undefined)
        host.fire('locale-change', { locale: this.locale });
    }
    for (const [property, token] of [
      ['gap', '--war-input-group-gap'],
      ['radius', '--war-input-group-radius'],
      ['minInputWidth', '--war-input-group-min-input'],
      ['addonWidth', '--war-input-group-addon-width'],
      ['addonAlign', '--war-input-group-addon-align'],
      ['alignItems', '--war-input-group-align'],
      ['brand', '--war-input-group-accent'],
      ['width', 'inline-size'],
    ] as const)
      if (changed.has(property)) {
        const value = this[property];
        if (value) this.style.setProperty(token, value);
        else if (changed.get(property)) this.style.removeProperty(token);
      }
    if (changed.has('fontScale') && this.fontScale !== 1)
      this.style.setProperty(
        '--war-input-group-font-scale',
        String(this.fontScale),
      );
    if (changed.has('theme')) {
      if (this.theme === 'light' || this.theme === 'dark')
        this.setAttribute('data-war-theme', this.theme);
      else if (changed.get('theme')) this.removeAttribute('data-war-theme');
    }
    if (changed.has('palette') && this.palette) {
      const [accent, addon, border] = this.palette;
      if (accent) this.style.setProperty('--war-input-group-accent', accent);
      if (addon)
        this.style.setProperty('--war-input-group-addon-surface', addon);
      if (border) this.style.setProperty('--war-input-group-border', border);
    }
  }

  /** Tokens for a brand colour with the contrast of its text. */
  static createTheme(brand: string): {
    tokens: Record<string, string>;
    contrast: number;
  } {
    const hex = parseColor(brand);
    const [r, g, b] = [1, 3, 5].map((i) => {
      const c = (parseInt(hex.slice(i, i + 2), 16) || 0) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    const gray = (level: number) => {
      const fn = 'rgb';
      return `${fn}(${level} ${level} ${level})`;
    };
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const light = 1.05 / (luminance + 0.05);
    const dark = (luminance + 0.05) / 0.05;
    return {
      tokens: {
        '--war-input-group-accent': hex,
        '--war-input-group-focus': hex,
        '--war-input-group-border': hex,
        // Pure white or pure black text, whichever reads better.
        '--war-color-on-primary': gray(light >= dark ? 255 : 0),
      },
      contrast: Math.round(Math.max(light, dark) * 100) / 100,
    };
  }

  override render(): TemplateResult {
    const host = getInputGroupHost(this);
    const started = performance.now();
    const view = host.renderView();
    host.lastRenderMs = performance.now() - started;
    return view;
  }
}

defineWarElement('input-group', WarInputGroup);

export {
  type WarInputGroupStatus,
  type WarInputGroupValidator,
  type WarInputGroupTransform,
  type WarInputGroupSource,
  type WarInputGroupChangeDetail,
  type WarInputGroupActionDetail,
  type WarInputGroupState,
  type WarInputGroupSchema,
  type WarInputGroupPartView,
} from './input-group-types.js';
