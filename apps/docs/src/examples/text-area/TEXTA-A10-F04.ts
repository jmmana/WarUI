import {
  actions,
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A10-F04',
    title: 'Vue integration',
    description:
      'Generated Vue 3 component supports `v-model` (`modelValue` / `update:modelValue`), named slots (`#label`, `#footer`), and `@change` events without update loops.',
    expectedBehavior:
      'Store and component stay synchronized across user edits and async store updates with zero re-entrant event loops.',
    controls: [
      choice('model', 'Model', 'v-model', ['v-model', 'pinia-store', 'slots']),
    ],
    render(target, { model }) {
      const doc = target.ownerDocument;
      let storeValue = 'Vue composition draft';
      let emitCount = 0;

      const el = textArea(doc, '', [
        ['label', `Vue (${String(model)})`],
        ['value', storeValue],
      ]) as HTMLElement & { value: string };

      if (model === 'slots') {
        const slotFooter = doc.createElement('span');
        slotFooter.slot = 'footer';
        slotFooter.textContent = 'Projected #footer slot';
        el.append(slotFooter);
      }

      const status = readout(
        doc,
        `mode=${String(model)} | store="${storeValue}" | updateCount=${emitCount}`,
      );

      el.addEventListener('war-change', (e) => {
        emitCount += 1;
        storeValue = (e as CustomEvent<{ value: string }>).detail.value;
        // Setting property back like Vue's watchEffect must not re-emit war-change.
        el.value = storeValue;
        status.textContent = `mode=${String(model)} | store="${storeValue}" | updateCount=${emitCount}`;
      });

      const bar = actions(doc, [
        {
          label: 'Store push update',
          onClick: () => {
            storeValue = `${storeValue} [synced]`;
            el.value = storeValue;
            status.textContent = `mode=${String(model)} | store="${storeValue}" | updateCount=${emitCount}`;
          },
        },
      ]);

      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Vue WarTextArea'],
      ['value', 'Vue composition draft'],
    ]),
);
