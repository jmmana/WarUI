import {
  GROUPS,
  VERSIONS,
  renderReference,
} from '../../lib/data-view-reference-view.js';
import type { Example } from '../../lib/examples.js';

const source = `<!-- The reference of this documentation, read from the types of war-data-view. -->
<war-data-view></war-data-view>`;

const toOptions = (values: readonly (readonly [string, string])[]) =>
  values.map(([value, label]) => ({ value, label }));

const example: Example = {
  featureId: 'DATA-A14-F03',
  title: 'Generated API reference',
  description:
    'Every option, event, method and part of war-data-view, read from its typed source.',
  expectedBehavior:
    'The tables are generated from the types of the component. The filter matches names and descriptions without regard to case and the number of entries is announced. A version shows what existed by then; next is not released yet. Deprecated entries are hidden until asked for. war-data-view has no slots and nothing deprecated today.',
  status: 'stable',
  controls: [
    { type: 'text', name: 'filter', label: 'Filter', default: '' },
    {
      type: 'select',
      name: 'category',
      label: 'Category',
      default: 'all',
      options: toOptions([['all', 'All'], ...Object.entries(GROUPS)]),
    },
    {
      type: 'checkbox',
      name: 'deprecated',
      label: 'Show deprecated',
      default: false,
    },
    {
      type: 'select',
      name: 'version',
      label: 'Version',
      default: 'next',
      options: toOptions(VERSIONS.map((one) => [one, one] as const)),
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  async render(target, values) {
    const { default: entries } =
      await import('../../lib/data-view-reference/reference.json');
    renderReference(target, entries as never, {
      filter: String(values.filter ?? ''),
      category: String(values.category ?? 'all'),
      deprecated: Boolean(values.deprecated),
      version: String(values.version ?? 'next'),
    });
  },
};

export default example;
