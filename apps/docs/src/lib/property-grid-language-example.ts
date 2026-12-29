import type { createPropertyGridApi } from '@warlockcode/warui/components/property-grid/create-property-grid-api';
import type { WarPropertyGrid } from '@warlockcode/warui/components/property-grid/war-property-grid';
import { choice } from './element-example.js';
import type { Example } from './examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from './property-grid-example.js';

type Api = ReturnType<typeof createPropertyGridApi>;
type Values = Record<string, unknown>;

interface Spec {
  readonly id: string;
  readonly title: string;
  readonly expected: string;
  readonly code: string;
  readonly locales?: readonly string[];
  readonly controls?: Example['controls'];
  readonly grid: (values: Values) => Partial<WarPropertyGrid>;
  readonly run?: (
    grid: WarPropertyGrid,
    api: Api,
    log: (text: string) => void,
    values: Values,
  ) => unknown;
}

const EVENTS = [
  'war-locale-change',
  'war-messages-change',
  'war-direction-change',
  'war-missing-message',
  'war-locale-loading',
  'war-locale-load-error',
  'war-parse-error',
  'war-key-action',
  'war-filter-change',
];

/** A live example of languages: a locale picker, a grid and its events. */
export function createLanguageExample(spec: Spec): Example {
  const locales = spec.locales ?? ['en-US', 'de-DE', 'ja-JP', 'ar-EG'];
  return {
    featureId: spec.id,
    title: spec.title,
    description: spec.expected,
    expectedBehavior: spec.expected,
    element: 'war-property-grid',
    status: 'stable',
    controls: [
      choice('locale', 'Locale', locales[0]!, locales),
      ...(spec.controls ?? []),
    ],
    sources: propertyGridSources(spec.code),
    async render(target, values) {
      const { createPropertyGridApi: create } =
        await import('@warlockcode/warui/components/property-grid/create-property-grid-api');
      await import('@warlockcode/warui/components/property-grid/locales/es');
      const lines: string[] = [];
      let show: ((text: string) => void) | undefined;
      const log = (text: string) => {
        lines.push(text);
        show?.(lines.slice(-10).join('\n'));
      };
      const listeners = Object.fromEntries(
        EVENTS.map((name) => [
          name,
          (event: Event) => log(`${name} ${getDetail(event)}`),
        ]),
      );
      const grid = await renderPropertyGrid(
        target,
        {
          toolbar: true,
          locale: String(values['locale']),
          ...spec.grid(values),
        },
        listeners,
      );
      show = addPanel(target, 'Log', true);
      await spec.run?.(grid, create(grid), log, values);
    },
  };
}

const getDetail = (event: Event): string =>
  JSON.stringify((event as CustomEvent<unknown>).detail);
