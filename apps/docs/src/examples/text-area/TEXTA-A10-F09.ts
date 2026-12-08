import {
  bindTextAreaAdapter,
  textAreaApiResponseAdapter,
  textAreaDataAdapter,
  textAreaRowAdapter,
  textAreaStringAdapter,
  type WarTextArea,
} from '@warlockcode/warui';
import {
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A10-F09',
    title: 'Data adapters',
    description:
      'Connects flat records (`textAreaRowAdapter`), nested API envelopes (`textAreaApiResponseAdapter`), nullable strings (`textAreaStringAdapter`), or custom two-way adapters (`textAreaDataAdapter`) without changing UI.',
    expectedBehavior:
      'Switching adapters changes the underlying host data shape while keeping the WarTextArea display consistent.',
    controls: [
      choice('adapter', 'Adapter', 'row', [
        'row',
        'api-response',
        'string',
        'custom',
      ]),
    ],
    render(target, { adapter }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [['label', 'Adapted field']]) as WarTextArea;
      const output = readout(doc);

      const kind = String(adapter);
      if (kind === 'api-response') {
        const initial = {
          id: 42,
          data: { attributes: { body: 'Nested API payload', summaryLabel: 'API Body' } },
        };
        const binding = bindTextAreaAdapter(
          el,
          textAreaApiResponseAdapter<typeof initial>({
            valuePath: 'data.attributes.body',
            labelPath: 'data.attributes.summaryLabel',
          }),
          initial,
          (next) => {
            output.textContent = `api-response: ${JSON.stringify(next)}`;
          },
        );
        output.textContent = `api-response: ${JSON.stringify(binding.getData())}`;
      } else if (kind === 'string') {
        const binding = bindTextAreaAdapter(
          el,
          textAreaStringAdapter(),
          'Nullable string value',
          (next) => {
            output.textContent = `string: ${JSON.stringify(next)}`;
          },
        );
        output.textContent = `string: ${JSON.stringify(binding.getData())}`;
      } else if (kind === 'custom') {
        interface NoteRecord {
          lines: string[];
          author: string;
        }
        const customAdapter = textAreaDataAdapter<NoteRecord>(
          (data) => ({ value: data.lines.join('\n'), hint: `Author: ${data.author}` }),
          (prev, model) => ({ ...prev, lines: (model.value ?? '').split('\n') }),
        );
        const binding = bindTextAreaAdapter(
          el,
          customAdapter,
          { lines: ['Line 1', 'Line 2'], author: 'Ada' },
          (next) => {
            output.textContent = `custom: ${JSON.stringify(next)}`;
          },
        );
        output.textContent = `custom: ${JSON.stringify(binding.getData())}`;
      } else {
        const initial = { id: 7, body: 'Flat row body', title: 'Row Notes', extra: true };
        const binding = bindTextAreaAdapter(
          el,
          textAreaRowAdapter<typeof initial>({ value: 'body', label: 'title' }),
          initial,
          (next) => {
            output.textContent = `row: ${JSON.stringify(next)}`;
          },
        );
        output.textContent = `row: ${JSON.stringify(binding.getData())}`;
      }

      target.append(stack(doc, el, output));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [['label', 'Adapted field']]),
);
