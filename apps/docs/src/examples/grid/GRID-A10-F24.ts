import type { Example } from '../../lib/examples.js';
import { mountFilterDemo } from './_demo/filter-demo.js';

const source =
  "const { filters, demo } = mountFilterDemo(target, {\n  types: { near: (value, condition) => Math.abs(Number(value) - Number(condition.value)) <= 25 },\n});\nconst apply = (text: string) => filters.setColumn('price', text ? { field: 'price', type: 'near', op: 'near', value: Number(text) } : undefined);\ndemo.input('Price near', { type: 'number', value: '200' }, apply);\napply('200');";

export default {
  featureId: 'GRID-A10-F24',
  title: 'Custom filter type registration',
  description:
    "Developers can register their own filter types, such as a 'tag' filter or a geo-radius filter. A registered type provides its own operators, UI component, predicate and serializer, and plugs into chips, presets and the query builder. The filtering system stays extensible without forking.",
  expectedBehavior:
    'The custom "near" type keeps prices within 25 of the typed number.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'types',
      description: 'Registry of custom filter types.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const { filters, demo } = mountFilterDemo(target, {
      types: {
        near: (value, condition) =>
          Math.abs(Number(value) - Number(condition.value)) <= 25,
      },
    });
    const apply = (text: string) =>
      filters.setColumn(
        'price',
        text
          ? { field: 'price', type: 'near', op: 'near', value: Number(text) }
          : undefined,
      );
    demo.input('Price near', { type: 'number', value: '200' }, apply);
    apply('200');
  },
} satisfies Example;
