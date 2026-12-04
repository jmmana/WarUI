import {
  dividerExample,
  dividerSource,
  divider,
  readout,
  settled,
  stage,
  text,
} from './divider-example.js';
import type { Attribute } from './element-example.js';
import type { Control, Example } from './examples.js';

type Values = Readonly<Record<string, string | boolean | number>>;
interface Config {
  featureId: string;
  title: string;
  description: string;
  controls: readonly Control[];
  label: (values: Values) => string;
  attributes: (values: Values) => readonly Attribute[];
  sourceLabel: string;
  sourceAttributes: readonly Attribute[];
  readout?: (element: HTMLElement, values: Values) => string[];
  setup?: (element: HTMLElement, values: Values) => void;
  apiName: string;
  apiType?: string;
}

/** Shared interactive harness for locale, direction and writing-system examples. */
export function dividerLocaleExample(config: Config): Example {
  return dividerExample(
    {
      featureId: config.featureId,
      title: config.title,
      description: config.description,
      expectedBehavior: config.description,
      controls: config.controls,
      api: [
        {
          kind: 'attribute/property',
          name: config.apiName,
          type: config.apiType,
          description: config.description,
        },
      ],
      async render(target, values) {
        const doc = target.ownerDocument;
        const element = divider(
          doc,
          config.label(values),
          config.attributes(values),
        );
        config.setup?.(element, values);
        const output = readout(doc, 'Resolved localization', []);
        target.append(
          stage(
            doc,
            'column',
            text(doc, 'Before section'),
            element,
            text(doc, 'After section'),
            output,
          ),
        );
        await settled(element);
        const localeElement = element as HTMLElement & {
          effectiveLocale?: string;
          resolvedDirection?: string;
        };
        output.textContent = [
          'Resolved localization:',
          ...(config.readout?.(element, values) ?? [
            `locale: ${localeElement.effectiveLocale ?? (element.lang || '(inherited)')}`,
            `direction: ${localeElement.resolvedDirection ?? getComputedStyle(element).direction}`,
            `label: ${element.shadowRoot?.querySelector('[part="text"]')?.textContent?.trim() ?? ''}`,
          ]),
        ].join('\n');
      },
    },
    (frame) =>
      dividerSource(frame, config.sourceLabel, config.sourceAttributes),
  );
}
