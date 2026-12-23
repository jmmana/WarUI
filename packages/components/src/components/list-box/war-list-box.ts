import { ListBoxProperties1 } from './list-box-properties-1.js';
import { ListBoxProperties2 } from './list-box-properties-2.js';
import { ListBoxProperties3 } from './list-box-properties-3.js';
import { ListBoxProperties4 } from './list-box-properties-4.js';
import { createTheme, exportTokens, type BrandInput, type BrandTheme } from '@warlockcode/warui-themes';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { buildThemeFallbackStyles } from '../../base/theme-scope.js';
import { listBoxStyles } from './list-box-styles.js';
import { en as listBoxEnglish } from '@warlockcode/warui-core/i18n/messages/list-box';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import { catalog, shared, sizeTargets } from './list-box-constants.js';

export type { WarListBoxSource, WarListBoxChangeDetail, WarListBoxFacet, WarListBoxAction, WarListBoxPreset, WarListBoxPalette, WarListBoxNumberFormat, WarListBoxDateFormat, WarListBoxItemTemplate, WarListBoxFilter, WarListBoxRank, WarListBoxComparer, WarListBoxLoader, WarListBoxRule, WarListBoxState } from './list-box-types.js';

registerMessages('list-box', 'en', listBoxEnglish);

/**
 * @tag war-list-box
 *
 * An always visible list of options with selection, search, reordering,
 * virtual scrolling and ready-made row patterns.
 *
 * @fires war-change - The selection changed.
 * @fires war-select - An option was selected or deselected.
 * @fires war-activate - An option was activated (Enter, click or double click).
 * @fires war-items-change - Items were added, removed, edited or moved.
 * @fires war-reorder - The order changed.
 * @fires war-transfer - Options moved or were copied to another list.
 * @fires war-search - The query changed.
 * @fires war-facet-change - A facet was toggled.
 * @fires war-action - A bulk action was chosen.
 * @fires war-run - A command was run.
 * @fires war-toggle - A settings or checklist row was toggled.
 * @fires war-open - A file or folder was opened.
 * @fires war-list-scroll - The list scrolled.
 * @fires war-invalid - Validation failed or a selection was blocked.
 * @fires war-announce - A screen reader message was queued.
 * @fires war-error - A loader or template threw.
 * @csspart base
 * @csspart label
 * @csspart search
 * @csspart list
 * @csspart option
 * @csspart group
 * @csspart summary
 * @slot empty - Content of the empty state.
 * @slot tooltip - Replaces the tooltip of the active option.
 */
export class WarListBox extends ListBoxProperties4 {

  static formAssociated = true;

  static override features = defineFeatures({
    size: {
      props: { size: 'md' },
      load: () => import('./features/size.js'),
    },
    tools: {
      props: {
        searchable: false,
        findMode: false,
        facets: null,
        selectAllControl: false,
        showCount: false,
        loadMore: null,
        pageSize: 0,
        preset: '',
        creatable: false,
        keyboardAlternatives: false,
        transferTo: '',
        actions: null,
        showSummary: false,
        groupField: '',
        pinned: null,
        recent: false,
      },
      load: () => import('./features/tools.js'),
    },
  });

  static override styles = [
    WarElement.styles as never,
    buildThemeFallbackStyles(),
    listBoxStyles,
  ];
  static override properties = {
    ...ListBoxProperties1.properties,
    ...ListBoxProperties2.properties,
    ...ListBoxProperties3.properties,
    ...ListBoxProperties4.properties,
  };

  static setMessages(
    locale: string,
    messages: Record<string, string>,
  ): Record<string, string[]> {
    return catalog.register(locale, messages);
  }

  static createTheme(brand: BrandInput): BrandTheme {
    const theme = createTheme(brand);
    theme.tokens['--war-list-box-accent'] =
      theme.tokens['--war-color-primary'] ?? '';
    return theme;
  }

  static exportTokens(
    theme: 'light' | 'dark' | 'high-contrast' = 'light',
  ): string {
    const own = [
      'width',
      'height',
      'row-height',
      'accent',
      'selected-bg',
      'radius',
      'font-scale',
      'line-height',
    ]
      .map((name) => `  /* --war-list-box-${name} */`)
      .join('\n');
    return `${exportTokens(theme, ':root', { components: false })}\n:root {\n${own}\n}\n`;
  }

  /** Registers the element again under another tag, for micro-frontends. */
  static registerAs(prefix: string, registry?: CustomElementRegistry): string {
    return defineWarElement('list-box', class extends WarListBox {}, {
      prefix,
      registry,
    });
  }

  static readonly referenceStates: readonly Record<string, string>[] = [
    {},
    { value: 'b' },
    { disabled: '' },
    { readonly: '' },
    { invalid: '' },
    { loading: '' },
  ];

  static getSharedObserverStats(): { observers: number; targets: number } {
    return { observers: shared.sizeObserver ? 1 : 0, targets: sizeTargets.size };
  }
}

defineWarElement('list-box', WarListBox);
