import { html, nothing, type PropertyValues } from 'lit';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { en } from '@warlockcode/warui-core/i18n/messages/query-builder';
import {
  validateQuery,
  type QueryField,
  type QueryGroup,
  type QueryIssue,
  type QueryOperator,
} from '@warlockcode/warui-core/query-builder/api';
import {
  defineFeatures,
  loadFeature,
  renderFeature,
} from '../../base/features.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { QueryBuilderBase } from './query-builder-base.js';
import {
  createNode,
  type EditingHost,
  type QueryPath,
} from './query-builder-editing.js';
import {
  getLazyOptions,
  handleOptionsRetry,
  handleReorder,
  type LazyName,
} from './query-builder-lazy.js';
import { renderGroup } from './query-builder-render.js';
import { queryBuilderStyles } from './query-builder-styles.js';
import type {
  WarQueryBeforeChangeDetail,
  WarQueryChangeDetail,
  WarQueryChangeReason,
} from './query-builder-types.js';
import type { BuilderView } from './query-builder-view.js';

registerMessages('query-builder', 'en', en);

export type * from './query-builder-types.js';

/**
 * Visual editor of nested AND, OR and NOT conditions over typed fields. The
 * value is plain JSON; the converters to a predicate, WarGrid's filter and
 * parameterised SQL are in `@warlockcode/warui-core/query-builder`. Spanish
 * texts: `@warlockcode/warui/locales/es`.
 * @tag war-query-builder
 *
 * @csspart group - One group.
 * @csspart group-header - AND or OR, NOT and the group's actions.
 * @csspart join - The AND or OR select.
 * @csspart not - The NOT check box.
 * @csspart items - The list of a group.
 * @csspart rule - One rule.
 * @csspart field - Field select.
 * @csspart operator - Operator select.
 * @csspart value - Value editor.
 * @csspart input - A built-in value control.
 * @csspart actions - Buttons of a rule or group.
 * @csspart button - Every button (also `add-rule`, `add-group`, `disable`, `duplicate`, `remove`).
 * @csspart handle - Drag handle.
 * @csspart issue - Problem of a rule.
 * @csspart empty - Text of a group without rules.
 * @csspart limit - Why nothing more can be added.
 * @csspart summary - The one-line summary.
 * @csspart error - A part that could not be loaded.
 * @cssprop --war-query-builder-gap - Space between rules.
 * @cssprop --war-query-builder-indent - Indentation inside a group.
 * @cssprop --war-query-builder-background - Background of a group.
 * @cssprop --war-query-builder-border-color - Borders.
 * @cssprop --war-query-builder-and-color - Rail of an AND group.
 * @cssprop --war-query-builder-or-color - Rail of an OR group.
 * @fires {CustomEvent<WarQueryBeforeChangeDetail>} war-before-change - Cancelable; the user is about to change the query.
 * @fires {CustomEvent<WarQueryChangeDetail>} war-change - The user changed the query.
 */
export class WarQueryBuilder extends QueryBuilderBase {
  static override styles = [WarElement.styles, queryBuilderStyles];

  static override features = defineFeatures({
    text: {
      props: { readOnly: false, showSummary: false },
      load: () => import('./features/text.js'),
    },
    reorder: {
      props: { reorderable: false },
      load: () => import('./features/reorder.js'),
    },
    options: { props: [], load: () => import('./features/options.js') },
  });

  static override properties = {
    fields: { attribute: false },
    operators: { attribute: false },
    label: { type: String },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    maxDepth: { type: Number, attribute: 'max-depth' },
    maxRules: { type: Number, attribute: 'max-rules' },
    reorderable: { type: Boolean, reflect: true },
    showSummary: { type: Boolean, attribute: 'show-summary', reflect: true },
    showErrors: { type: Boolean, attribute: 'show-errors' },
    hasFailed: { state: true },
  };

  /** The fields rules can be about, with their type. */
  declare fields: readonly QueryField[];
  /** Extra operators, offered for the field types they name. */
  declare operators: readonly QueryOperator[];
  /** Accessible name of the whole editor. */
  declare label: string;
  /** Shows the condition as text, without controls. */
  declare readOnly: boolean;
  /** Levels of groups, the root counted. */
  declare maxDepth: number;
  declare maxRules: number;
  /** Adds drag handles; arrow keys on a handle move its rule or group. */
  declare reorderable: boolean;
  /** Shows the condition on one line above the editor. */
  declare showSummary: boolean;
  /** Marks every problem at once, not only in rules the user has left. */
  declare showErrors: boolean;
  declare protected hasFailed: LazyName | '';

