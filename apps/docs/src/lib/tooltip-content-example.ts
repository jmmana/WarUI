import type { Control, Example } from './examples.js';
import { tooltipExample, tooltipSource } from './tooltip-example.js';

interface ContentExample {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  controls: readonly Control[];
  render: Example['render'];
  source: string;
  attributes?: readonly (readonly [string, string | true])[];
  api?: Example['api'];
}

export function contentExample(config: ContentExample): Example {
  return tooltipExample(
    {
      featureId: config.featureId,
      title: config.title,
      description: config.description,
      expectedBehavior: config.expectedBehavior,
      controls: config.controls,
      render: config.render,
      ...(config.api ? { api: config.api } : {}),
    },
    (frame) => tooltipSource(frame, config.source, config.attributes ?? []),
  );
}
