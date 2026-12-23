import { CascadingSelectModelPropertiesBase } from './cascading-select-base-model-properties.js';
import { CascadingSelectFormPropertiesBase } from './cascading-select-base-form-properties.js';
import { CascadingSelectRuntimePropertiesBase } from './cascading-select-base-runtime-properties.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { cascadingStyles } from './cascading-styles.js';
import { defineFeatures } from '../../base/features.js';

export type { WarCascadingSelectTemplateResult, CascadingDisplay, CascadingPage, CascadingLoadResult, CascadingLoader, CascadingChangeDetail } from './cascading-select-types.js';

/**
 * Cascading select: pick a value from a tree one level at a time.
 *
 * @tag war-cascading-select
 * @fires {CustomEvent} war-change - The selection changed.
 * @fires {CustomEvent} war-expand - A branch was expanded.
 * @fires {CustomEvent} war-openchange - The popup opened or closed.
 * @fires {CustomEvent} war-searchtext - The search text changed.
 * @fires {CustomEvent} war-validitychange - Validity changed.
 * @fires {CustomEvent} war-dataerror - The options had problems.
 * @fires {CustomEvent} war-loaderror - Children could not be loaded.
 * @fires {CustomEvent} war-limitreached - The selection limit was hit.
 * @csspart field - The closed field.
 * @csspart popup - The popup.
 * @csspart column - One column of options.
 * @csspart option - One option.
 * @csspart arrow - The expand or dropdown arrow.
 */
export class WarCascadingSelect extends CascadingSelectRuntimePropertiesBase {

  static formAssociated = true;

  static override shadowRootOptions: ShadowRootInit = {
    mode: 'open',
    delegatesFocus: false,
  };

  static override styles = [WarElement.styles, ...cascadingStyles];

  static override features = defineFeatures({
    variant: {
      props: { variant: 'outlined' },
      load: () => import('./features/variant.js'),
    },
    loadData: {
      props: { loadData: undefined, remoteSearch: undefined, resolveValue: undefined },
      load: () => import('./features/load-data.js'),
    },
    popup: {
      props: { open: false, inline: undefined, showSearch: undefined },
      load: () => import('./features/popup.js'),
    },
  });
  static override properties = {
    ...CascadingSelectModelPropertiesBase.properties,
    ...CascadingSelectFormPropertiesBase.properties,
    ...CascadingSelectRuntimePropertiesBase.properties,
  };

  static readonly tokenNames: readonly string[] = [
    '--war-cascading-surface',
    '--war-cascading-text',
    '--war-cascading-muted',
    '--war-cascading-border',
    '--war-cascading-accent',
    '--war-cascading-on-accent',
    '--war-cascading-danger',
    '--war-cascading-radius',
    '--war-cascading-target-size',
    '--war-cascading-row-height',
    '--war-cascading-column-width',
    '--war-cascading-padding',
    '--war-cascading-font-size',
    '--war-cascading-font-weight',
    '--war-cascading-column-surface',
    '--war-cascading-column-border',
    '--war-cascading-option-active',
    '--war-cascading-option-selected',
  ];
}

defineWarElement('cascading-select', WarCascadingSelect);

declare global {
  interface HTMLElementTagNameMap {
    'war-cascading-select': WarCascadingSelect;
  }
}
