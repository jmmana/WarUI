import {
  badge,
  badgeExample,
  badgeSource,
  preformatted,
  region,
} from './badge-example.js';
import type { Attribute } from './element-example.js';
import type { Control, Example } from './examples.js';
import type { WarBadge } from '@warlockcode/warui';

type Values = Readonly<Record<string, string | boolean | number>>;

export interface BadgeFeatureConfig {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  controls: readonly Control[];
  apiName: string;
  apiKind?: string;
  apiType?: string;
  /** Visible text of the badge. */
  label?: string;
  attributes: (values: Values) => readonly Attribute[];
  /** Property assignments and calls that attributes cannot express. */
  setup?: (element: WarBadge, values: Values) => void | Promise<void>;
  /** Lines shown under the badge after it settled. */
  readout?: (element: WarBadge, values: Values) => string[];
  sourceAttributes: readonly Attribute[];
  /** Extra source lines (property assignments). */
  sourceExtra?: string;
}

/** Shared harness: one live badge, its controls and a readout of what the component reports. */
export function badgeFeatureExample(config: BadgeFeatureConfig): Example {
  return badgeExample(
    {
      featureId: config.featureId,
      title: config.title,
      description: config.description,
      expectedBehavior: config.expectedBehavior,
      controls: config.controls,
      api: [
        {
          kind: config.apiKind ?? 'attribute/property',
          name: config.apiName,
          type: config.apiType,
          description: config.description,
        },
      ],
      async render(target, values) {
        const doc = target.ownerDocument;
        const element = badge(
          doc,
          config.label ?? '',
          config.attributes(values) as [string, string][],
        ) as WarBadge;
        const output = preformatted(doc, '');
        target.append(region(doc, undefined, element), output);
        await config.setup?.(element, values);
        await element.updateComplete;
        output.textContent = (
          config.readout?.(element, values) ?? [
            `name: ${element.accessibleName}`,
            `text: ${element.shadowRoot?.querySelector('[part="label"]')?.textContent?.trim() ?? ''}`,
          ]
        ).join('\n');
      },
    },
    (frame) =>
      `${badgeSource(frame, config.label ?? '', config.sourceAttributes)}${
        config.sourceExtra ? `\n${config.sourceExtra}` : ''
      }`,
  );
}
