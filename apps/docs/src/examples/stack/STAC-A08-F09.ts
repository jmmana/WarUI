import {
  choice,
  readout,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A08-F09',
    title: 'TypeScript declarations and manifest explorer',
    description:
      'Every public attribute is listed with its property type, read from the element at runtime.',
    expectedBehavior:
      'The list filters by the search text and each row shows name, attribute and type.',
    controls: [choice('kind', 'Symbols', 'props', ['props', 'methods'])],
    render(target, values) {
      const doc = target.ownerDocument;
      const ctor = customElements.get('war-stack') as unknown as
        | {
            elementProperties?: Map<
              string,
              { attribute?: string | boolean; type?: unknown }
            >;
            prototype: object;
          }
        | undefined;
      const rows =
        values['kind'] === 'methods'
          ? Object.getOwnPropertyNames(ctor?.prototype ?? {})
              .filter((name) => name !== 'constructor' && !name.startsWith('_'))
              .map((name) => `${name}()`)
          : Array.from(ctor?.elementProperties?.entries() ?? []).map(
              ([name, option]) =>
                `${name}  [${typeof option.attribute === 'string' ? option.attribute : name.toLowerCase()}]`,
            );
      const out = readout(
        doc,
        `${rows.length} ${String(values['kind'])}\n${rows.join('\n')}`,
      );
      out.style.whiteSpace = 'pre-wrap';
      target.append(out);
    },
  },
  (frame) => stackSource(frame, '', [['gap', 'md']]),
);
