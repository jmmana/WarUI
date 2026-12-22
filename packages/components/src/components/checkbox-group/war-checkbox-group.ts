import { type PropertyValues } from 'lit';
import type * as Persistence from './features/persistence.js';
import { defineWarElement } from '../../base/registration.js';
import { en as checkboxGroupEnglish } from '@warlockcode/warui-core/i18n/messages/checkbox-group';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import { checkboxGroupStyles } from './checkbox-group-styles.js';
import type { WarCheckboxGroupFields, WarCheckboxGroupOption, WarCheckboxGroupSelectionDetail, WarCheckboxGroupValidator } from './checkbox-group-types.js';

export type {
  WarCheckboxGroupFields,
  WarCheckboxGroupOption,
  WarCheckboxGroupSelectionDetail,
  WarCheckboxGroupValidator,
};

registerMessages('checkbox-group', 'en', checkboxGroupEnglish);

import { getCheckboxGroupHost } from './checkbox-group-host.js';
import { CheckboxGroupBaseOptionProperties } from './checkbox-group-base-option-properties.js';

/** Accessible checkbox collection with declarative and data-mapped options.
 * @tag war-checkbox-group
 * @fires {CustomEvent<WarCheckboxGroupSelectionDetail>} war-checkbox-group-input - Cancelable selection request.
 * @fires {CustomEvent<WarCheckboxGroupSelectionDetail>} war-checkbox-group-change - Applied selection change.
 * @fires {CustomEvent<{ error: unknown }>} war-checkbox-group-load-error - Async option loading failed.
 * @slot - Declarative war-checkbox children used when options is not set.
 */
export class WarCheckboxGroup extends CheckboxGroupBaseOptionProperties {
  // A getter keeps wrappers from treating the array value like a string form control.
  static get formAssociated(): boolean {
    return true;
  }



  /** Loaded when one of their properties is set; `checkbox-group/full` loads all. */
  static override features = defineFeatures({
    validators: {
      props: { validators: [] },
      load: () => import('./features/validators.js'),
    },
    truncate: {
      props: { truncate: 0 },
      load: () => import('./features/truncate.js'),
    },
    navigation: {
      props: { roving: false, rangeSelect: false },
      load: () => import('./features/navigation.js'),
    },
    reorder: {
      props: { reorderable: false },
      load: () => import('./features/reorder.js'),
    },
    persistence: {
      props: { persistKey: '' },
      load: () => import('./features/persistence.js'),
    },
    appearance: {
      props: { theme: '', density: '', palette: '', writing: 'horizontal' },
      load: () => import('./features/appearance.js'),
    },
    panels: {
      props: {
        showSummary: false,
        pageSize: 0,
        diagnostics: false,
        filterable: false,
        showSelectAll: false,
        keyboardAlternatives: false,
      },
      load: () => import('./features/panels.js'),
    },
    announce: {
      props: { announce: false, announceLevel: 'polite' },
      load: () => import('./features/announce.js'),
    },
  });
  private readonly features = new Map<string, 'loading' | 'ready' | 'failed'>();


  static override styles = checkboxGroupStyles;


  protected override willUpdate(changed: PropertyValues<this>): void {
    const host = getCheckboxGroupHost(this);
    host.renderStart = performance.now();
    if (changed.has('persistKey'))
      this.feature<typeof Persistence>('persistence')?.restore(this);
    if (changed.has('options')) host.renderFailure = false;
    if (
      changed.has('options') ||
      changed.has('query') ||
      changed.has('pageSize')
    )
      host.page = 0;
    if (
      changed.has('options') ||
      changed.has('query') ||
      changed.has('maxVisible')
    )
      host.expanded = false;
    if (
      (changed.has('defaultValue') || changed.has('options')) &&
      !host.selectionTouched &&
      this.value === undefined
    ) {
      const defaults: readonly unknown[] = Array.isArray(this.defaultValue)
        ? (this.defaultValue as readonly unknown[])
        : [];
      const available = host.flatten(host.mappedOptions());
      host.internalValue = available.length
        ? defaults.filter(
            (value, index) =>
              defaults.findIndex((candidate) => Object.is(candidate, value)) ===
                index &&
              available.some(
                (option) =>
                  Object.is(option.value, value) && !host.isDisabled(option),
              ),
          )
        : [...defaults];
    }
  }


  protected override firstUpdated(): void {
    const host = getCheckboxGroupHost(this);
    host.readMarkupData();
  }


  protected override updated(changed: PropertyValues<this>): void {
    const host = getCheckboxGroupHost(this);
    host.renderCount += 1;
    host.lastRenderMs = performance.now() - host.renderStart;
    host.syncForm();
    host.syncAppearance();
    if (
      !host.missingNameReported &&
      !this.label &&
      !this.getAttribute('aria-label') &&
      !this.getAttribute('aria-labelledby')
    ) {
      host.missingNameReported = true;
      this.emit('checkbox-group-accessibility-warning', {
        issue: 'missing-accessible-name',
      });
    }
    if (changed.has('query') && !this.keepHidden) {
      const visible = host.flatten(host.visibleOptions(host.mappedOptions()));
      const next = this.selectedValues.filter((value) =>
        visible.some((option) => Object.is(option.value, value)),
      );
      if (next.length !== this.selectedCount) host.applyValue(next, 'clear');
    }
  }


  override connectedCallback(): void {
    const host = getCheckboxGroupHost(this);
    super.connectedCallback();
    this.addEventListener(
      'war-change',
      host.handleSlottedChange as EventListener,
    );
    this.addEventListener('focusout', host.handleTouched);
    this.addEventListener('focusin', host.handleInteraction);
    this.addEventListener('submit', host.handleSubmit);
    host.internals?.form?.addEventListener(
      'submit',
      host.handleSubmit as EventListener,
    );
    if (this.linkedTo && typeof document !== 'undefined')
      document.addEventListener(
        'war-checkbox-group-change',
        host.handleLinkedChange as EventListener,
      );
    host.readMarkupData();
    this.feature<typeof Persistence>('persistence')?.restore(this);
    host.observeLayout();
  }


  override disconnectedCallback(): void {
    const host = getCheckboxGroupHost(this);
    this.removeEventListener(
      'war-change',
      host.handleSlottedChange as EventListener,
    );
    this.removeEventListener('focusout', host.handleTouched);
    this.removeEventListener('focusin', host.handleInteraction);
    this.removeEventListener('submit', host.handleSubmit as EventListener);
    host.internals?.form?.removeEventListener(
      'submit',
      host.handleSubmit as EventListener,
    );
    if (typeof document !== 'undefined')
      document.removeEventListener(
        'war-checkbox-group-change',
        host.handleLinkedChange as EventListener,
      );
    if (host.typeaheadTimer) clearTimeout(host.typeaheadTimer);
    if (host.announcementTimer) clearTimeout(host.announcementTimer);
    host.visibility?.disconnect();
    host.resize?.disconnect();
    host.visibility = host.resize = undefined;
    super.disconnectedCallback();
  }


  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    const host = getCheckboxGroupHost(this);
    host.log = [...(host.log ?? []).slice(-19), `war-${name}`];
    return super.emit(name, detail, options);
  }
}

defineWarElement('checkbox-group', WarCheckboxGroup);
