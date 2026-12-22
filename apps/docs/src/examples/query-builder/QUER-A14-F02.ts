import type { Example } from '../../lib/examples.js';
import type { WarQueryBeforeChangeDetail } from '@warlockcode/warui';
import {
  countQueryRules,
  validateQuery,
} from '@warlockcode/warui-core/query-builder/api';
import {
  PEOPLE_FIELDS,
  renderQueryBuilder,
  queryBuilderSources,
} from '../../lib/query-builder-example.js';

const example: Example = {
  featureId: 'QUER-A14-F02',
  title: 'Controlled value and validation',
  description:
    'Cancel war-before-change to own the value: here a change is accepted only while the query keeps at most three rules. getIssues lists what is still incomplete.',
  expectedBehavior:
    'A fourth rule does not appear. Incomplete rules are listed below and marked when you leave them.',
  element: 'war-query-builder',
  status: 'stable',
  controls: [],
  sources: queryBuilderSources(
    '',
    "builder.addEventListener('war-before-change', (e) => { e.preventDefault(); builder.value = e.detail.value; });",
  ),
  async render(target, values) {
    void values;
    const builder = await renderQueryBuilder(target, {}, (query) =>
      JSON.stringify(validateQuery(query, { fields: PEOPLE_FIELDS })),
    );
    builder.addEventListener('war-before-change', (event) => {
      const { value } = (event as CustomEvent<WarQueryBeforeChangeDetail>)
        .detail;
      event.preventDefault();
      if (countQueryRules(value) > 3) return;
      builder.value = value;
      target.querySelector('pre')!.textContent = JSON.stringify(
        builder.getIssues(),
      );
    });
  },
};

export default example;
