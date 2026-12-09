import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A09-F01',
    title: 'Rendering cost and frame budget',
    description:
      'Keeps updates within a documented 16.67ms frame budget by batching writes and minimising layout reads, with live frame metrics.',
    expectedBehavior:
      'Trigger rapid updates or change data size: updates batch into minimal renders and stay within the configured frame budget.',
    controls: [
      { name: 'budget', label: 'Frame budget (ms)', type: 'number', default: 16.67, min: 1, max: 100 },
      choice('dataSize', 'Data size', 'medium', ['small', 'medium', 'large']),
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      const size =
        state.dataSize === 'large'
          ? 20_000
          : state.dataSize === 'small'
            ? 32
            : 2_000;
      const payload = 'x'.repeat(size);
      const el = copyButton(target, 'Copy payload', [
        ['value', payload],
        ['render-budget', String(state.budget)],
      ]);
      const meter = doc.createElement('pre');
      const refresh = () => {
        const perf = el.perf as Record<string, unknown> | undefined;
        meter.textContent = perf
          ? `Frame metrics: ${JSON.stringify(perf, null, 2)}`
          : 'Waiting for first render...';
      };
      const burst = doc.createElement('button');
      burst.type = 'button';
      burst.textContent = 'Run 20 batched updates';
      burst.addEventListener('click', () => {
        for (let i = 0; i < 20; i += 1) {
          el.value = `${payload.slice(0, 64)}-${i}`;
        }
        void (el as unknown as { updateComplete: Promise<boolean> }).updateComplete.then(refresh);
      });
      target.append(doc.createElement('br'), burst, meter);
      void (el as unknown as { updateComplete: Promise<boolean> }).updateComplete.then(refresh);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy payload', [
      ['value', 'Sample payload'],
      ['render-budget', '16.67'],
    ]),
);
