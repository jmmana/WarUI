import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A08-F09',
    title: 'Data adapters',
    description:
      'Connects legacy flat rows, nested objects, or JSON:API responses via bidirectional adapters (flatRowCopyAdapter, nestedObjectCopyAdapter, apiResponseCopyAdapter, createCopyAdapter).',
    expectedBehavior:
      'Switching the adapter converts each external shape into the same WarCopyButton model and converts back cleanly via fromModel().',
    controls: [
      choice('adapter', 'Adapter', 'flat-row', [
        'flat-row',
        'nested-object',
        'api-response',
      ]),
    ],
    api: [
      {
        kind: 'function',
        name: 'flatRowCopyAdapter, nestedObjectCopyAdapter, apiResponseCopyAdapter, createCopyAdapter()',
        description:
          'Bidirectional toModel()/fromModel() data adapters for legacy and API payloads.',
      },
    ],
    async render(target, state) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;

      let model: import('@warlockcode/warui').WarCopyButtonBinding;
      let roundTrip: unknown;

      if (state.adapter === 'nested-object') {
        const input = {
          meta: { label: 'Copy JSON', language: 'json', sensitive: false },
          payload: { content: '{"status":"ready"}', format: 'text' as const },
        };
        model = m.nestedObjectCopyAdapter.toModel(input);
        roundTrip = m.nestedObjectCopyAdapter.fromModel(model);
      } else if (state.adapter === 'api-response') {
        const input = {
          data: {
            attributes: {
              snippet: 'curl -s https://api.example.com/health',
              heading: 'Copy curl command',
              syntax: 'bash',
              isSensitive: false,
            },
          },
        };
        model = m.apiResponseCopyAdapter.toModel(input);
        roundTrip = m.apiResponseCopyAdapter.fromModel(model);
      } else {
        const input = {
          id: 'row-1',
          text: 'alpha,beta,gamma',
          title: 'Copy CSV row',
          mime: 'text/csv',
          secret: false,
        };
        model = m.flatRowCopyAdapter.toModel(input);
        roundTrip = m.flatRowCopyAdapter.fromModel(model);
      }

      const el = copyButton(target, model.label ?? 'Copy adapted value', []);
      m.applyCopyButtonBinding(
        el as unknown as InstanceType<typeof m.WarCopyButton>,
        model,
      );

      const pre = doc.createElement('pre');
      pre.textContent = `adapter=${String(state.adapter)}\ntoModel: ${JSON.stringify(model)}\nfromModel: ${JSON.stringify(roundTrip)}`;
      target.append(pre);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy adapted value', [
      ['value', 'alpha,beta,gamma'],
      ['format', 'csv'],
    ]),
);
