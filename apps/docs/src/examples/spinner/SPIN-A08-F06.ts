import {
  card,
  check,
  eventLog,
  liveSpinner,
  num,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A08-F06',
    title: 'Vue 3 Composition API component (<WarSpinner>) with props & named slots',
    description:
      'Provides a native Vue 3 wrapper (WarSpinner) in @warlockcode/warui-vue with Volar TypeScript prop/event inference, named slots (#label, #indicator), $attrs forwarding, and @cancel emit.',
    expectedBehavior:
      'Reactive Vue refs update the spinner instantaneously and emit @cancel when dismissed.',
    controls: [
      check('spinning', 'Spinning', true),
      num('value', 'Value', 30, 0, 100),
      { name: 'labelText', label: '#label slot text', type: 'text', default: 'Syncing Vue state...' },
    ],
    api: [
      {
        kind: 'component',
        name: '<WarSpinner />, #label, #indicator, @cancel',
        description:
          'Vue 3 defineComponent wrapper with typed emits, named slots, and Teleport/KeepAlive support.',
      },
    ],
    async render(target, { spinning, value, labelText }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const el = liveSpinner(doc, [
        ['determinate', true],
        ['value', String(value)],
        ['cancelable', true],
        ['label-placement', 'end'],
      ]);
      el.spinning = Boolean(spinning);

      const labelEl = doc.createElement('span');
      labelEl.slot = 'label';
      labelEl.textContent = String(labelText || 'Syncing Vue state...');
      el.append(labelEl);

      const status = paragraph(
        doc,
        `Vue refs: spinning=${String(el.spinning)}, value=${String(el.value)}`,
      );
      const log = eventLog(doc);
      m.listenSpinner(el, 'war-cancel', (ev) => {
        log.add(`@cancel -> elapsed=${String(ev.detail.elapsed)}ms`);
      });

      target.append(panel(doc, card(doc, el), status, log.element));
      await el.updateComplete;
    },
  },
  (frame) =>
    frame === 'vue'
      ? `<WarSpinner :spinning="loading" :value="percent" determinate cancelable @cancel="onCancel">\n  <template #label>Syncing Vue state...</template>\n</WarSpinner>`
      : spinnerSource(frame, '', [
          ['spinning', 'true'],
          ['value', '30'],
          ['determinate', true],
        ]),
);
