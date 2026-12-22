import type { Example } from '../../lib/examples.js';
import {
  renderQueryBuilder,
  queryBuilderSources,
} from '../../lib/query-builder-example.js';

const example: Example = {
  featureId: 'QUER-A21-F01',
  title: 'Spanish texts',
  description:
    'Every label, operator, message and announcement is in English and Spanish, chosen by the lang attribute.',
  expectedBehavior: 'The editor reads in Spanish and the summary does too.',
  element: 'war-query-builder',
  status: 'stable',
  controls: [],
  sources: queryBuilderSources(
    ' lang="es" show-summary',
    "import '@warlockcode/warui/components/query-builder/locales/es';",
  ),
  async render(target, values) {
    void values;
    await import('@warlockcode/warui/components/query-builder/locales/es');
    target.lang = 'es';
    await renderQueryBuilder(target, { showSummary: true });
  },
};

export default example;
