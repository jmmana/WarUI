import {
  card,
  choice,
  eventLog,
  liveSpinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A07-F11',
    title: 'Direction-aware cancel button alignment',
    description:
      'Aligns optional Cancel action controls using logical inline spacing (`margin-inline-start`) and preserves a `44x44px` touch hit area in both `dir="ltr"` and `dir="rtl"`.',
    expectedBehavior:
      'Cancel button and label align cleanly with logical inline margins and full keyboard access in both directions.',
    controls: [
      choice('dir', 'Direction', 'rtl', ['ltr', 'rtl']),
      {
        name: 'cancelLabel',
        label: 'Cancel label (optional)',
        type: 'text',
        default: '',
      },
    ],
    render(target, { dir, cancelLabel }) {
      const doc = target.ownerDocument;
      const rtl = dir === 'rtl';
      const customCancel = String(cancelLabel).trim();
      const el = liveSpinner(doc, [
        ['cancelable', true],
        ['dir', String(dir)],
        ['locale', rtl ? 'ar' : 'en'],
        ['label-placement', 'end'],
        ['label', rtl ? 'جاري المعالجة...' : 'Processing...'],
        ...(customCancel
          ? ([['cancel-label', customCancel]] as const)
          : ([] as const)),
      ]);
      const log = eventLog(doc);
      el.addEventListener('war-cancel', () => {
        log.add(`war-cancel (${String(dir)})`);
      });
      target.append(card(doc, el), log.element);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['cancelable', true],
      ['dir', 'rtl'],
      ['locale', 'ar'],
      ['label-placement', 'end'],
    ]),
);
