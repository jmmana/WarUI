import { defineFeatures, type WarFeature, type WarFeatures } from '../../base/features.js';

/**
 * Parses the compact feature rows that `tools/gen-manifests.mjs` writes: one row per line,
 * `name|props|events|context|d`, where `props` is `a,b` (empty defaults) or, when any has a
 * default, `a,b=json` (a bare name is `undefined`); `loads[index]` is the import of that row.
 * @exception Core exception: the component core must decode its compact manifest at start-up (the manifest is what makes the first load lighter); it is the only eager manifest code.
 */
export function parseFeatures(
  rows: string,
  loads: readonly (() => Promise<object>)[],
): WarFeatures {
  const features: Record<string, WarFeature> = {};
  for (const [index, row] of rows.split('\n').entries()) {
    const [name, props, events, context, development] = row.split('|') as [
      string,
      ...(string | undefined)[],
    ];
    features[name] = {
      props: props?.includes('=')
        ? Object.fromEntries(
            props.split(',').map((prop) => {
              const equals = prop.indexOf('=');
              return equals < 0
                ? [prop, undefined]
                : [prop.slice(0, equals), JSON.parse(prop.slice(equals + 1))];
            }),
          )
        : props
          ? props.split(',')
          : [],
      ...(events && { events: events.split(',') }),
      ...(context && { context }),
      ...(development && { development: true }),
      load: loads[index]!,
    };
  }
  return defineFeatures(features);
}
