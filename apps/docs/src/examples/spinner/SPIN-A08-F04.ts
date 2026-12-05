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
    featureId: 'SPIN-A08-F04',
    title: 'Angular standalone component (WarSpinnerComponent) with Signals & OnPush',
    description:
      'Delivers a standalone Angular component (WarSpinnerComponent) supporting Signal inputs, ChangeDetectionStrategy.OnPush, zoneless Angular compatibility without CUSTOM_ELEMENTS_SCHEMA, and (cancel) output.',
    expectedBehavior:
      'Signal changes update the spinner immediately without triggering unnecessary parent change-detection cycles.',
    controls: [
      check('spinning', 'Signal spinning', true),
      num('value', 'Signal value', 65, 0, 100),
    ],
    api: [
      {
        kind: 'component',
        name: 'WarSpinnerComponent, spinning, value, (cancel)',
        description:
          'Standalone OnPush Angular wrapper binding Signal inputs and emitting typed outputs.',
      },
    ],
    async render(target, { spinning, value }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const el = liveSpinner(doc, [
        ['size', 'md'],
        ['determinate', true],
        ['value', String(value)],
        ['cancelable', true],
        ['label', 'Syncing job...'],
        ['label-placement', 'end'],
      ]);
      el.spinning = Boolean(spinning);

      const status = paragraph(
        doc,
        `OnPush Signal state -> spinning=${String(el.spinning)} | value=${String(el.value)}`,
      );
      const log = eventLog(doc);
      m.listenSpinner(el, 'war-cancel', (ev) => {
        log.add(`(cancel) -> elapsed=${String(ev.detail.elapsed)}ms`);
      });

      target.append(panel(doc, card(doc, el), status, log.element));
      await el.updateComplete;
    },
  },
  (frame) =>
    frame === 'angular'
      ? `<war-spinner-angular\n  [spinning]="isLoading()"\n  [value]="progress()"\n  [determinate]="true"\n  size="md"\n  (cancel)="cancelJob()"\n/>`
      : spinnerSource(frame, '', [
          ['size', 'md'],
          ['determinate', true],
          ['value', '65'],
        ]),
);
