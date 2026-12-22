/** The condition as words: the one-line summary and the read-only view. */
import { html, nothing, type TemplateResult } from 'lit';
import {
  describeQuery,
  describeRule,
  isQueryGroup,
  type QueryGroup,
} from '@warlockcode/warui-core/query-builder/api';
import type { WarQueryBuilder } from '../war-query-builder.js';

export { queryBuilderTextStyles as styles } from '../query-builder-text-styles.js';

type Text = (key: string) => string;

/** A group as "All (AND)" followed by its items; disabled parts are left out. */
function renderGroup(
  host: WarQueryBuilder,
  group: QueryGroup,
  text: Text,
): TemplateResult {
  const match = text(
    group.join === 'and' ? 'queryBuilderMatchAll' : 'queryBuilderMatchAny',
  );
  const items = group.items.filter((item) => !item.disabled);
  return html`<p class="view-join">
      ${group.not ? `${text('queryBuilderNegate')} ` : nothing}${match}
    </p>
    <ul class="view">
      ${items.map(
        (item) =>
          html`<li>
            ${
              isQueryGroup(item)
                ? renderGroup(host, item, text)
                : describeRule(item, host, text)
            }
          </li>`,
      )}
    </ul>`;
}

/** Renders the summary line or the read-only view. */
export function render(
  host: WarQueryBuilder,
  part: 'summary' | 'readonly',
  text: Text,
) {
  const summary = describeQuery(host.value, host, text);
  if (part === 'summary')
    return summary || text('queryBuilderSummaryEmpty');
  if (!summary)
    return html`<p part="empty" class="empty">
      ${text('queryBuilderSummaryEmpty')}
    </p>`;
  return html`<div
    part="group"
    role="group"
    aria-label=${host.label || text('queryBuilderLabel')}
  >
    ${renderGroup(host, host.value, text)}
  </div>`;
}