  readonly #live = new LiveRegionController(this);
  #touched = new WeakSet<object>();

  constructor() {
    super();
    this.fields = [];
    this.operators = [];
    this.label = '';
    this.readOnly = false;
    this.maxDepth = 3;
    this.maxRules = 50;
    this.reorderable = false;
    this.showSummary = false;
    this.showErrors = false;
    this.hasFailed = '';
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    const reveal = () => (this.showErrors = true);
    this.addEventListener('invalid', reveal);
    this.disposables.add(() => this.removeEventListener('invalid', reveal));
  }

  /** Every problem of the current query: incomplete rules, empty groups and limits. */
  getIssues(): readonly QueryIssue[] {
    const { maxDepth, maxRules } = this;
    return validateQuery(this.value, this, { maxDepth, maxRules });
  }

  /** Appends a rule to the group at `path` (the root by default) and focuses it. */
  addRule(path: readonly number[] = []): void {
    createNode(this.#getHost(), path, 'rule');
  }

  /** Appends a group with one rule to the group at `path`. */
  addGroup(path: readonly number[] = []): void {
    createNode(this.#getHost(), path, 'group');
  }

  /** Removes every rule, as the user would. */
  clear(): void {
    this.#applyChange({ join: 'and', items: [] }, 'clear', []);
  }

  protected getValidationMessage(): string {
    // Called while the base class constructs, before the properties exist.
    if (!this.fields) return '';
    if (this.required && !this.value.items.length)
      return this.#getText('queryBuilderRequired');
    return this.getIssues().length ? this.#getText('queryBuilderInvalid') : '';
  }

  #getText(key: string, values?: Record<string, unknown>): string {
    const locale = resolveLocale(
      WarUIConfig.get().locale,
      closestAttribute(this, 'lang'),
    );
    return lookupMessage(key, locale, values as never);
  }

  /** Applies a change of the user, unless a listener cancels it. */
  #applyChange(
    value: QueryGroup,
    reason: WarQueryChangeReason,
    path: QueryPath,
  ): boolean {
    const detail: WarQueryBeforeChangeDetail = { value, reason, path };
    if (!this.emit('before-change', detail, { cancelable: true })) {
      this.requestUpdate();
      return false;
    }
    this.value = value;
    const issues = this.getIssues();
    this.emit<WarQueryChangeDetail>('change', { ...detail, issues });
    return true;
  }

  #getHost(): EditingHost {
    return {
      element: this,
      text: (key, values) => this.#getText(key, values),
      commit: (value, reason, path) => this.#applyChange(value, reason, path),
      announce: (message) => this.#live.announce(message),
    };
  }

  /** Loads a feature and remembers a failure, which offers to try again. */
  async #load(name: LazyName): Promise<boolean> {
    const loaded = await loadFeature(this, name);
    if (!loaded) this.hasFailed = name;
    else if (this.hasFailed === name) this.hasFailed = '';
    return Boolean(loaded);
  }

  #getView(): BuilderView {
    const load = (name: LazyName) => this.#load(name);
    return {
      ...this.#getHost(),
      isDisabled: this.isDisabled,
      showsIssue: (node) => this.showErrors || this.#touched.has(node),
      touch: (node) => {
        this.#touched.add(node);
        this.requestUpdate();
      },
      options: (field) => getLazyOptions(this, field, load),
      retryOptions: (field) => handleOptionsRetry(this, field),
      reorder: (event, path) =>
        handleReorder(this, load, event, path, this.#getHost()),
    };
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    // A feature that failed while connecting shows its retry button too.
    if (this.readOnly && !this.feature('text')) void this.#load('text');
  }

  override render() {
    const text = (key: string) => this.#getText(key);
    return html`${
      this.showSummary
        ? html`<p part="summary" class="summary">
            ${renderFeature(this, 'text', ['summary', text])}
          </p>`
        : nothing
    }
    ${
      this.readOnly
        ? this.feature('text')
          ? renderFeature(this, 'text', ['readonly', text])
          : html`<p class="empty">${text('queryBuilderLoading')}</p>`
        : renderGroup(this.#getView(), this.value, [])
    }
    ${
      this.hasFailed
        ? html`<div part="error" role="alert">
            ${text('queryBuilderLoadError')}
            <button
              type="button"
              part="button"
              @click=${() => void this.#load(this.hasFailed as LazyName)}
            >
              ${text('queryBuilderRetry')}
            </button>
          </div>`
        : nothing
    }`;
  }
}

defineWarElement('query-builder', WarQueryBuilder);

declare global {
  interface HTMLElementTagNameMap {
    'war-query-builder': WarQueryBuilder;
  }
}
