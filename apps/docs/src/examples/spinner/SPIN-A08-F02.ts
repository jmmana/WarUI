import {
  action,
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
    featureId: 'SPIN-A08-F02',
    title: 'React 18 & 19 component (<WarSpinner>) with JSX slots & typed callbacks',
    description:
      'Provides @warlockcode/warui-react (<WarSpinner>) with strict TypeScript props, camelCase event callbacks (onCancel), JSX slot props (label, indicator), and React 18/19 StrictMode compatibility.',
    expectedBehavior:
      'State updates and onCancel callbacks integrate cleanly in React 18 and React 19 StrictMode with full JSX slot support.',
    controls: [
      check('spinning', 'Spinning', true),
      num('value', 'Value', 50, 0, 100),
    ],
    api: [
      {
        kind: 'component',
        name: '<WarSpinner />, onCancel, label, indicator',
        description:
          'React 18/19 wrapper with forwardRef, JSX slot projection, and StrictMode-safe cleanup.',
      },
    ],
    async render(target, { spinning, value }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      let cancelCount = 0;

      const el = liveSpinner(doc, [
        ['determinate', true],
        ['value', String(value)],
        ['cancelable', true],
        ['label-placement', 'end'],
      ]);
      el.spinning = Boolean(spinning);

      const labelSlot = doc.createElement('span');
      labelSlot.slot = 'label';
      labelSlot.textContent = 'Uploading files...';
      el.append(labelSlot);

      const status = paragraph(doc, '');
      const log = eventLog(doc);
      const sync = (): void => {
        status.textContent = `React state: spinning=${String(el.spinning)}, value=${String(el.value)}, onCancel count=${cancelCount}`;
      };

      m.listenSpinner(el, 'war-cancel', (ev) => {
        cancelCount += 1;
        log.add(`onCancel #${cancelCount} -> elapsed=${String(ev.detail.elapsed)}ms`);
        sync();
      });

      const cancelTrigger = action(doc, 'Cancel', () => {
        el.shadowRoot?.querySelector<HTMLButtonElement>('[part~="cancel"]')?.click();
      });

      target.append(panel(doc, card(doc, el), cancelTrigger, status, log.element));
      await el.updateComplete;
      sync();
    },
  },
  (frame) =>
    frame === 'react'
      ? `<WarSpinner\n  spinning={isSaving}\n  value={uploadProgress}\n  determinate\n  cancelable\n  label={<span>Uploading files...</span>}\n  onCancel={abortUpload}\n/>`
      : spinnerSource(frame, '', [
          ['spinning', 'true'],
          ['value', '50'],
          ['label', 'Uploading files...'],
        ]),
);
